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
}

/**
 * Updates animation state transitions and frame timing using elapsed milliseconds.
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

  if (step.isMoving) {
    state.idleElapsedMs = 0;
    const newDir = detectDirection(step.dx, step.dy);
    if (newDir) {
      state.direction = newDir;
    }
    desiredAnimation = step.isRunning ? "run" : "walk";
  } else {
    state.idleElapsedMs += deltaMs;
    if (state.idleElapsedMs >= options.idleTimeoutMs) {
      const specialIdles = character.settings?.specialIdles;
      if (specialIdles && specialIdles.length > 0) {
        const chosen = specialIdles[state.specialIdleIndex % specialIdles.length];
        desiredAnimation = chosen ?? "sleep";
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

  const activeFrame = clip.frames[state.frameIndex] ?? currentFrame;
  return extractFrameRect(character, activeFrame, clip.flipX, sheetWidth);
}
