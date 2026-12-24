import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ALL_DIRECTIONS,
  CursorCharacter,
  batman,
  characterRegistry,
  extractFrameRect,
  followBehavior,
  getCharacterById,
  listCharacters,
  resolveAnimationClip,
  startAction,
  staticBehavior,
  stepAnimation,
  validateCharacterConfig,
  wanderBehavior,
} from "../index";
import type { BehaviorContext, CritterRuntimeState, Direction } from "../engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..", "..");

function makeState(x = 200, y = 200): CritterRuntimeState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    targetX: x,
    targetY: y,
    direction: "S",
    animation: "idle",
    frameIndex: 0,
    elapsedInFrameMs: 0,
    idleElapsedMs: 0,
    specialIdleIndex: 0,
    specialIdleElapsedMs: 0,
    gaitDistancePx: 0,
    alertRemainingMs: 0,
    activeAction: null,
    nextIdleActionInMs: null,
    lastIdleAction: null,
    wanderTimerMs: 0,
    hasPointer: true,
  };
}

function makeCtx(deltaMs: number, pointer: { x: number; y: number } | null): BehaviorContext {
  return {
    deltaMs,
    speed: batman.settings?.defaultSpeed ?? 0.9,
    runThreshold: 210,
    idleTimeout: 3500,
    stopDistance: batman.settings?.stopDistance ?? 54,
    alertDurationMs: batman.settings?.alertDurationMs ?? 380,
    alertThresholdMs: batman.settings?.alertThresholdMs ?? 450,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: batman.frameWidth, height: batman.frameHeight },
  };
}

function coordsOf(anim: string, dir: Direction = "S"): Array<[number, number]> {
  const clip = resolveAnimationClip(batman, anim, dir)!;
  return clip.frames.map((f) => {
    const r = extractFrameRect(batman, f, clip.flipX, 1024);
    return [r.sx / 128, r.sy / 128];
  });
}

describe("batman character", () => {
  it("has expected metadata, registration, and passes runtime validation", () => {
    expect(batman.id).toBe("batman");
    expect(batman.name).toBe("Batman");
    expect(batman.frameWidth).toBe(128);
    expect(batman.frameHeight).toBe(128);
    expect(batman.layout).toEqual({ type: "grid", columns: 8, rows: 10 });
    expect(batman.defaultAnimation).toBe("idle");
    expect(characterRegistry.get("batman")).toBe(batman);
    expect(getCharacterById("batman")).toBe(batman);
    expect(listCharacters().some((c) => c.id === "batman")).toBe(true);
    expect(validateCharacterConfig(batman)).toEqual({ valid: true, issues: [] });
  });

  it("embeds the exact unmodified 1024x1280 RGBA sprite.png from assets/characters/batman", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "batman", "sprite.png");
    const buf = fs.readFileSync(pngPath);
    expect(buf.readUInt32BE(16)).toBe(1024);
    expect(buf.readUInt32BE(20)).toBe(1280);
    expect(buf[25]).toBe(6);
    expect(batman.spriteUrl).toBe(`data:image/png;base64,${buf.toString("base64")}`);
  });

  it("maps all 8 walk and 8 run directions without horizontal mirroring", () => {
    const expectedWalk: Record<Direction, Array<[number, number]>> = {
      S: [[0, 0], [1, 0], [2, 0], [3, 0]],
      N: [[4, 0], [5, 0], [6, 0], [7, 0]],
      E: [[0, 1], [1, 1], [2, 1], [3, 1]],
      W: [[4, 1], [5, 1], [6, 1], [7, 1]],
      SE: [[0, 2], [1, 2], [2, 2], [3, 2]],
      SW: [[4, 2], [5, 2], [6, 2], [7, 2]],
      NE: [[0, 3], [1, 3], [2, 3], [3, 3]],
      NW: [[4, 3], [5, 3], [6, 3], [7, 3]],
    };

    const expectedRun: Record<Direction, Array<[number, number]>> = {
      S: [[0, 4], [1, 4], [2, 4], [3, 4]],
      N: [[4, 4], [5, 4], [6, 4], [7, 4]],
      E: [[0, 5], [1, 5], [2, 5], [3, 5]],
      W: [[4, 5], [5, 5], [6, 5], [7, 5]],
      SE: [[0, 6], [1, 6], [2, 6], [3, 6]],
      SW: [[4, 6], [5, 6], [6, 6], [7, 6]],
      NE: [[0, 7], [1, 7], [2, 7], [3, 7]],
      NW: [[4, 7], [5, 7], [6, 7], [7, 7]],
    };

    for (const dir of ALL_DIRECTIONS) {
      const walkClip = resolveAnimationClip(batman, "walk", dir)!;
      expect(walkClip.animationName).toBe("walk");
      expect(walkClip.loop).toBe(true);
      expect(walkClip.flipX).toBe(false);
      expect(coordsOf("walk", dir)).toEqual(expectedWalk[dir]);

      const runClip = resolveAnimationClip(batman, "run", dir)!;
      expect(runClip.animationName).toBe("run");
      expect(runClip.loop).toBe(true);
      expect(runClip.flipX).toBe(false);
      expect(coordsOf("run", dir)).toEqual(expectedRun[dir]);

      for (const frame of [...walkClip.frames, ...runClip.frames]) {
        const rect = extractFrameRect(batman, frame, false, 1024);
        expect(rect.sw).toBe(128);
        expect(rect.sh).toBe(128);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(1024);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(1280);
      }
    }
  });

  it("maps every upright idle, reaction, and combat animation with exact frames and loop settings", () => {
    expect(resolveAnimationClip(batman, "idle", "S")?.loop).toBe(true);
    expect(coordsOf("idle")).toEqual([[0, 8], [1, 8]]);

    expect(resolveAnimationClip(batman, "alert", "S")?.loop).toBe(false);
    expect(coordsOf("alert")).toEqual([[2, 8]]);

    expect(resolveAnimationClip(batman, "lookAround", "S")?.loop).toBe(false);
    expect(coordsOf("lookAround")).toEqual([[3, 8], [4, 8]]);

    const flourishClip = resolveAnimationClip(batman, "capeFlourish", "S")!;
    expect(flourishClip.loop).toBe(false);
    expect(coordsOf("capeFlourish")).toEqual([[5, 8], [6, 8], [7, 8]]);
    expect(extractFrameRect(batman, flourishClip.frames[2]!, false).durationMs).toBe(280);

    const batarangClip = resolveAnimationClip(batman, "batarang", "S")!;
    expect(batarangClip.loop).toBe(false);
    expect(coordsOf("batarang")).toEqual([[0, 9], [1, 9], [2, 9]]);
    expect(extractFrameRect(batman, batarangClip.frames[2]!, false).durationMs).toBe(200);

    const punchClip = resolveAnimationClip(batman, "punch", "S")!;
    expect(punchClip.loop).toBe(false);
    expect(coordsOf("punch")).toEqual([[3, 9], [4, 9], [5, 9]]);
    expect(extractFrameRect(batman, punchClip.frames[2]!, false).durationMs).toBe(200);

    expect(resolveAnimationClip(batman, "detectiveScan", "S")?.loop).toBe(true);
    expect(coordsOf("detectiveScan")).toEqual([[6, 9], [7, 9]]);
  });

  it("preserves gait phase across direction changes and completes one-shot actions", () => {
    const state = makeState(200, 200);
    const stepE = followBehavior.update(state, makeCtx(160, { x: 350, y: 200 }));
    stepAnimation(state, batman, stepE, 160, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("walk");
    expect(state.direction).toBe("E");

    const idleStep = staticBehavior.update(state, makeCtx(50, null));
    const completed: string[] = [];
    startAction(state, "batarang", true);
    for (let i = 0; i < 3; i++) {
      stepAnimation(
        state,
        batman,
        idleStep,
        i === 0 ? 0 : 150,
        { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
        1024,
      );
      expect(state.animation).toBe("batarang");
    }
    stepAnimation(
      state,
      batman,
      idleStep,
      200,
      { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
      1024,
    );
    expect(completed).toEqual(["batarang"]);
    expect(state.activeAction).toBeNull();
  });

  it("supports follow, wander, static, and keeps existing characters registered", () => {
    const wanderStep = wanderBehavior.update(makeState(200, 200), makeCtx(100, null));
    expect(wanderStep.isMoving).toBe(true);

    expect(getCharacterById("oneko")).toBeDefined();
    expect(getCharacterById("pikachu")).toBeDefined();
    expect(getCharacterById("gojo")).toBeDefined();
    expect(getCharacterById("tanjiro")).toBeDefined();
    expect(getCharacterById("guts")).toBeDefined();

    const byId = createElement(CursorCharacter, { character: "batman", behavior: "follow" });
    const byConfig = createElement(CursorCharacter, { character: batman, behavior: "follow" });
    expect(byId.props.character).toBe("batman");
    expect(byConfig.props.character).toBe(batman);
  });
});
