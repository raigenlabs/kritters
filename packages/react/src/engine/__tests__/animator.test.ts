import { describe, expect, it } from "vitest";
import { stepAnimation } from "../animator";
import { sampleCritter } from "../../characters/sampleCritter";
import type { CritterRuntimeState } from "../types";

function createInitialState(): CritterRuntimeState {
  return {
    x: 100,
    y: 100,
    vx: 0,
    vy: 0,
    targetX: 100,
    targetY: 100,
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
    hasPointer: false,
  };
}

describe("stepAnimation", () => {
  it("advances frames based on elapsed deltaMs", () => {
    const state = createInitialState();
    // idle is 2 fps => 500ms per frame
    stepAnimation(
      state,
      sampleCritter,
      { dx: 0, dy: 0, isMoving: false, isRunning: false },
      250,
      { idleTimeoutMs: 3500 },
    );
    expect(state.frameIndex).toBe(0);

    stepAnimation(
      state,
      sampleCritter,
      { dx: 0, dy: 0, isMoving: false, isRunning: false },
      300,
      { idleTimeoutMs: 3500 },
    );
    expect(state.frameIndex).toBe(1);
  });

  it("transitions to sleep after idleTimeoutMs", () => {
    const state = createInitialState();
    stepAnimation(
      state,
      sampleCritter,
      { dx: 0, dy: 0, isMoving: false, isRunning: false },
      3600,
      { idleTimeoutMs: 3500 },
    );
    expect(state.animation).toBe("sleep");
  });

  it("transitions to walk (fallback from run) and updates direction when moving", () => {
    const state = createInitialState();
    stepAnimation(
      state,
      sampleCritter,
      { dx: 12, dy: 0, isMoving: true, isRunning: true },
      16,
      { idleTimeoutMs: 3500 },
    );
    expect(state.direction).toBe("E");
    expect(state.animation).toBe("walk");
    expect(state.idleElapsedMs).toBe(0);
  });
});
