import { useEffect, useRef } from "react";
import {
  defaultSpriteLoader,
  extractFrameRect,
  resolveAnimationClip,
  type CharacterConfig,
} from "cursor-critters";

interface SpritePreviewProps {
  readonly character: CharacterConfig;
  readonly scale?: number;
}

/**
 * Renders a crisp static pixel-art preview of a character's default animation frame.
 */
export function SpritePreview({ character, scale = 4 }: SpritePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const width = character.frameWidth * scale;
  const height = character.frameHeight * scale;

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    void defaultSpriteLoader
      .load(character.spriteUrl)
      .then((img) => {
        if (cancelled) return;
        const clip = resolveAnimationClip(character, character.defaultAnimation, "S");
        const firstFrame = clip?.frames[0] ?? 0;
        const rect = extractFrameRect(
          character,
          firstFrame,
          clip?.flipX ?? false,
          img.naturalWidth,
        );
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, width, height);
      })
      .catch(() => {
        // Ignore preview load errors in static card
      });

    return () => {
      cancelled = true;
    };
  }, [character, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ imageRendering: "pixelated", display: "block" }}
      aria-label={`${character.name} preview`}
    />
  );
}
