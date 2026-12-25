import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ALL_DIRECTIONS,
  CursorCharacter,
  characterRegistry,
  extractFrameRect,
  followBehavior,
  getCharacterById,
  listCharacters,
  luffy,
  resolveAnimationClip,
  startAction,
  staticBehavior,
  stepAnimation,
  validateCharacterConfig,
  wanderBehavior,
} from "../../index";
import type { BehaviorContext, CritterRuntimeState, Direction } from "../../engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..", "..", "..");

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
    speed: luffy.settings?.defaultSpeed ?? 1,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: luffy.settings?.stopDistance ?? 54,
    alertDurationMs: luffy.settings?.alertDurationMs ?? 400,
    alertThresholdMs: luffy.settings?.alertThresholdMs ?? 300,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: luffy.frameWidth, height: luffy.frameHeight },
  };
}

function coordsOf(anim: string, dir: Direction = "S"): Array<[number, number]> {
  const clip = resolveAnimationClip(luffy, anim, dir)!;
  return clip.frames.map((f) => {
    const r = extractFrameRect(luffy, f, clip.flipX, 1024);
    return [r.sx / 128, r.sy / 128];
  });
}

describe("luffy character", () => {
  it("has valid metadata, registry entry, and passes runtime validation", () => {
    expect(luffy.id).toBe("luffy");
    expect(luffy.name).toBe("Monkey D. Luffy");
    expect(characterRegistry.get("luffy")).toBe(luffy);
    expect(getCharacterById("luffy")).toBe(luffy);
    expect(listCharacters().some((c) => c.id === "luffy")).toBe(true);
    expect(validateCharacterConfig(luffy)).toEqual({ valid: true, issues: [] });
    expect(luffy.animations[luffy.defaultAnimation]).toBeDefined();
  });

  it("embeds the exact unmodified 1024x1408 RGBA sprite.png from assets/characters/luffy", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "luffy", "sprite.png");
    const buf = fs.readFileSync(pngPath);
    expect(buf.readUInt32BE(16)).toBe(1024);
    expect(buf.readUInt32BE(20)).toBe(1408);
    expect(buf[25]).toBe(6);
    expect(luffy.frameWidth).toBe(128);
    expect(luffy.frameHeight).toBe(128);
    expect(luffy.layout).toEqual({ type: "grid", columns: 8, rows: 11 });
    expect(luffy.spriteUrl).toBe(`data:image/png;base64,${buf.toString("base64")}`);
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
      const walkClip = resolveAnimationClip(luffy, "walk", dir)!;
      expect(walkClip.animationName).toBe("walk");
      expect(walkClip.loop).toBe(true);
      expect(walkClip.flipX).toBe(false);
      expect(coordsOf("walk", dir)).toEqual(expectedWalk[dir]);

      const runClip = resolveAnimationClip(luffy, "run", dir)!;
      expect(runClip.animationName).toBe("run");
      expect(runClip.loop).toBe(true);
      expect(runClip.flipX).toBe(false);
      expect(coordsOf("run", dir)).toEqual(expectedRun[dir]);

      for (const frame of [...walkClip.frames, ...runClip.frames]) {
        const rect = extractFrameRect(luffy, frame, false, 1024);
        expect(rect.sw).toBe(128);
        expect(rect.sh).toBe(128);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(1024);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(1408);
      }
    }
  });

  it("maps every idle, expression, and Gum-Gum signature animation within bounds", () => {
    expect(coordsOf("idle")).toEqual([[0, 8], [1, 8]]);
    expect(coordsOf("alert")).toEqual([[2, 8]]);
    expect(coordsOf("curious")).toEqual([[3, 8], [4, 8]]);
    expect(coordsOf("laugh")).toEqual([[5, 8], [1, 8], [5, 8]]);
    expect(coordsOf("hatAdjust")).toEqual([[6, 8], [7, 8]]);
    expect(coordsOf("jump")).toEqual([[0, 9], [1, 9], [2, 9]]);
    expect(coordsOf("gumGumPistol")).toEqual([[3, 9], [4, 9], [5, 9]]);
    expect(coordsOf("gumGumBazooka")).toEqual([[6, 9], [7, 9], [0, 10]]);
    expect(coordsOf("gumGumGatling")).toEqual([[1, 10], [2, 10], [3, 10]]);
    expect(coordsOf("gumGumWhip")).toEqual([[4, 10], [5, 10]]);
    expect(coordsOf("excited")).toEqual([[6, 10]]);
    expect(coordsOf("sleep")).toEqual([[7, 10]]);
  });

  it("completes one-shot actions, cancels on movement, and finishes timed idle actions", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(100, null));
    const completed: string[] = [];

    startAction(state, "gumGumPistol", true);
    for (let i = 0; i < 3; i++) {
      stepAnimation(
        state,
        luffy,
        idleStep,
        i === 0 ? 0 : 125,
        { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
        1024,
      );
      expect(state.animation).toBe("gumGumPistol");
    }
    stepAnimation(
      state,
      luffy,
      idleStep,
      220,
      { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
      1024,
    );
    expect(completed).toEqual(["gumGumPistol"]);
    expect(state.activeAction).toBeNull();

    stepAnimation(state, luffy, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("idle");

    // Movement cancels active idle action
    startAction(state, "hatAdjust", true);
    stepAnimation(state, luffy, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("hatAdjust");

    const walkStep = followBehavior.update(state, makeCtx(50, { x: 600, y: 200 }));
    stepAnimation(state, luffy, walkStep, 50, { idleTimeoutMs: 3500 }, 1024);
    expect(state.activeAction).toBeNull();
    expect(state.animation).toBe("run");
  });

  it("supports wander, static, and CursorCharacter React API", () => {
    const wanderStep = wanderBehavior.update(makeState(200, 200), makeCtx(100, null));
    expect(wanderStep.isMoving).toBe(true);

    const byId = createElement(CursorCharacter, { character: "luffy", behavior: "follow" });
    const byConfig = createElement(CursorCharacter, { character: luffy, behavior: "follow" });
    expect(byId.props.character).toBe("luffy");
    expect(byConfig.props.character).toBe(luffy);
  });
});
