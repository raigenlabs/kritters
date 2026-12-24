/**
 * Eight cardinal and intercardinal directions supported by CursorCritters.
 */
export type Direction = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export const ALL_DIRECTIONS: readonly Direction[] = [
  "N",
  "NE",
  "E",
  "SE",
  "S",
  "SW",
  "W",
  "NW",
] as const;

/**
 * Standard animation state names, plus arbitrary character-specific state names.
 */
export type StandardAnimationName = "idle" | "walk" | "run" | "sleep" | "scratch" | "jump";
export type AnimationName = StandardAnimationName | (string & {});

/**
 * Built-in movement behaviors. Additional custom behaviors can be registered
 * or passed as a BehaviorHandler.
 */
export type BuiltinBehaviorName = "follow" | "wander" | "static";
export type BehaviorName = BuiltinBehaviorName | (string & {});

/**
 * Frame coordinate specified in grid units (0-indexed column and row)
 * or linear grid index.
 */
export interface GridFrameRef {
  readonly col: number;
  readonly row: number;
  /** Optional per-frame duration override in milliseconds. */
  readonly durationMs?: number;
}

/**
 * Frame coordinate specified as an explicit pixel rectangle on the sprite sheet.
 */
export interface RectFrameRef {
  readonly x: number;
  readonly y: number;
  readonly width?: number;
  readonly height?: number;
  /** Optional per-frame duration override in milliseconds. */
  readonly durationMs?: number;
}

/**
 * Linear 0-indexed frame number in a row-major grid sprite sheet.
 */
export type IndexFrameRef = number;

export type FrameRef = IndexFrameRef | GridFrameRef | RectFrameRef;

/**
 * Animation clip definition for a single direction (or a directionless animation).
 */
export interface DirectionalClip {
  readonly frames: readonly FrameRef[];
  /** Override FPS for this clip; falls back to AnimationConfig.fps. */
  readonly fps?: number;
  /** Override looping for this clip; falls back to AnimationConfig.loop. */
  readonly loop?: boolean;
  /** Optional horizontal flip when reusing an opposite direction's frames. */
  readonly flipX?: boolean;
}

/**
 * Definition of a single animation state (e.g. "idle", "walk", "sleep").
 */
export interface AnimationConfig {
  /** Frames per second when playing this animation. */
  readonly fps: number;
  /** Whether the animation loops (defaults to true). */
  readonly loop?: boolean;
  /**
   * Direction-specific frame sequences. Use "default" for directionless
   * animations or when a direction falls back to a shared clip.
   */
  readonly directions: Partial<Record<Direction | "default", readonly FrameRef[] | DirectionalClip>>;
}

/**
 * Sprite-sheet layout metadata.
 */
export interface SpriteSheetLayout {
  /** Layout mode: "grid" uses frameWidth/frameHeight cells; "custom" uses explicit rects. */
  readonly type: "grid" | "custom";
  /** Number of columns in a grid sprite sheet (optional; inferred from image width if omitted). */
  readonly columns?: number;
  /** Number of rows in a grid sprite sheet (optional; inferred from image height if omitted). */
  readonly rows?: number;
  /** Horizontal pixel offset before the first cell (defaults to 0). */
  readonly marginX?: number;
  /** Vertical pixel offset before the first cell (defaults to 0). */
  readonly marginY?: number;
  /** Horizontal spacing between cells in pixels (defaults to 0). */
  readonly spacingX?: number;
  /** Vertical spacing between cells in pixels (defaults to 0). */
  readonly spacingY?: number;
}

/**
 * Optional randomized idle action configuration.
 */
export interface IdleActionConfig {
  readonly animation: AnimationName;
  /** Relative selection weight (higher = more frequent; defaults to 1). */
  readonly weight?: number;
  /** Whether movement cancels this action immediately (defaults to true). */
  readonly cancelOnMove?: boolean;
  /** Optional max duration in ms for looping idle actions (defaults to 2400ms). */
  readonly durationMs?: number;
}

/**
 * Optional character-specific tuning and metadata.
 */
export interface CharacterSettings {
  /** Preferred default scale multiplier when not overridden by props. */
  readonly defaultScale?: number;
  /** Preferred base speed multiplier when not overridden by props. */
  readonly defaultSpeed?: number;
  /** CSS pixels travelled per walking/running frame for distance-synchronized gait. */
  readonly stridePixels?: number;
  /** Comfortable stopping radius in CSS pixels when following a target (defaults to 48). */
  readonly stopDistance?: number;
  /** Optional alert pause duration in ms before chasing after being idle (e.g. 600). */
  readonly alertDurationMs?: number;
  /** Minimum idle duration in ms before alert triggers (defaults to 200). */
  readonly alertThresholdMs?: number;
  /** Special idle animations to cycle through after idleTimeout (e.g. ["scratch", "sleep"]). */
  readonly specialIdles?: readonly AnimationName[];
  /** Optional randomized idle actions triggered periodically while stationary. */
  readonly idleActions?: readonly IdleActionConfig[];
  /** Min/max interval in ms between randomized idle actions (defaults to 5000..11000). */
  readonly idleActionIntervalMs?: { readonly min: number; readonly max: number };
  /** Anchor point in normalized [0..1] frame coordinates (defaults to { x: 0.5, y: 0.5 }). */
  readonly anchor?: { readonly x: number; readonly y: number };
}

/**
 * Complete, strongly typed character configuration.
 */
export interface CharacterConfig {
  /** Unique kebab-case identifier (e.g. "orange-cat", "sample-critter"). */
  readonly id: string;
  /** Human-readable display name. */
  readonly name: string;
  /** Short description of the character. */
  readonly description: string;
  /** Sprite sheet URL, relative asset path, or data URI. */
  readonly spriteUrl: string;
  /** Default frame width in pixels. */
  readonly frameWidth: number;
  /** Default frame height in pixels. */
  readonly frameHeight: number;
  /** Sprite-sheet layout descriptor. */
  readonly layout: SpriteSheetLayout;
  /** Default animation state name (must exist in `animations`). */
  readonly defaultAnimation: AnimationName;
  /** Map of animation state names to their definitions. */
  readonly animations: Record<string, AnimationConfig>;
  /** Optional character license (e.g. "CC0-1.0", "MIT"). */
  readonly license?: string;
  /** Optional author / artist attribution. */
  readonly author?: string;
  /** Whether this character is a template/placeholder rather than a full character pack. */
  readonly isTemplate?: boolean;
  /** Optional character-specific settings. */
  readonly settings?: CharacterSettings;
}

/**
 * Pixel rectangle extracted from a sprite sheet.
 */
export interface SpriteRect {
  readonly sx: number;
  readonly sy: number;
  readonly sw: number;
  readonly sh: number;
  readonly flipX: boolean;
  readonly durationMs?: number;
}

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface ViewportBounds {
  readonly width: number;
  readonly height: number;
}

/**
 * Mutable character motion/animation state updated each frame.
 */
export interface CritterRuntimeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  direction: Direction;
  animation: AnimationName;
  frameIndex: number;
  elapsedInFrameMs: number;
  idleElapsedMs: number;
  specialIdleIndex: number;
  specialIdleElapsedMs: number;
  gaitDistancePx: number;
  alertRemainingMs: number;
  activeAction: {
    animation: AnimationName;
    cancelOnMove: boolean;
    remainingMs?: number | undefined;
  } | null;
  nextIdleActionInMs: number | null;
  lastIdleAction: AnimationName | null;
  wanderTimerMs: number;
  hasPointer: boolean;
}

/**
 * Context passed to movement behaviors on every tick.
 */
export interface BehaviorContext {
  readonly deltaMs: number;
  readonly speed: number;
  readonly runThreshold: number;
  readonly idleTimeout: number;
  readonly stopDistance: number;
  readonly alertDurationMs: number;
  readonly alertThresholdMs: number;
  readonly viewport: ViewportBounds;
  readonly pointer: Point2D | null;
  readonly characterSize: { readonly width: number; readonly height: number };
}

/**
 * Result returned by a movement behavior for the current tick.
 */
export interface BehaviorStepResult {
  readonly dx: number;
  readonly dy: number;
  readonly distance: number;
  readonly isMoving: boolean;
  readonly isRunning: boolean;
  readonly isAlerting?: boolean;
}

export interface MovementBehavior {
  readonly name: BehaviorName;
  update(state: CritterRuntimeState, ctx: BehaviorContext): BehaviorStepResult;
}
