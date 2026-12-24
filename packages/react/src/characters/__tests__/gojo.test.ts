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
  gojo,
  listCharacters,
  resolveAnimationClip,
  staticBehavior,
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
    speed: gojo.settings?.defaultSpeed ?? 1.1,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: gojo.settings?.stopDistance ?? 52,
    alertDurationMs: gojo.settings?.alertDurationMs ?? 500,
    alertThresholdMs: gojo.settings?.alertThresholdMs ?? 200,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: gojo.frameWidth, height: gojo.frameHeight },
  };
}

describe("gojo character", () => {
  it("is registered in the character registry and passes runtime validation", () => {
    expect(getCharacterById("gojo")).toBe(gojo);
    expect(listCharacters().some((c) => c.id === "gojo")).toBe(true);
    expect(validateCharacterConfig(gojo)).toEqual({ valid: true, issues: [] });
  });

  it("embeds the exact unmodified sprite.png asset from assets/characters/gojo", () => {
    const pngPath = path.join(repoRoot, "assets", "characters", "gojo", "sprite.png");
    const expectedUri = `data:image/png;base64,${fs.readFileSync(pngPath).toString("base64")}`;
    expect(gojo.spriteUrl).toBe(expectedUri);
  });

  it("maps all 8 walking directions and special animations within 384x240 bounds", () => {
    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(gojo, "walk", dir);
      expect(clip).not.toBeNull();
      expect(clip?.animationName).toBe("walk");
      expect(clip?.flipX).toBe(false);
      expect(clip?.frames.length).toBe(2);

      for (const frame of clip!.frames) {
        const rect = extractFrameRect(gojo, frame, false, 384);
        expect(rect.sw).toBe(48);
        expect(rect.sh).toBe(48);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(384);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(240);
      }
    }

    for (const anim of ["idle", "alert", "tired", "sleep", "scratch", "float"] as const) {
      const clip = resolveAnimationClip(gojo, anim, "S");
      expect(clip?.animationName).toBe(anim);
      for (const frame of clip!.frames) {
        const rect = extractFrameRect(gojo, frame, false, 384);
        expect(rect.sw).toBe(48);
        expect(rect.sh).toBe(48);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(384);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(240);
      }
    }
  });

  it("supports follow behavior with 52px stop distance and 12px stride", () => {
    const state = makeState(100, 100);
    const pointer = { x: 252, y: 100 }; // 152px away; stops at x = 200

    for (let i = 0; i < 60; i++) {
      const step = followBehavior.update(state, makeCtx(50, pointer));
      stepAnimation(state, gojo, step, 50, { idleTimeoutMs: 3500 }, 384);
    }

    expect(state.x).toBeCloseTo(200, 4);
    expect(state.animation).toBe("idle");
  });

  it("supports wander and static behaviors and switching between modes", () => {
    const state = makeState(300, 300);

    // Wander moves within viewport
    const wanderStep = wanderBehavior.update(state, makeCtx(100, null));
    stepAnimation(state, gojo, wanderStep, 100, { idleTimeoutMs: 3500 }, 384);
    expect(wanderStep.isMoving).toBe(true);
    expect(state.animation).toBe("walk");

    // Switch to static: stops moving immediately even with pointer far away
    const posBeforeStatic = { x: state.x, y: state.y };
    const staticStep = staticBehavior.update(state, makeCtx(100, { x: 900, y: 600 }));
    stepAnimation(state, gojo, staticStep, 100, { idleTimeoutMs: 3500 }, 384);
    expect(staticStep.isMoving).toBe(false);
    expect(state.x).toBe(posBeforeStatic.x);
    expect(state.y).toBe(posBeforeStatic.y);
    expect(state.animation).toBe("idle");

    // Switch back to follow: resumes tracking pointer
    const followStep = followBehavior.update(state, makeCtx(100, { x: 900, y: 600 }));
    expect(followStep.isMoving).toBe(true);
  });

  it("cycles through Gojo special idles (float -> scratch -> sleep)", () => {
    const state = makeState(200, 200);
    const pointer = { x: 210, y: 200 };
    const idleStep = followBehavior.update(state, makeCtx(50, pointer));

    stepAnimation(state, gojo, idleStep, 3600, { idleTimeoutMs: 3500 }, 384);
    expect(state.animation).toBe("float");

    stepAnimation(state, gojo, idleStep, 1600, { idleTimeoutMs: 3500 }, 384);
    expect(state.animation).toBe("scratch");

    stepAnimation(state, gojo, idleStep, 1600, { idleTimeoutMs: 3500 }, 384);
    expect(state.animation).toBe("sleep");
  });

  it("supports both string ID and CharacterConfig in CursorCharacter React API", () => {
    const byId = createElement(CursorCharacter, { character: "gojo", behavior: "wander" });
    const byConfig = createElement(CursorCharacter, { character: gojo, behavior: "static" });
    expect(byId.props.character).toBe("gojo");
    expect(byConfig.props.character).toBe(gojo);
  });
});
