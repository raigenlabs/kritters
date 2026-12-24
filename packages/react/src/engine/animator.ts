import { detectDirection } from "./direction";
import { extractFrameRect, resolveAnimationClip } from "./frame-extractor";
import type {
  AnimationName,
  BehaviorStepResult,
  CharacterConfig,
  CritterRuntimeState,
  SpriteRect,
} from "./types";

export interface AnimatorOptions {
  readonly idleTimeoutMs: number;
  readonly overrideAnimation?: AnimationName;
  readonly random?: () => number;
  readonly onActionComplete?: (animation: AnimationName) => void;
}

const SPECIAL_IDLE_STEP_MS = 1500;
const DEFAULT_IDLE_ACTION_MIN_MS = 5000;
const DEFAULT_IDLE_ACTION_MAX_MS = 11000;

/**
 * Starts a one-shot action animation on the character's runtime state.
 */
export function startAction(
  state: CritterRuntimeState,
  animation: AnimationName,
  cancelOnMove = true,
): void {
  state.activeAction = { animation, cancelOnMove };
  state.frameIndex = 0;
  state.elapsedInFrameMs = 0;
  state.gaitDistancePx = 0;
}

function pickWeightedIdleAction(
  character: CharacterConfig,
  lastAction: AnimationName | null,
  rand: number,
): AnimationName | null {
  const actions = character.settings?.idleActions;
  if (!actions || actions.length === 0) return null;

  const candidates =
    actions.length > 1 && lastAction !== null
      ? actions.filter((a) => a.animation !== lastAction)
      : actions;
  const pool = candidates.length > 0 ? candidates : actions;

  let totalWeight = 0;
  for (const item of pool) {
    totalWeight += Math.max(0.01, item.weight ?? 1);
  }

  let threshold = Math.min(0.999999, Math.max(0, rand)) * totalWeight;
  for (const item of pool) {
    threshold -= Math.max(0.01, item.weight ?? 1);
    if (threshold <= 0) {
      return item.animation;
    }
  }
  return pool[pool.length - 1]?.animation ?? null;
}

/**
 * Updates animation state transitions and frame timing using elapsed milliseconds
 * or distance-synchronized gait when `stridePixels` is configured.
 */
export function stepAnimation(
  state: CritterRuntimeState,
  character: CharacterConfig,
  step: BehaviorStepResult,
  deltaMs: number,
  options: AnimatorOptions,
  sheetWidth?: number,
): SpriteRect | null {
  const randFn = options.random ?? Math.random;
  let desiredAnimation: AnimationName;
  let playingAction = false;

  if (options.overrideAnimation) {
    const newDir = step.isMoving ? detectDirection(step.dx, step.dy) : null;
    if (newDir) {
      state.direction = newDir;
    }
    desiredAnimation = options.overrideAnimation;
  } else if (state.activeAction) {
    if (step.isMoving && state.activeAction.cancelOnMove) {
      state.activeAction = null;
      state.nextIdleActionInMs = null;
    } else {
      playingAction = true;
      state.gaitDistancePx = 0;
      desiredAnimation = state.activeAction.animation;
    }
  }

  if (!options.overrideAnimation && !playingAction) {
    if (step.isAlerting) {
      state.idleElapsedMs = 0;
      state.specialIdleIndex = 0;
      state.specialIdleElapsedMs = 0;
      state.gaitDistancePx = 0;
      state.nextIdleActionInMs = null;
      desiredAnimation = character.animations["alert"] ? "alert" : "idle";
    } else if (step.isMoving) {
      state.idleElapsedMs = 0;
      state.specialIdleIndex = 0;
      state.specialIdleElapsedMs = 0;
      state.nextIdleActionInMs = null;
      const newDir = detectDirection(step.dx, step.dy);
      if (newDir) {
        state.direction = newDir;
      }
      desiredAnimation = step.isRunning ? "run" : "walk";
    } else {
      state.gaitDistancePx = 0;
      state.idleElapsedMs += deltaMs;

      const idleActions = character.settings?.idleActions;
      if (idleActions && idleActions.length > 0) {
        if (state.nextIdleActionInMs === null) {
          const minMs = character.settings?.idleActionIntervalMs?.min ?? DEFAULT_IDLE_ACTION_MIN_MS;
          const maxMs = character.settings?.idleActionIntervalMs?.max ?? DEFAULT_IDLE_ACTION_MAX_MS;
          state.nextIdleActionInMs = minMs + randFn() * Math.max(0, maxMs - minMs);
        }
        state.nextIdleActionInMs -= deltaMs;
        if (state.nextIdleActionInMs <= 0) {
          const picked = pickWeightedIdleAction(character, state.lastIdleAction, randFn());
          state.nextIdleActionInMs = null;
          if (picked) {
            const actionCfg = idleActions.find((a) => a.animation === picked);
            state.activeAction = {
              animation: picked,
              cancelOnMove: actionCfg?.cancelOnMove ?? true,
              ...(actionCfg?.durationMs !== undefined ? { remainingMs: actionCfg.durationMs } : {}),
            };
            state.lastIdleAction = picked;
            playingAction = true;
            desiredAnimation = picked;
          } else {
            desiredAnimation = character.animations["idle"] ? "idle" : character.defaultAnimation;
          }
        } else {
          desiredAnimation = selectIdleAnimation(state, character, deltaMs, options.idleTimeoutMs);
        }
      } else {
        desiredAnimation = selectIdleAnimation(state, character, deltaMs, options.idleTimeoutMs);
      }
    }
  }

  const clip = resolveAnimationClip(character, desiredAnimation!, state.direction);
  if (!clip || clip.frames.length === 0) {
    return null;
  }

  if (clip.animationName !== state.animation) {
    state.animation = clip.animationName;
    state.frameIndex = 0;
    state.elapsedInFrameMs = 0;
  }

  const currentFrame = clip.frames[state.frameIndex % clip.frames.length];
  if (currentFrame === undefined) {
    return null;
  }

  const frameRect = extractFrameRect(character, currentFrame, clip.flipX, sheetWidth);
  const stridePixels = character.settings?.stridePixels;

  if (!playingAction && step.isMoving && stridePixels && stridePixels > 0) {
    state.gaitDistancePx += step.distance;
    if (state.gaitDistancePx >= stridePixels) {
      const advanceCount = Math.floor(state.gaitDistancePx / stridePixels);
      state.gaitDistancePx %= stridePixels;
      if (clip.loop) {
        state.frameIndex = (state.frameIndex + advanceCount) % clip.frames.length;
        if (playingAction && state.activeAction) {
          const remaining = (state.activeAction.remainingMs ?? 2400) - deltaMs;
          if (remaining <= 0) {
            const finishedName = state.activeAction.animation;
            state.activeAction = null;
            options.onActionComplete?.(finishedName);
          } else {
            state.activeAction.remainingMs = remaining;
          }
        }
      } else {
        state.frameIndex = Math.min(clip.frames.length - 1, state.frameIndex + advanceCount);
      }
    }
  } else {
    const frameDurationMs = frameRect.durationMs ?? 1000 / Math.max(1, clip.fps);
    state.elapsedInFrameMs += deltaMs;
    if (state.elapsedInFrameMs >= frameDurationMs) {
      const advanceCount = Math.floor(state.elapsedInFrameMs / frameDurationMs);
      state.elapsedInFrameMs %= frameDurationMs;

      if (clip.loop) {
        state.frameIndex = (state.frameIndex + advanceCount) % clip.frames.length;
        if (playingAction && state.activeAction) {
          const remaining = (state.activeAction.remainingMs ?? 2400) - deltaMs;
          if (remaining <= 0) {
            const finishedName = state.activeAction.animation;
            state.activeAction = null;
            options.onActionComplete?.(finishedName);
          } else {
            state.activeAction.remainingMs = remaining;
          }
        }
      } else {
        const nextIndex = state.frameIndex + advanceCount;
        if (nextIndex >= clip.frames.length) {
          state.frameIndex = clip.frames.length - 1;
          if (playingAction && state.activeAction) {
            const finishedName = state.activeAction.animation;
            state.activeAction = null;
            options.onActionComplete?.(finishedName);
          }
        } else {
          state.frameIndex = nextIndex;
        }
      }
    }
  }

  const activeFrame = clip.frames[state.frameIndex] ?? currentFrame;
  return extractFrameRect(character, activeFrame, clip.flipX, sheetWidth);
}

function selectIdleAnimation(
  state: CritterRuntimeState,
  character: CharacterConfig,
  deltaMs: number,
  idleTimeoutMs: number,
): AnimationName {
  if (state.idleElapsedMs >= idleTimeoutMs) {
    const specialIdles = character.settings?.specialIdles;
    if (specialIdles && specialIdles.length > 0) {
      const clampedIdx = Math.min(state.specialIdleIndex, specialIdles.length - 1);
      let chosen = specialIdles[clampedIdx] ?? "sleep";
      if (clampedIdx < specialIdles.length - 1 && state.animation === chosen) {
        state.specialIdleElapsedMs += deltaMs;
        if (state.specialIdleElapsedMs >= SPECIAL_IDLE_STEP_MS) {
          state.specialIdleElapsedMs = 0;
          state.specialIdleIndex = clampedIdx + 1;
          chosen = specialIdles[state.specialIdleIndex] ?? chosen;
        }
      }
      return chosen;
    }
    if (character.animations["sleep"]) {
      return "sleep";
    }
    return character.defaultAnimation;
  }
  return character.animations["idle"] ? "idle" : character.defaultAnimation;
}
