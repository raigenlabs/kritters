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
}

const SPECIAL_IDLE_STEP_MS = 1500;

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
  let desiredAnimation: AnimationName;

  if (options.overrideAnimation) {
    const newDir = step.isMoving ? detectDirection(step.dx, step.dy) : null;
    if (newDir) {
      state.direction = newDir;
    }
    desiredAnimation = options.overrideAnimation;
  } else if (step.isAlerting) {
    state.idleElapsedMs = 0;
    state.specialIdleIndex = 0;
    state.specialIdleElapsedMs = 0;
    state.gaitDistancePx = 0;
    desiredAnimation = character.animations["alert"] ? "alert" : "idle";
  } else if (step.isMoving) {
    state.idleElapsedMs = 0;
    state.specialIdleIndex = 0;
    state.specialIdleElapsedMs = 0;
    const newDir = detectDirection(step.dx, step.dy);
    if (newDir) {
      state.direction = newDir;
    }
    desiredAnimation = step.isRunning ? "run" : "walk";
  } else {
    state.gaitDistancePx = 0;
    state.idleElapsedMs += deltaMs;
    if (state.idleElapsedMs >= options.idleTimeoutMs) {
      const specialIdles = character.settings?.specialIdles;
      if (specialIdles && specialIdles.length > 0) {
        const clampedIdx = Math.min(state.specialIdleIndex, specialIdles.length - 1);
        desiredAnimation = specialIdles[clampedIdx] ?? "sleep";
        if (clampedIdx < specialIdles.length - 1 && state.animation === desiredAnimation) {
          state.specialIdleElapsedMs += deltaMs;
          if (state.specialIdleElapsedMs >= SPECIAL_IDLE_STEP_MS) {
            state.specialIdleElapsedMs = 0;
            state.specialIdleIndex = clampedIdx + 1;
            desiredAnimation = specialIdles[state.specialIdleIndex] ?? desiredAnimation;
          }
        }
      } else if (character.animations["sleep"]) {
        desiredAnimation = "sleep";
      } else {
        desiredAnimation = character.defaultAnimation;
      }
    } else {
      desiredAnimation = character.animations["idle"] ? "idle" : character.defaultAnimation;
    }
  }

  const clip = resolveAnimationClip(character, desiredAnimation, state.direction);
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

  if (step.isMoving && stridePixels && stridePixels > 0) {
    state.gaitDistancePx += step.distance;
    if (state.gaitDistancePx >= stridePixels) {
      const advanceCount = Math.floor(state.gaitDistancePx / stridePixels);
      state.gaitDistancePx %= stridePixels;
      if (clip.loop) {
        state.frameIndex = (state.frameIndex + advanceCount) % clip.frames.length;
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
      } else {
        state.frameIndex = Math.min(clip.frames.length - 1, state.frameIndex + advanceCount);
      }
    }
  }

  const activeFrame = clip.frames[state.frameIndex] ?? currentFrame;
  return extractFrameRect(character, activeFrame, clip.flipX, sheetWidth);
}
