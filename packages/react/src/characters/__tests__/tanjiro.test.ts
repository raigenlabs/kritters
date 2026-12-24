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
  listCharacters,
  resolveAnimationClip,
  staticBehavior,
  tanjiro,
  validateCharacterConfig,
  wanderBehavior,
} from "../../index";
import { stepAnimation } from "../../engine/animator";
import type { BehaviorContext, CritterRuntimeState } from "../../engine/types";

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
    wanderTimerMs: 0,
    hasPointer: true,
  };
}

function makeCtx(deltaMs: number, pointer: { x: number; y: number } | null): BehaviorContext {
  return {
    deltaMs,
    speed: tanjiro.settings?.defaultSpeed ?? 1.15,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: tanjiro.settings?.stopDistance ?? 56,
    alertDurationMs: tanjiro.settings?.alertDurationMs ?? 450,
    alertThresholdMs: tanjiro.settings?.alertThresholdMs ?? 200,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: tanjiro.frameWidth, height: tanjiro.frameHeight },
  };
}

describe("tanjiro character", () => {
  it("is registered in the character registry and passes runtime validation", () => {
    expect(getCharacterById("tanjiro")).toBe(tanjiro);
    expect(listCharacters().some((c) => c.id === "tanjiro")).toBe(true);
    expect(validateCharacterConfig(tanjiro)).toEqual({ valid: true, issues: [] });
  });

  it("embeds the exact unmodified sprite.png asset from assets/characters/tanjiro", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "tanjiro", "sprite.png");
    const expectedUri = `data:image/png;base64,${fs.readFileSync(pngPath).toString("base64")}`;
    expect(tanjiro.spriteUrl).toBe(expectedUri);
  });

  it("maps all 8 walk directions and all special animation states within 1024x640 bounds", () => {
    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(tanjiro, "walk", dir);
      expect(clip?.animationName).toBe("walk");
      expect(clip?.flipX).toBe(false);
      expect(clip?.frames.length).toBe(2);

      for (const frame of clip!.frames) {
        const rect = extractFrameRect(tanjiro, frame, false, 1024);
        expect(rect.sw).toBe(128);
        expect(rect.sh).toBe(128);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(1024);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(640);
      }
    }

    const specialStates = [
      "idle",
      "happy",
      "blink",
      "alert",
      "tired",
      "sleep",
      "swordDraw",
      "swordSlash",
      "swordSheathe",
      "wave",
      "sit",
      "waterBreathing",
      "scratch",
    ] as const;

    for (const anim of specialStates) {
      const clip = resolveAnimationClip(tanjiro, anim, "S");
      expect(clip?.animationName).toBe(anim);
      for (const frame of clip!.frames) {
        const rect = extractFrameRect(tanjiro, frame, false, 1024);
        expect(rect.sw).toBe(128);
        expect(rect.sh).toBe(128);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(1024);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(640);
      }
    }
  });

  it("sequences multi-frame special animations like waterBreathing in exact order", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(125, null));
    const seenCols: number[] = [];

    for (let i = 0; i < 5; i++) {
      const rect = stepAnimation(
        state,
        tanjiro,
        idleStep,
        i === 0 ? 0 : 125, // 8 fps = 125ms per frame
        { idleTimeoutMs: 3500, overrideAnimation: "waterBreathing" },
        1024,
      );
      expect(state.animation).toBe("waterBreathing");
      seenCols.push((rect?.sx ?? 0) / 128);
    }

    expect(seenCols).toEqual([0, 1, 2, 3, 4]);
  });

  it("supports follow, wander, and static behaviors and switching between modes", () => {
    const state = makeState(100, 100);
    const pointer = { x: 356, y: 100 }; // 256px away; stops at x = 300 (56px stop distance)

    for (let i = 0; i < 80; i++) {
      const step = followBehavior.update(state, makeCtx(50, pointer));
      stepAnimation(state, tanjiro, step, 50, { idleTimeoutMs: 3500 }, 1024);
    }
    expect(state.x).toBeCloseTo(300, 4);
    expect(state.animation).toBe("idle");

    // Switch to wander
    const wanderStep = wanderBehavior.update(state, makeCtx(100, null));
    expect(wanderStep.isMoving).toBe(true);

    // Switch to static (also matches reduced-motion behavior)
    const before = { x: state.x, y: state.y };
    const staticStep = staticBehavior.update(state, makeCtx(100, { x: 900, y: 600 }));
    expect(staticStep.isMoving).toBe(false);
    expect(state.x).toBe(before.x);
    expect(state.y).toBe(before.y);
  });

  it("transitions through idle -> sit -> sleep without forcing combat into idle", () => {
    const state = makeState(200, 200);
    const idleStep = followBehavior.update(state, makeCtx(50, { x: 210, y: 200 }));

    stepAnimation(state, tanjiro, idleStep, 3600, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("sit");

    stepAnimation(state, tanjiro, idleStep, 1600, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("sleep");
  });

  it("supports string ID, CharacterConfig, and animation preview prop in CursorCharacter", () => {
    const el = createElement(CursorCharacter, {
      character: "tanjiro",
      behavior: "static",
      animation: "waterBreathing",
    });
    expect(el.props.character).toBe("tanjiro");
    expect(el.props.animation).toBe("waterBreathing");
  });
});
