import type { Point2D, ViewportBounds } from "./types";

/**
 * Clamps a character center position inside the viewport bounds,
 * accounting for half the rendered character dimensions.
 */
export function clampToViewport(
  x: number,
  y: number,
  viewport: ViewportBounds,
  charWidth: number,
  charHeight: number,
  padding = 4,
): Point2D {
  const halfW = Math.max(0, charWidth / 2) + padding;
  const halfH = Math.max(0, charHeight / 2) + padding;

  const minX = Math.min(halfW, viewport.width / 2);
  const maxX = Math.max(minX, viewport.width - halfW);
  const minY = Math.min(halfH, viewport.height / 2);
  const maxY = Math.max(minY, viewport.height - halfH);

  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}
