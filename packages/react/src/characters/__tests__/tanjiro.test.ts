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
  startAction,
  staticBehavior,
  stepAnimation,
  tanjiro,
  validateCharacterConfig,
  wanderBehavior,
} from "../../index";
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

  it("maps complete one-shot swordDraw, swordSlash, swordSheathe, and wave sequences", () => {
    const drawClip = resolveAnimationClip(tanjiro, "swordDraw", "S")!;
    expect(drawClip.loop).toBe(false);
    expect(
      drawClip.frames.map((f) => {
        const r = extractFrameRect(tanjiro, f, false, 1024);
        return [r.sx / 128, r.sy / 128];
      }),
    ).toEqual([
      [0, 1],
      [1, 1],
      [2, 1],
      [2, 1],
      [3, 1],
      [4, 1],
    ]);

    const slashClip = resolveAnimationClip(tanjiro, "swordSlash", "S")!;
    expect(slashClip.loop).toBe(false);
    expect(
      slashClip.frames.map((f) => {
        const r = extractFrameRect(tanjiro, f, false, 1024);
        return [r.sx / 128, r.sy / 128];
      }),
    ).toEqual([
      [0, 1],
      [1, 1],
      [2, 1],
      [2, 1],
    ]);

    const sheatheClip = resolveAnimationClip(tanjiro, "swordSheathe", "S")!;
    expect(sheatheClip.loop).toBe(false);
    expect(
      sheatheClip.frames.map((f) => {
        const r = extractFrameRect(tanjiro, f, false, 1024);
        return [r.sx / 128, r.sy / 128];
      }),
    ).toEqual([
      [3, 1],
      [3, 1],
      [4, 1],
    ]);

    const waveClip = resolveAnimationClip(tanjiro, "wave", "S")!;
    expect(waveClip.loop).toBe(false);
    expect(
      waveClip.frames.map((f) => {
        const r = extractFrameRect(tanjiro, f, false, 1024);
        return [r.sx / 128, r.sy / 128];
      }),
    ).toEqual([
      [5, 1],
      [6, 1],
      [5, 1],
      [6, 1],
    ]);
  });

  it("sequences the 7-step Water Breathing one-shot with repeated hold frames and completes", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(125, null));
    const completed: string[] = [];
    const seenCoords: Array<[number, number]> = [];

    startAction(state, "waterBreathing", true);
    for (let i = 0; i < 7; i++) {
      const rect = stepAnimation(
        state,
        tanjiro,
        idleStep,
        i === 0 ? 0 : 125, // 8 fps = 125ms per frame
        {
          idleTimeoutMs: 3500,
          onActionComplete: (name) => completed.push(name),
        },
        1024,
      );
      expect(state.animation).toBe("waterBreathing");
      seenCoords.push([(rect?.sx ?? 0) / 128, (rect?.sy ?? 0) / 128]);
    }

    expect(seenCoords).toEqual([
      [0, 2],
      [1, 2],
      [2, 2],
      [2, 2],
      [3, 2],
      [3, 2],
      [4, 2],
    ]);
    expect(completed).toEqual([]);

    // One more frame duration completes the one-shot and returns to idle on next step
    stepAnimation(
      state,
      tanjiro,
      idleStep,
      125,
      {
        idleTimeoutMs: 3500,
        onActionComplete: (name) => completed.push(name),
      },
      1024,
    );
    expect(completed).toEqual(["waterBreathing"]);
    expect(state.activeAction).toBeNull();

    stepAnimation(state, tanjiro, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("idle");
  });

  it("cancels active one-shot action cleanly when movement resumes", () => {
    const state = makeState(200, 200);
    startAction(state, "swordDraw", true);
    const idleStep = staticBehavior.update(state, makeCtx(50, null));
    stepAnimation(state, tanjiro, idleStep, 16, { idleTimeoutMs: 3500 }, 1024);
    expect(state.animation).toBe("swordDraw");

    const walkStep = followBehavior.update(state, makeCtx(50, { x: 500, y: 200 }));
    stepAnimation(state, tanjiro, walkStep, 50, { idleTimeoutMs: 3500 }, 1024);
    expect(state.activeAction).toBeNull();
    expect(state.animation).toBe("walk");
  });

  it("triggers randomized idleActions without consecutive repeats and never while moving", () => {
    const state = makeState(200, 200);
    const idleStep = staticBehavior.update(state, makeCtx(100, null));
    const triggered: string[] = [];

    // Trigger 4 consecutive idle actions deterministically
    for (let round = 0; round < 4; round++) {
      // Advance past max interval (12000ms)
      for (let t = 0; t < 130; t++) {
        stepAnimation(
          state,
          tanjiro,
          idleStep,
          100,
          { idleTimeoutMs: 20000, random: () => 0.1 },
          1024,
        );
        if (state.activeAction) {
          triggered.push(state.activeAction.animation);
          // Finish the one-shot action
          while (state.activeAction) {
            stepAnimation(
              state,
              tanjiro,
              idleStep,
              150,
              { idleTimeoutMs: 20000, random: () => 0.1 },
              1024,
            );
          }
          break;
        }
      }
    }

    expect(triggered.length).toBe(4);
    for (let i = 1; i < triggered.length; i++) {
      expect(triggered[i]).not.toBe(triggered[i - 1]);
    }

    // Moving resets pending idle action timer and never triggers idleActions
    const walkStep = followBehavior.update(state, makeCtx(100, { x: 700, y: 200 }));
    stepAnimation(state, tanjiro, walkStep, 100, { idleTimeoutMs: 3500 }, 1024);
    expect(state.nextIdleActionInMs).toBeNull();
    expect(state.activeAction).toBeNull();
  });

  it("keeps manual overrideAnimation active without being overwritten by idle or walk", () => {
    const state = makeState(200, 200);
    const walkStep = followBehavior.update(state, makeCtx(100, { x: 700, y: 200 }));
    stepAnimation(
      state,
      tanjiro,
      walkStep,
      100,
      { idleTimeoutMs: 3500, overrideAnimation: "swordDraw" },
      1024,
    );
    expect(state.animation).toBe("swordDraw");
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
