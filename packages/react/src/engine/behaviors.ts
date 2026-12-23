import type {
  BehaviorContext,
  BehaviorName,
  BehaviorStepResult,
  CritterRuntimeState,
  MovementBehavior,
} from "./types";

const BASE_PIXELS_PER_SECOND = 100;
const DEFAULT_FOLLOW_STOP_DISTANCE = 48;

function moveTowardTarget(
  state: CritterRuntimeState,
  targetX: number,
  targetY: number,
  ctx: BehaviorContext,
  stopDistance: number,
  allowAlert: boolean,
): BehaviorStepResult {
  const dx = targetX - state.x;
  const dy = targetY - state.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= stopDistance) {
    state.vx = 0;
    state.vy = 0;
    state.alertRemainingMs = 0;
    return { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false, isAlerting: false };
  }

  if (allowAlert && state.alertRemainingMs > 0) {
    state.alertRemainingMs = Math.max(0, state.alertRemainingMs - ctx.deltaMs);
    state.vx = 0;
    state.vy = 0;
    return { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false, isAlerting: true };
  }

  if (
    allowAlert &&
    ctx.alertDurationMs > 0 &&
    state.idleElapsedMs >= ctx.alertThresholdMs
  ) {
    state.alertRemainingMs = Math.max(0, ctx.alertDurationMs - ctx.deltaMs);
    state.idleElapsedMs = 0;
    state.specialIdleIndex = 0;
    state.specialIdleElapsedMs = 0;
    state.vx = 0;
    state.vy = 0;
    return { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false, isAlerting: true };
  }

  const maxStep = BASE_PIXELS_PER_SECOND * ctx.speed * (ctx.deltaMs / 1000);
  const step = Math.min(distance - stopDistance, maxStep);
  const ratio = step / distance;
  const moveX = dx * ratio;
  const moveY = dy * ratio;

  state.x += moveX;
  state.y += moveY;
  const dtSec = Math.max(0.001, ctx.deltaMs / 1000);
  state.vx = moveX / dtSec;
  state.vy = moveY / dtSec;

  const isRunning = distance >= ctx.runThreshold;

  return {
    dx: moveX,
    dy: moveY,
    distance: step,
    isMoving: true,
    isRunning,
    isAlerting: false,
  };
}

export const followBehavior: MovementBehavior = {
  name: "follow",
  update(state, ctx) {
    if (!ctx.pointer) {
      state.vx = 0;
      state.vy = 0;
      state.alertRemainingMs = 0;
      return { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false, isAlerting: false };
    }
    state.targetX = ctx.pointer.x;
    state.targetY = ctx.pointer.y;
    const stopDist = ctx.stopDistance > 0 ? ctx.stopDistance : DEFAULT_FOLLOW_STOP_DISTANCE;
    return moveTowardTarget(state, state.targetX, state.targetY, ctx, stopDist, true);
  },
};

export const wanderBehavior: MovementBehavior = {
  name: "wander",
  update(state, ctx) {
    state.wanderTimerMs -= ctx.deltaMs;

    const distToTarget = Math.hypot(state.targetX - state.x, state.targetY - state.y);
    if (state.wanderTimerMs <= 0 || distToTarget <= 8) {
      const marginX = Math.max(32, ctx.characterSize.width);
      const marginY = Math.max(32, ctx.characterSize.height);
      const usableW = Math.max(1, ctx.viewport.width - marginX * 2);
      const usableH = Math.max(1, ctx.viewport.height - marginY * 2);

      state.targetX = marginX + Math.random() * usableW;
      state.targetY = marginY + Math.random() * usableH;
      state.wanderTimerMs = 2200 + Math.random() * 2800;
    }

    return moveTowardTarget(state, state.targetX, state.targetY, ctx, 6, false);
  },
};

export const staticBehavior: MovementBehavior = {
  name: "static",
  update(state) {
    state.vx = 0;
    state.vy = 0;
    state.alertRemainingMs = 0;
    return { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false, isAlerting: false };
  },
};

const behaviorRegistry = new Map<BehaviorName, MovementBehavior>([
  ["follow", followBehavior],
  ["wander", wanderBehavior],
  ["static", staticBehavior],
]);

/**
 * Registers a custom movement behavior so it can be referenced by name.
 */
export function registerBehavior(behavior: MovementBehavior): void {
  behaviorRegistry.set(behavior.name, behavior);
}

/**
 * Retrieves a movement behavior by name, falling back to `follow` if unknown.
 */
export function getBehavior(name: BehaviorName): MovementBehavior {
  return behaviorRegistry.get(name) ?? followBehavior;
}
