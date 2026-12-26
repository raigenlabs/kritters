import { useEffect, useRef } from "react";
import {
  defaultSpriteLoader,
  extractFrameRect,
  resolveAnimationClip,
  type AnimationName,
  type CharacterConfig,
  type Direction,
} from "cursor-critters";

interface SpritePreviewProps {
  readonly character: CharacterConfig;
  readonly scale?: number;
  readonly animation?: AnimationName;
  readonly direction?: Direction;
  readonly frameIndex?: number;
  readonly className?: string;
}

/**
 * Renders a crisp nearest-neighbor pixel-art frame from any registered character.
 */
export function SpritePreview({
  character,
  scale = 2,
  animation,
  direction = "S",
  frameIndex = 0,
  className,
}: SpritePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const width = Math.round(character.frameWidth * scale);
  const height = Math.round(character.frameHeight * scale);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const targetAnim = animation ?? character.defaultAnimation;

    void defaultSpriteLoader
      .load(character.spriteUrl)
      .then((img) => {
        if (cancelled) return;
        const clip = resolveAnimationClip(character, targetAnim, direction);
        const frames = clip?.frames ?? [0];
        const frame = frames[frameIndex % frames.length] ?? 0;
        const rect = extractFrameRect(
          character,
          frame,
          clip?.flipX ?? false,
          img.naturalWidth,
        );
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = false;
        if (rect.flipX) {
          ctx.save();
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, width, height);
          ctx.restore();
        } else {
          ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, width, height);
        }
      })
      .catch(() => {
        // Ignore preview errors
      });

    return () => {
      cancelled = true;
    };
  }, [character, width, height, animation, direction, frameIndex]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{ imageRendering: "pixelated", display: "block" }}
      aria-label={`${character.name} ${animation ?? character.defaultAnimation} preview`}
    />
  );
}
