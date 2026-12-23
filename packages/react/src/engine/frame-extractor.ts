import { resolveDirectionKey } from "./direction";
import type {
  AnimationConfig,
  AnimationName,
  CharacterConfig,
  Direction,
  DirectionalClip,
  FrameRef,
  SpriteRect,
} from "./types";

export interface ResolvedClip {
  readonly animationName: AnimationName;
  readonly frames: readonly FrameRef[];
  readonly fps: number;
  readonly loop: boolean;
  readonly flipX: boolean;
}

const ANIMATION_FALLBACKS: Record<string, readonly string[]> = {
  run: ["walk", "idle"],
  walk: ["run", "idle"],
  sleep: ["idle"],
  scratch: ["idle"],
  jump: ["walk", "idle"],
  idle: ["walk"],
};

/**
 * Resolves an animation clip for a given character, desired animation name, and direction.
 * Uses documented fallback strategies if the requested animation or direction is not provided.
 */
export function resolveAnimationClip(
  character: CharacterConfig,
  desiredAnimation: AnimationName,
  direction: Direction,
): ResolvedClip | null {
  const candidates: string[] = [desiredAnimation];
  const fallbacks = ANIMATION_FALLBACKS[desiredAnimation];
  if (fallbacks) {
    candidates.push(...fallbacks);
  }
  if (!candidates.includes(character.defaultAnimation)) {
    candidates.push(character.defaultAnimation);
  }

  let chosenName: string | null = null;
  let chosenAnim: AnimationConfig | undefined;

  for (const name of candidates) {
    const anim = character.animations[name];
    if (anim) {
      chosenName = name;
      chosenAnim = anim;
      break;
    }
  }

  if (!chosenName || !chosenAnim) {
    const firstKey = Object.keys(character.animations)[0];
    if (!firstKey) return null;
    chosenName = firstKey;
    chosenAnim = character.animations[firstKey];
  }

  if (!chosenAnim) return null;

  const dirKeys = Object.keys(chosenAnim.directions);
  const resolvedDir = resolveDirectionKey(direction, dirKeys);
  if (!resolvedDir) return null;

  const rawEntry = chosenAnim.directions[resolvedDir.key];
  if (!rawEntry) return null;

  const clip: DirectionalClip = Array.isArray(rawEntry)
    ? { frames: rawEntry }
    : (rawEntry as DirectionalClip);

  return {
    animationName: chosenName,
    frames: clip.frames,
    fps: clip.fps ?? chosenAnim.fps,
    loop: clip.loop ?? chosenAnim.loop ?? true,
    flipX: clip.flipX ?? resolvedDir.autoFlipX,
  };
}

/**
 * Converts a FrameRef into a concrete pixel rectangle on the sprite sheet.
 */
export function extractFrameRect(
  character: CharacterConfig,
  frame: FrameRef,
  flipX: boolean,
  sheetWidth?: number,
): SpriteRect {
  const { frameWidth, frameHeight, layout } = character;
  const marginX = layout.marginX ?? 0;
  const marginY = layout.marginY ?? 0;
  const spacingX = layout.spacingX ?? 0;
  const spacingY = layout.spacingY ?? 0;

  if (typeof frame === "number") {
    const inferredCols =
      layout.columns ??
      (sheetWidth && sheetWidth > marginX
        ? Math.max(1, Math.floor((sheetWidth - marginX + spacingX) / (frameWidth + spacingX)))
        : 1);
    const col = frame % inferredCols;
    const row = Math.floor(frame / inferredCols);
    return {
      sx: marginX + col * (frameWidth + spacingX),
      sy: marginY + row * (frameHeight + spacingY),
      sw: frameWidth,
      sh: frameHeight,
      flipX,
    };
  }

  if ("col" in frame) {
    return {
      sx: marginX + frame.col * (frameWidth + spacingX),
      sy: marginY + frame.row * (frameHeight + spacingY),
      sw: frameWidth,
      sh: frameHeight,
      flipX,
      ...(frame.durationMs !== undefined ? { durationMs: frame.durationMs } : {}),
    };
  }

  return {
    sx: frame.x,
    sy: frame.y,
    sw: frame.width ?? frameWidth,
    sh: frame.height ?? frameHeight,
    flipX,
    ...(frame.durationMs !== undefined ? { durationMs: frame.durationMs } : {}),
  };
}
