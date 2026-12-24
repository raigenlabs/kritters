import { startAction, stepAnimation } from "./animator";
import { getBehavior } from "./behaviors";
import { CanvasRenderer } from "./renderer";
import { defaultSpriteLoader, type SpriteLoader } from "./sprite-loader";
import type {
  AnimationName,
  BehaviorName,
  CharacterConfig,
  CritterRuntimeState,
  Point2D,
  ViewportBounds,
} from "./types";
import { assertValidCharacterConfig } from "./validation";
import { clampToViewport } from "./viewport";

export interface EngineOptions {
  readonly canvas: HTMLCanvasElement;
  readonly character: CharacterConfig;
  readonly behavior?: BehaviorName;
  readonly animation?: AnimationName | undefined;
  readonly animationKey?: number | undefined;
  readonly speed?: number;
  readonly scale?: number;
  readonly enabled?: boolean;
  readonly idleTimeout?: number;
  readonly runThreshold?: number;
  readonly respectReducedMotion?: boolean;
  readonly initialPosition?: Point2D;
  readonly boundsElement?: HTMLElement | null;
  readonly spriteLoader?: SpriteLoader;
  readonly onCharacterClick?: (event: MouseEvent) => void;
  readonly onError?: (error: Error) => void;
}

const MAX_DELTA_MS = 100;

/**
 * Framework-independent controller managing the animation loop, pointer tracking,
 * sprite loading, and Canvas 2D rendering for a single character instance.
 */
export class CursorCritterEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: CanvasRenderer;
  private readonly spriteLoader: SpriteLoader;

  private character: CharacterConfig;
  private behaviorName: BehaviorName;
  private overrideAnimation: AnimationName | undefined;
  private overrideAnimationKey: number | undefined;
  private speed: number;
  private scale: number;
  private enabled: boolean;
  private idleTimeout: number;
  private runThreshold: number;
  private respectReducedMotion: boolean;
  private boundsElement: HTMLElement | null;
  private onCharacterClick: ((event: MouseEvent) => void) | undefined;
  private onError: ((error: Error) => void) | undefined;

  private image: HTMLImageElement | null = null;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private destroyed = false;
  private pointer: Point2D | null = null;
  private prefersReducedMotion = false;
  private motionMediaQuery: MediaQueryList | null = null;

  private readonly state: CritterRuntimeState;

  constructor(options: EngineOptions) {
    assertValidCharacterConfig(options.character);

    this.canvas = options.canvas;
    this.renderer = new CanvasRenderer(options.canvas);
    this.spriteLoader = options.spriteLoader ?? defaultSpriteLoader;

    this.character = options.character;
    this.behaviorName = options.behavior ?? "follow";
    this.overrideAnimation = options.animation;
    this.overrideAnimationKey = options.animationKey;
    this.speed = options.speed ?? options.character.settings?.defaultSpeed ?? 1;
    this.scale = options.scale ?? options.character.settings?.defaultScale ?? 2;
    this.enabled = options.enabled ?? true;
    this.idleTimeout = options.idleTimeout ?? 3500;
    this.runThreshold = options.runThreshold ?? 140;
    this.respectReducedMotion = options.respectReducedMotion ?? true;
    this.boundsElement = options.boundsElement ?? null;
    this.onCharacterClick = options.onCharacterClick;
    this.onError = options.onError;

    const viewport = this.getViewport();
    const startX = options.initialPosition?.x ?? Math.round(viewport.width / 2);
    const startY = options.initialPosition?.y ?? Math.round(viewport.height / 2);

    this.state = {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      targetX: startX,
      targetY: startY,
      direction: "S",
      animation: options.character.defaultAnimation,
      frameIndex: 0,
      elapsedInFrameMs: 0,
      idleElapsedMs: 0,
      specialIdleIndex: 0,
      specialIdleElapsedMs: 0,
      gaitDistancePx: 0,
      alertRemainingMs: 0,
      activeAction: null,
      nextIdleActionInMs: null,
      lastIdleAction: null,
      wanderTimerMs: 0,
      hasPointer: false,
    };

    this.setupListeners();
    this.syncViewportSize();
    void this.loadSprite(this.character.spriteUrl);
    if (this.enabled) {
      this.start();
    }
  }

  updateOptions(next: Partial<Omit<EngineOptions, "canvas" | "spriteLoader">>): void {
    if (this.destroyed) return;

    if (next.character && next.character !== this.character) {
      assertValidCharacterConfig(next.character);
      const prevUrl = this.character.spriteUrl;
      this.character = next.character;
      this.state.animation = next.character.defaultAnimation;
      this.state.frameIndex = 0;
      this.state.elapsedInFrameMs = 0;
      this.state.gaitDistancePx = 0;
      this.state.alertRemainingMs = 0;
      this.state.specialIdleElapsedMs = 0;
      this.state.activeAction = null;
      this.state.nextIdleActionInMs = null;
      this.state.lastIdleAction = null;
      if (next.character.spriteUrl !== prevUrl) {
        this.image = null;
        void this.loadSprite(next.character.spriteUrl);
      }
    }

    if (next.behavior !== undefined) this.behaviorName = next.behavior;
    if ("animation" in next) {
      if (next.animation !== this.overrideAnimation) {
        this.overrideAnimation = next.animation;
        this.state.frameIndex = 0;
        this.state.elapsedInFrameMs = 0;
      }
    }
    if ("animationKey" in next && next.animationKey !== this.overrideAnimationKey) {
      this.overrideAnimationKey = next.animationKey;
      this.state.frameIndex = 0;
      this.state.elapsedInFrameMs = 0;
    }
    if (next.speed !== undefined) this.speed = next.speed;
    if (next.scale !== undefined) this.scale = next.scale;
    if (next.idleTimeout !== undefined) this.idleTimeout = next.idleTimeout;
    if (next.runThreshold !== undefined) this.runThreshold = next.runThreshold;
    if (next.respectReducedMotion !== undefined) {
      this.respectReducedMotion = next.respectReducedMotion;
    }
    if (next.boundsElement !== undefined) {
      this.boundsElement = next.boundsElement ?? null;
      this.syncViewportSize();
    }
    if (next.onCharacterClick !== undefined) {
      this.onCharacterClick = next.onCharacterClick;
    }
    if (next.onError !== undefined) {
      this.onError = next.onError;
    }

    if (next.enabled !== undefined && next.enabled !== this.enabled) {
      this.enabled = next.enabled;
      if (this.enabled) {
        this.start();
      } else {
        this.stop();
        this.renderer.clear();
      }
    }
  }

  playAction(animation: AnimationName, cancelOnMove = true): void {
    if (this.destroyed) return;
    startAction(this.state, animation, cancelOnMove);
  }

  start(): void {
    if (this.destroyed || this.rafId !== null || !this.enabled) return;
    this.lastTimestamp = null;
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = null;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stop();
    this.teardownListeners();
    this.renderer.clear();
  }

  private async loadSprite(url: string): Promise<void> {
    try {
      const img = await this.spriteLoader.load(url);
      if (!this.destroyed && this.character.spriteUrl === url) {
        this.image = img;
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.onError?.(error);
    }
  }

  private readonly tick = (timestamp: number): void => {
    if (this.destroyed || !this.enabled) {
      this.rafId = null;
      return;
    }

    const rawDelta = this.lastTimestamp === null ? 16 : timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;
    const deltaMs = Math.min(MAX_DELTA_MS, Math.max(0, rawDelta));

    this.syncViewportSize();
    const viewport = this.getViewport();

    const reducedMotionActive = this.respectReducedMotion && this.prefersReducedMotion;
    const behavior = reducedMotionActive ? getBehavior("static") : getBehavior(this.behaviorName);

    const charW = this.character.frameWidth * this.scale;
    const charH = this.character.frameHeight * this.scale;

    const stepResult = behavior.update(this.state, {
      deltaMs,
      speed: Math.max(0, this.speed),
      runThreshold: this.runThreshold,
      idleTimeout: this.idleTimeout,
      stopDistance: this.character.settings?.stopDistance ?? 48,
      alertDurationMs: this.character.animations["alert"]
        ? (this.character.settings?.alertDurationMs ?? 0)
        : 0,
      alertThresholdMs: this.character.settings?.alertThresholdMs ?? 200,
      viewport,
      pointer: this.pointer,
      characterSize: { width: charW, height: charH },
    });

    const clamped = clampToViewport(this.state.x, this.state.y, viewport, charW, charH);
    this.state.x = clamped.x;
    this.state.y = clamped.y;

    const rect = stepAnimation(
      this.state,
      this.character,
      stepResult,
      reducedMotionActive ? 0 : deltaMs,
      {
        idleTimeoutMs: this.idleTimeout,
        ...(this.overrideAnimation !== undefined
          ? { overrideAnimation: this.overrideAnimation }
          : {}),
      },
      this.image?.naturalWidth,
    );

    this.renderer.clear();
    if (this.image && rect) {
      const anchor = this.character.settings?.anchor;
      this.renderer.drawSprite({
        image: this.image,
        rect,
        x: this.state.x,
        y: this.state.y,
        scale: this.scale,
        anchorX: anchor?.x ?? 0.5,
        anchorY: anchor?.y ?? 0.5,
      });
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private getViewport(): ViewportBounds {
    if (this.boundsElement) {
      const rect = this.boundsElement.getBoundingClientRect();
      return {
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      };
    }
    return {
      width: Math.max(1, window.innerWidth),
      height: Math.max(1, window.innerHeight),
    };
  }

  private syncViewportSize(): void {
    const viewport = this.getViewport();
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    this.renderer.resize(viewport.width, viewport.height, dpr);
  }

  private toLocalPoint(clientX: number, clientY: number): Point2D {
    if (this.boundsElement) {
      const rect = this.boundsElement.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }
    return { x: clientX, y: clientY };
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    this.pointer = this.toLocalPoint(event.clientX, event.clientY);
    this.state.hasPointer = true;
  };

  private readonly handleWindowClick = (event: MouseEvent): void => {
    if (!this.onCharacterClick || !this.enabled) return;

    const pt = this.toLocalPoint(event.clientX, event.clientY);
    const halfW = (this.character.frameWidth * this.scale) / 2;
    const halfH = (this.character.frameHeight * this.scale) / 2;

    if (
      pt.x >= this.state.x - halfW &&
      pt.x <= this.state.x + halfW &&
      pt.y >= this.state.y - halfH &&
      pt.y <= this.state.y + halfH
    ) {
      this.onCharacterClick(event);
    }
  };

  private readonly handleResize = (): void => {
    this.syncViewportSize();
  };

  private readonly handleReducedMotionChange = (event: MediaQueryListEvent): void => {
    this.prefersReducedMotion = event.matches;
  };

  private setupListeners(): void {
    if (typeof window === "undefined") return;
    window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    window.addEventListener("click", this.handleWindowClick, { passive: true });
    window.addEventListener("resize", this.handleResize, { passive: true });

    if (typeof window.matchMedia === "function") {
      this.motionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.prefersReducedMotion = this.motionMediaQuery.matches;
      this.motionMediaQuery.addEventListener("change", this.handleReducedMotionChange);
    }
  }

  private teardownListeners(): void {
    if (typeof window === "undefined") return;
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("click", this.handleWindowClick);
    window.removeEventListener("resize", this.handleResize);
    this.motionMediaQuery?.removeEventListener("change", this.handleReducedMotionChange);
    this.motionMediaQuery = null;
  }
}
