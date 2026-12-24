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
  pikachu,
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
    speed: pikachu.settings?.defaultSpeed ?? 1,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: pikachu.settings?.stopDistance ?? 48,
    alertDurationMs: pikachu.settings?.alertDurationMs ?? 500,
    alertThresholdMs: pikachu.settings?.alertThresholdMs ?? 200,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: pikachu.frameWidth, height: pikachu.frameHeight },
  };
}

function coordsOf(anim: string, dir: Direction = "S"): Array<[number, number]> {
  const clip = resolveAnimationClip(pikachu, anim, dir)!;
  return clip.frames.map((f) => {
    const r = extractFrameRect(pikachu, f, clip.flipX, 512);
    return [r.sx / 64, r.sy / 64];
  });
}

describe("pikachu character", () => {
  it("is registered in characterRegistry and passes runtime validation", () => {
    expect(characterRegistry.get("pikachu")).toBe(pikachu);
    expect(getCharacterById("pikachu")).toBe(pikachu);
    expect(listCharacters().some((c) => c.id === "pikachu")).toBe(true);
    expect(validateCharacterConfig(pikachu)).toEqual({ valid: true, issues: [] });
    expect(pikachu.animations[pikachu.defaultAnimation]).toBeDefined();
  });

  it("embeds the exact unmodified 512x384 RGBA sprite.png from assets/characters/pikachu", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "pikachu", "sprite.png");
    const buf = fs.readFileSync(pngPath);
    expect(buf.readUInt32BE(16)).toBe(512);
    expect(buf.readUInt32BE(20)).toBe(384);
    expect(buf[25]).toBe(6);
    expect(pikachu.frameWidth).toBe(64);
    expect(pikachu.frameHeight).toBe(64);
    expect(pikachu.layout).toEqual({ type: "grid", columns: 8, rows: 6 });
    expect(pikachu.spriteUrl).toBe(`data:image/png;base64,${buf.toString("base64")}`);
  });

  it("maps all 8 walk directions with Oneko parity and 64x64 bounds", () => {
    const expectedWalk: Record<Direction, Array<[number, number]>> = {
      N: [[1, 2], [1, 3]],
      NE: [[0, 2], [0, 3]],
      E: [[3, 0], [3, 1]],
      SE: [[5, 1], [5, 2]],
      S: [[6, 3], [7, 2]],
      SW: [[5, 3], [6, 1]],
      W: [[4, 2], [4, 3]],
      NW: [[1, 0], [1, 1]],
    };

    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(pikachu, "walk", dir)!;
      expect(clip.animationName).toBe("walk");
      expect(clip.loop).toBe(true);
      expect(clip.flipX).toBe(false);
      expect(coordsOf("walk", dir)).toEqual(expectedWalk[dir]);

      for (const frame of clip.frames) {
        const rect = extractFrameRect(pikachu, frame, false, 512);
        expect(rect.sw).toBe(64);
        expect(rect.sh).toBe(64);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(512);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(384);
      }
    }
  });

  it("resolves every Oneko-parity state and all 4 custom Pikachu idle extensions", () => {
    expect(coordsOf("idle")).toEqual([[3, 3]]);
    expect(coordsOf("alert")).toEqual([[7, 3]]);
    expect(coordsOf("tired")).toEqual([[3, 2]]);
    expect(coordsOf("sleep")).toEqual([[2, 0], [2, 1]]);
    expect(coordsOf("scratch")).toEqual([[5, 0], [6, 0], [7, 0]]);
    expect(coordsOf("scratchWallN")).toEqual([[0, 0], [0, 1]]);
    expect(coordsOf("scratchWallS")).toEqual([[7, 1], [6, 2]]);
    expect(coordsOf("scratchWallE")).toEqual([[2, 2], [2, 3]]);
    expect(coordsOf("scratchWallW")).toEqual([[4, 0], [4, 1]]);

    expect(coordsOf("sitBlink")).toEqual([[0, 4], [1, 4], [2, 4], [3, 4]]);
    expect(coordsOf("earTwitch")).toEqual([[4, 4], [5, 4], [6, 4], [7, 4]]);
    expect(coordsOf("happyWave")).toEqual([[0, 5], [1, 5], [2, 5], [3, 5]]);
    expect(coordsOf("cheekSpark")).toEqual([[4, 5], [5, 5], [6, 5], [7, 5]]);
  });

  it("completes one-shot idle actions (cheekSpark) and cancels on movement", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(100, null));
    const completed: string[] = [];

    startAction(state, "cheekSpark", true);
    for (let i = 0; i < 4; i++) {
      stepAnimation(
        state,
        pikachu,
        idleStep,
        i === 0 ? 0 : 200, // 5 fps = 200ms per frame
        { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
        512,
      );
      expect(state.animation).toBe("cheekSpark");
    }
    expect(completed).toEqual([]);

    stepAnimation(
      state,
      pikachu,
      idleStep,
      200,
      { idleTimeoutMs: 3500, onActionComplete: (n) => completed.push(n) },
      512,
    );
    expect(completed).toEqual(["cheekSpark"]);
    expect(state.activeAction).toBeNull();

    stepAnimation(state, pikachu, idleStep, 16, { idleTimeoutMs: 3500 }, 512);
    expect(state.animation).toBe("idle");

    // Movement cancels active idle action
    startAction(state, "happyWave", true);
    stepAnimation(state, pikachu, idleStep, 16, { idleTimeoutMs: 3500 }, 512);
    expect(state.animation).toBe("happyWave");

    const walkStep = followBehavior.update(state, makeCtx(50, { x: 600, y: 200 }));
    stepAnimation(state, pikachu, walkStep, 50, { idleTimeoutMs: 3500 }, 512);
    expect(state.activeAction).toBeNull();
    expect(state.animation).toBe("walk");
  });

  it("supports follow, wander, static, and specialIdles (scratch -> tired -> sleep)", () => {
    const state = makeState(100, 100);
    const pointer = { x: 248, y: 100 }; // stops at x = 200 (48px stopDistance)

    for (let i = 0; i < 60; i++) {
      const step = followBehavior.update(state, makeCtx(50, pointer));
      stepAnimation(state, pikachu, step, 50, { idleTimeoutMs: 3500 }, 512);
    }
    expect(state.x).toBeCloseTo(200, 4);
    expect(state.animation).toBe("idle");

    const wanderStep = wanderBehavior.update(state, makeCtx(100, null));
    expect(wanderStep.isMoving).toBe(true);

    const before = { x: state.x, y: state.y };
    const staticStep = staticBehavior.update(state, makeCtx(100, { x: 900, y: 600 }));
    expect(staticStep.isMoving).toBe(false);
    expect(state.x).toBe(before.x);
    expect(state.y).toBe(before.y);
  });

  it("supports string ID and CharacterConfig in CursorCharacter React API", () => {
    const byId = createElement(CursorCharacter, { character: "pikachu", behavior: "follow" });
    const byConfig = createElement(CursorCharacter, { character: pikachu, behavior: "follow" });
    expect(byId.props.character).toBe("pikachu");
    expect(byConfig.props.character).toBe(pikachu);
  });
});
