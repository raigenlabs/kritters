import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ALL_DIRECTIONS,
  CursorCharacter,
  extractFrameRect,
  followBehavior,
  getCharacterById,
  guts,
  listCharacters,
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
    speed: guts.settings?.defaultSpeed ?? 0.9,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: guts.settings?.stopDistance ?? 56,
    alertDurationMs: guts.settings?.alertDurationMs ?? 500,
    alertThresholdMs: guts.settings?.alertThresholdMs ?? 250,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: guts.frameWidth, height: guts.frameHeight },
  };
}

function coordsOf(anim: string, dir: Direction = "S"): Array<[number, number]> {
  const clip = resolveAnimationClip(guts, anim, dir)!;
  return clip.frames.map((f) => {
    const r = extractFrameRect(guts, f, clip.flipX, 1024);
    return [r.sx / 128, r.sy / 128];
  });
}

describe("guts character", () => {
  it("is registered in the character registry and passes runtime validation", () => {
    expect(getCharacterById("guts")).toBe(guts);
    expect(listCharacters().some((c) => c.id === "guts")).toBe(true);
    expect(validateCharacterConfig(guts)).toEqual({ valid: true, issues: [] });
  });

  it("embeds the exact unmodified 1024x768 RGBA sprite.png from assets/characters/guts", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "guts", "sprite.png");
    const buf = fs.readFileSync(pngPath);
    expect(buf.readUInt32BE(16)).toBe(1024);
    expect(buf.readUInt32BE(20)).toBe(768);
    expect(buf[25]).toBe(6); // RGBA with alpha
    expect(guts.frameWidth).toBe(128);
    expect(guts.frameHeight).toBe(128);
    expect(guts.layout).toEqual({ type: "grid", columns: 8, rows: 6 });
    expect(guts.spriteUrl).toBe(`data:image/png;base64,${buf.toString("base64")}`);
  });

  it("maps all 8 walk directions with 4 frames each and exact mirroring rules", () => {
    const expectedWalk: Record<
      Direction,
      { flipX: boolean; coords: Array<[number, number]> }
    > = {
      N: { flipX: false, coords: [[0, 4], [1, 4], [2, 4], [3, 4]] },
      NE: { flipX: false, coords: [[0, 5], [1, 5], [2, 5], [3, 5]] },
      E: { flipX: false, coords: [[0, 1], [1, 1], [2, 1], [3, 1]] },
      SE: { flipX: false, coords: [[4, 5], [5, 5], [6, 5], [7, 5]] },
      S: { flipX: false, coords: [[4, 4], [5, 4], [6, 4], [7, 4]] },
      SW: { flipX: true, coords: [[4, 5], [5, 5], [6, 5], [7, 5]] },
      W: { flipX: true, coords: [[0, 1], [1, 1], [2, 1], [3, 1]] },
      NW: { flipX: true, coords: [[0, 5], [1, 5], [2, 5], [3, 5]] },
    };

    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(guts, "walk", dir)!;
      expect(clip.animationName).toBe("walk");
      expect(clip.loop).toBe(true);
      expect(clip.flipX).toBe(expectedWalk[dir].flipX);
      expect(clip.frames.length).toBe(4);
      expect(coordsOf("walk", dir)).toEqual(expectedWalk[dir].coords);

      for (const frame of clip.frames) {
        const rect = extractFrameRect(guts, frame, clip.flipX, 1024);
        expect(rect.sw).toBe(128);
        expect(rect.sh).toBe(128);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(1024);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(768);
      }
    }
  });

  it("maps all special animations with exact coordinates and looping settings", () => {
    expect(resolveAnimationClip(guts, "idle", "S")?.loop).toBe(true);
    expect(coordsOf("idle")).toEqual([
      [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0],
    ]);

    expect(resolveAnimationClip(guts, "alert", "S")?.loop).toBe(false);
    expect(coordsOf("alert")).toEqual([[6, 0]]);

    expect(resolveAnimationClip(guts, "ready", "S")?.loop).toBe(false);
    expect(coordsOf("ready")).toEqual([[7, 0]]);

    expect(resolveAnimationClip(guts, "stepStart", "S")?.loop).toBe(false);
    expect(coordsOf("stepStart")).toEqual([[4, 1], [5, 1]]);

    expect(resolveAnimationClip(guts, "stepStop", "S")?.loop).toBe(false);
    expect(coordsOf("stepStop")).toEqual([[6, 1], [7, 1]]);

    expect(resolveAnimationClip(guts, "battleStance", "S")?.loop).toBe(true);
    expect(coordsOf("battleStance")).toEqual([[0, 2], [1, 2], [2, 2], [1, 2]]);

    expect(resolveAnimationClip(guts, "cleave", "S")?.loop).toBe(false);
    expect(coordsOf("cleave")).toEqual([
      [2, 2], [3, 2], [3, 2], [4, 2], [5, 2], [6, 2], [6, 2], [7, 2],
    ]);

    expect(resolveAnimationClip(guts, "tired", "S")?.loop).toBe(true);
    expect(coordsOf("tired")).toEqual([[0, 3]]);

    expect(resolveAnimationClip(guts, "vigilRest", "S")?.loop).toBe(true);
    expect(coordsOf("vigilRest")).toEqual([[1, 3]]);

    expect(resolveAnimationClip(guts, "sleeping", "S")?.loop).toBe(true);
    expect(coordsOf("sleeping")).toEqual([[2, 3], [3, 3], [4, 3]]);

    expect(resolveAnimationClip(guts, "wallBrace", "S")?.loop).toBe(true);
    expect(coordsOf("wallBrace")).toEqual([[5, 3], [6, 3]]);

    expect(resolveAnimationClip(guts, "edgeStare", "S")?.loop).toBe(true);
    expect(coordsOf("edgeStare")).toEqual([[7, 3]]);
  });

  it("plays cleave one-shot through all 8 frames, completes, and cancels on movement", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(100, null));
    const completed: string[] = [];
    const seenCoords: Array<[number, number]> = [];
    const frameMs = 1000 / 6; // cleave is 6 fps

    startAction(state, "cleave", true);
    for (let i = 0; i < 8; i++) {
      const rect = stepAnimation(
        state,
        guts,
        idleStep,
        i === 0 ? 0 : frameMs,
        { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
        1024,
      );
      expect(state.animation).toBe("cleave");
      seenCoords.push([(rect?.sx ?? 0) / 128, (rect?.sy ?? 0) / 128]);
    }

    expect(seenCoords).toEqual([
      [2, 2], [3, 2], [3, 2], [4, 2], [5, 2], [6, 2], [6, 2], [7, 2],
    ]);
    expect(completed).toEqual([]);

    // Finish final frame duration -> completes and returns to idle
    stepAnimation(
      state,
      guts,
      idleStep,
      frameMs,
      { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
      1024,
    );
    expect(completed).toEqual(["cleave"]);
    expect(state.activeAction).toBeNull();

    stepAnimation(state, guts, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("idle");

    // Cancellation when movement resumes
    startAction(state, "cleave", true);
    stepAnimation(state, guts, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("cleave");

    const walkStep = followBehavior.update(state, makeCtx(50, { x: 600, y: 200 }));
    stepAnimation(state, guts, walkStep, 50, { idleTimeoutMs: 3500 }, 1024);
    expect(state.activeAction).toBeNull();
    expect(state.animation).toBe("walk");
  });

  it("supports follow, wander, static, and specialIdles (tired -> vigilRest -> sleeping)", () => {
    const state = makeState(100, 100);
    const pointer = { x: 356, y: 100 }; // stops at x = 300 (56px stopDistance)

    for (let i = 0; i < 100; i++) {
      const step = followBehavior.update(state, makeCtx(50, pointer));
      stepAnimation(state, guts, step, 50, { idleTimeoutMs: 3500 }, 1024);
    }
    expect(state.x).toBeCloseTo(300, 4);
    expect(state.animation).toBe("idle");

    const wanderStep = wanderBehavior.update(state, makeCtx(100, null));
    expect(wanderStep.isMoving).toBe(true);

    const before = { x: state.x, y: state.y };
    const staticStep = staticBehavior.update(state, makeCtx(100, { x: 900, y: 600 }));
    expect(staticStep.isMoving).toBe(false);
    expect(state.x).toBe(before.x);
    expect(state.y).toBe(before.y);

    // Special idle progression
    const idleState = makeState(200, 200);
    const idleStep = staticBehavior.update(idleState, makeCtx(100, null));
    stepAnimation(idleState, guts, idleStep, 3600, { idleTimeoutMs: 3500 }, 1024);
    expect(idleState.animation).toBe("tired");

    stepAnimation(idleState, guts, idleStep, 1600, { idleTimeoutMs: 3500 }, 1024);
    expect(idleState.animation).toBe("vigilRest");

    stepAnimation(idleState, guts, idleStep, 1600, { idleTimeoutMs: 3500 }, 1024);
    expect(idleState.animation).toBe("sleeping");
  });

  it("supports string ID, CharacterConfig, and animation prop in CursorCharacter", () => {
    const byId = createElement(CursorCharacter, { character: "guts", behavior: "follow" });
    const byConfig = createElement(CursorCharacter, {
      character: guts,
      behavior: "static",
      animation: "cleave",
    });
    expect(byId.props.character).toBe("guts");
    expect(byConfig.props.character).toBe(guts);
    expect(byConfig.props.animation).toBe("cleave");
  });
});
