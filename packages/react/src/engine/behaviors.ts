import type {
  BehaviorContext,
  BehaviorName,
  BehaviorStepResult,
  CritterRuntimeState,
  MovementBehavior,
} from "./types";

const BASE_PIXELS_PER_SECOND = 120;
const FOLLOW_STOP_DISTANCE = 24;

function moveTowardTarget(
  state: CritterRuntimeState,
  targetX: number,
  targetY: number,
  ctx: BehaviorContext,
  stopDistance: number,
): BehaviorStepResult {
  const dx = targetX - state.x;
  const dy = targetY - state.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= stopDistance) {
    state.vx = 0;
    state.vy = 0;
    return { dx: 0, dy: 0, isMoving: false, isRunning: false };
  }

  const maxStep = BASE_PIXELS_PER_SECOND * ctx.speed * (ctx.deltaMs / 1000);
  const step = Math.min(distance - stopDistance, maxStep);
  const ratio = step / distance;
  const moveX = dx * ratio;
  const moveY = dy * ratio;

  state.x += moveX;
  state.y += moveY;
  state.vx = moveX / Math.max(1, ctx.deltaMs / 1000);
  state.vy = moveY / Math.max(1, ctx.deltaMs / 1000);

  const isRunning = distance >= ctx.runThreshold;

  return {
    dx: moveX,
    dy: moveY,
    isMoving: true,
    isRunning,
  };
}

export const followBehavior: MovementBehavior = {
  name: "follow",
  update(state, ctx) {
    if (!ctx.pointer) {
      state.vx = 0;
      state.vy = 0;
      return { dx: 0, dy: 0, isMoving: false, isRunning: false };
    }
    state.targetX = ctx.pointer.x;
    state.targetY = ctx.pointer.y;
    return moveTowardTarget(state, state.targetX, state.targetY, ctx, FOLLOW_STOP_DISTANCE);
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

    return moveTowardTarget(state, state.targetX, state.targetY, ctx, 6);
  },
};

export const staticBehavior: MovementBehavior = {
  name: "static",
  update(state) {
    state.vx = 0;
    state.vy = 0;
    return { dx: 0, dy: 0, isMoving: false, isRunning: false };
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
