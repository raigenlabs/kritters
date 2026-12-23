import type { SpriteRect } from "./types";

export interface DrawSpriteParams {
  readonly image: HTMLImageElement;
  readonly rect: SpriteRect;
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly anchorX?: number;
  readonly anchorY?: number;
}

/**
 * Crisp pixel-art HTML Canvas 2D renderer.
 */
export class CanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      throw new Error("Unable to acquire 2D rendering context from canvas.");
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.applyCrispSettings();
  }

  resize(width: number, height: number, dpr = 1): void {
    const safeWidth = Math.max(1, Math.floor(width));
    const safeHeight = Math.max(1, Math.floor(height));
    const safeDpr = Math.max(1, dpr);

    if (
      this.cssWidth === safeWidth &&
      this.cssHeight === safeHeight &&
      this.dpr === safeDpr
    ) {
      return;
    }

    this.cssWidth = safeWidth;
    this.cssHeight = safeHeight;
    this.dpr = safeDpr;

    this.canvas.width = Math.floor(safeWidth * safeDpr);
    this.canvas.height = Math.floor(safeHeight * safeDpr);
    this.canvas.style.width = `${safeWidth}px`;
    this.canvas.style.height = `${safeHeight}px`;

    this.ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
    this.applyCrispSettings();
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
  }

  drawSprite(params: DrawSpriteParams): void {
    const { image, rect, x, y, scale, anchorX = 0.5, anchorY = 0.5 } = params;
    const drawW = Math.round(rect.sw * scale);
    const drawH = Math.round(rect.sh * scale);
    const drawX = Math.round(x - drawW * anchorX);
    const drawY = Math.round(y - drawH * anchorY);

    this.applyCrispSettings();

    if (rect.flipX) {
      this.ctx.save();
      this.ctx.translate(drawX + drawW, drawY);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, drawW, drawH);
      this.ctx.restore();
    } else {
      this.ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, drawX, drawY, drawW, drawH);
    }
  }

  private applyCrispSettings(): void {
    this.ctx.imageSmoothingEnabled = false;
  }
}
