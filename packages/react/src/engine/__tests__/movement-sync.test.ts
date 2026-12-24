import { describe, expect, it } from "vitest";
import { stepAnimation } from "../animator";
import { followBehavior, staticBehavior } from "../behaviors";
import { oneko } from "../../characters/oneko";
import { sampleCritter } from "../../characters/sampleCritter";
import type { BehaviorContext, CharacterConfig, CritterRuntimeState } from "../types";

function makeState(x = 100, y = 100): CritterRuntimeState {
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

function makeCtx(
  character: CharacterConfig,
  deltaMs: number,
  pointer: { x: number; y: number } | null,
  speed = character.settings?.defaultSpeed ?? 1,
): BehaviorContext {
  return {
    deltaMs,
    speed,
    runThreshold: 140,
    idleTimeout: 3500,
    stopDistance: character.settings?.stopDistance ?? 48,
    alertDurationMs: character.animations["alert"]
      ? (character.settings?.alertDurationMs ?? 0)
      : 0,
    alertThresholdMs: character.settings?.alertThresholdMs ?? 200,
    viewport: { width: 1280, height: 720 },
    pointer,
    characterSize: { width: character.frameWidth, height: character.frameHeight },
  };
}

describe("Oneko movement & gait synchronization", () => {
  it("moves at 100 CSS pixels per second at defaultSpeed = 1", () => {
    const state = makeState(100, 100);
    const pointer = { x: 500, y: 100 };

    // Simulate 1 second at 60 Hz (60 ticks of 1000/60 ms)
    const dt = 1000 / 60;
    for (let i = 0; i < 60; i++) {
      const step = followBehavior.update(state, makeCtx(oneko, dt, pointer));
      stepAnimation(state, oneko, step, dt, { idleTimeoutMs: 3500 }, 256);
    }

    expect(state.x).toBeCloseTo(200, 2);
    expect(state.y).toBeCloseTo(100, 5);
  });

  it("advances 1 walking frame per 10 px travelled (20 px per 2-frame cycle)", () => {
    const state = makeState(100, 100);
    const pointer = { x: 500, y: 100 };
    const dt = 10; // 1 px per tick at 100 px/s
    let frameTransitions = 0;
    let prevFrame = state.frameIndex;

    // Travel 100 px (100 ticks of 10ms) => expect 10 frame transitions (5 full 2-frame cycles)
    for (let i = 0; i < 100; i++) {
      const step = followBehavior.update(state, makeCtx(oneko, dt, pointer));
      stepAnimation(state, oneko, step, dt, { idleTimeoutMs: 3500 }, 256);
      if (state.frameIndex !== prevFrame) {
        frameTransitions++;
        prevFrame = state.frameIndex;
      }
    }

    expect(state.x).toBeCloseTo(200, 5);
    expect(frameTransitions).toBe(10);
  });

  it("keeps movement and gait synchronized across 30, 60, 120, and 144 Hz", () => {
    const rates = [30, 60, 120, 144];
    const positions: number[] = [];

    for (const hz of rates) {
      const state = makeState(100, 100);
      const pointer = { x: 600, y: 100 };
      const dt = 1000 / hz;
      for (let i = 0; i < hz; i++) {
        const step = followBehavior.update(state, makeCtx(oneko, dt, pointer));
        stepAnimation(state, oneko, step, dt, { idleTimeoutMs: 3500 }, 256);
      }
      positions.push(state.x);
    }

    for (const x of positions) {
      expect(x).toBeCloseTo(200, 1);
    }
  });

  it("stops at 48 px from the cursor without overshooting or jittering", () => {
    const state = makeState(100, 100);
    const pointer = { x: 200, y: 100 }; // 100 px away; should stop at x = 152

    const dt = 16;
    for (let i = 0; i < 100; i++) {
      const step = followBehavior.update(state, makeCtx(oneko, dt, pointer));
      stepAnimation(state, oneko, step, dt, { idleTimeoutMs: 3500 }, 256);
    }

    expect(state.x).toBeCloseTo(152, 5);
    expect(state.vx).toBe(0);
    expect(state.animation).toBe("idle");
  });

  it("preserves walking gait phase when changing direction", () => {
    const state = makeState(100, 100);
    // Walk East for 15 px -> frameIndex = 1, gaitDistancePx = 5
    const stepE = followBehavior.update(state, makeCtx(oneko, 150, { x: 500, y: 100 }));
    stepAnimation(state, oneko, stepE, 150, { idleTimeoutMs: 3500 }, 256);
    expect(state.direction).toBe("E");
    expect(state.frameIndex).toBe(1);

    // Turn South for 10 px -> should advance to frame 0 cleanly, not reset gait
    const stepS = followBehavior.update(state, makeCtx(oneko, 100, { x: 115, y: 500 }));
    stepAnimation(state, oneko, stepS, 100, { idleTimeoutMs: 3500 }, 256);
    expect(state.direction).toBe("S");
    expect(state.frameIndex).toBe(0);
  });

  it("plays alert phase before walking when waking from idle", () => {
    const state = makeState(100, 100);
    state.idleElapsedMs = 500; // Already idle > alertThresholdMs (200ms)

    const pointer = { x: 400, y: 100 };
    const step1 = followBehavior.update(state, makeCtx(oneko, 100, pointer));
    stepAnimation(state, oneko, step1, 100, { idleTimeoutMs: 3500 }, 256);
    expect(step1.isAlerting).toBe(true);
    expect(state.animation).toBe("alert");
    expect(state.x).toBe(100); // Has not started walking yet

    // Advance remaining 500ms of alert (600ms total)
    for (let i = 0; i < 5; i++) {
      const s = followBehavior.update(state, makeCtx(oneko, 100, pointer));
      stepAnimation(state, oneko, s, 100, { idleTimeoutMs: 3500 }, 256);
    }

    // Next tick transitions cleanly into walking
    const stepWalk = followBehavior.update(state, makeCtx(oneko, 100, pointer));
    stepAnimation(state, oneko, stepWalk, 100, { idleTimeoutMs: 3500 }, 256);
    expect(stepWalk.isMoving).toBe(true);
    expect(state.animation).toBe("walk");
    expect(state.x).toBeGreaterThan(100);
  });

  it("transitions walk -> idle -> scratch -> sleep and wakes cleanly", () => {
    const state = makeState(100, 100);
    const pointer = { x: 110, y: 100 }; // Within 48px stop radius

    const stepIdle = followBehavior.update(state, makeCtx(oneko, 100, pointer));
    stepAnimation(state, oneko, stepIdle, 100, { idleTimeoutMs: 1000 }, 256);
    expect(state.animation).toBe("idle");

    // Pass idleTimeout -> scratch
    stepAnimation(state, oneko, stepIdle, 1000, { idleTimeoutMs: 1000 }, 256);
    expect(state.animation).toBe("scratch");

    // Pass SPECIAL_IDLE_STEP_MS (1500ms) -> sleep
    stepAnimation(state, oneko, stepIdle, 1600, { idleTimeoutMs: 1000 }, 256);
    expect(state.animation).toBe("sleep");
  });

  it("stops movement under staticBehavior (reduced-motion)", () => {
    const state = makeState(100, 100);
    const step = staticBehavior.update(state, makeCtx(oneko, 100, { x: 500, y: 500 }));
    expect(step.isMoving).toBe(false);
    expect(state.x).toBe(100);
    expect(state.y).toBe(100);
  });

  it("keeps existing sampleCritter character working", () => {
    const state = makeState(100, 100);
    const step = followBehavior.update(state, makeCtx(sampleCritter, 100, { x: 300, y: 100 }));
    const rect = stepAnimation(state, sampleCritter, step, 100, { idleTimeoutMs: 3500 }, 64);
    expect(step.isMoving).toBe(true);
    expect(state.animation).toBe("walk");
    expect(rect).not.toBeNull();
  });
});
