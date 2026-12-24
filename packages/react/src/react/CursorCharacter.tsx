import { useEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";
import { getCharacterById } from "../characters/registry";
import { CursorCritterEngine } from "../engine/controller";
import type { AnimationName, BehaviorName, CharacterConfig, Point2D } from "../engine/types";

export interface CursorCharacterProps {
  /** Character configuration object or registered character ID (e.g. "oneko"). */
  readonly character: CharacterConfig | string;
  /** Movement behavior mode (defaults to "follow"). */
  readonly behavior?: BehaviorName;
  /** Optional explicit animation state to preview/play instead of automatic state transitions. */
  readonly animation?: AnimationName;
  /** Incrementing key to replay a one-shot `animation` preview from frame 0. */
  readonly animationKey?: number;
  /** Movement speed multiplier (defaults to character setting or 1). */
  readonly speed?: number;
  /** Integer or fractional pixel-art scale multiplier (defaults to character setting or 2). */
  readonly scale?: number;
  /** CSS z-index for the overlay canvas (defaults to 9999). */
  readonly zIndex?: number;
  /** Whether the character is active and rendered (defaults to true). */
  readonly enabled?: boolean;
  /** Milliseconds of inactivity before playing sleep/special idle animations (defaults to 3500). */
  readonly idleTimeout?: number;
  /** Distance in pixels above which the character switches from walk to run (defaults to 140). */
  readonly runThreshold?: number;
  /** Callback invoked when the user clicks directly on the character sprite. */
  readonly onCharacterClick?: (event: MouseEvent) => void;
  /** Callback invoked if the sprite sheet fails to load. */
  readonly onError?: (error: Error) => void;
  /** Respect the user's prefers-reduced-motion media query (defaults to true). */
  readonly respectReducedMotion?: boolean;
  /** Optional starting coordinates. */
  readonly initialPosition?: Point2D;
  /** Optional container element ref to bound the character inside a specific box instead of the full window. */
  readonly containerRef?: RefObject<HTMLElement | null>;
  /** Optional CSS class applied to the underlying canvas element. */
  readonly className?: string;
}

/**
 * Renders an animated pixel-art character onto a non-blocking transparent Canvas 2D overlay.
 */
export function CursorCharacter({
  character,
  behavior = "follow",
  animation,
  animationKey,
  speed,
  scale,
  zIndex = 9999,
  enabled = true,
  idleTimeout = 3500,
  runThreshold = 140,
  onCharacterClick,
  onError,
  respectReducedMotion = true,
  initialPosition,
  containerRef,
  className,
}: CursorCharacterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CursorCritterEngine | null>(null);

  const onClickRef = useRef(onCharacterClick);
  onClickRef.current = onCharacterClick;

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const resolvedCharacter = useMemo(
    () => (typeof character === "string" ? getCharacterById(character) : character),
    [character],
  );

  useEffect(() => {
    if (!resolvedCharacter && typeof character === "string") {
      onErrorRef.current?.(new Error(`Unknown CursorCritters character ID: "${character}".`));
    }
  }, [character, resolvedCharacter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !resolvedCharacter) return;

    const engine = new CursorCritterEngine({
      canvas,
      character: resolvedCharacter,
      behavior,
      ...(animation !== undefined ? { animation } : {}),
      ...(animationKey !== undefined ? { animationKey } : {}),
      ...(speed !== undefined ? { speed } : {}),
      ...(scale !== undefined ? { scale } : {}),
      enabled,
      idleTimeout,
      runThreshold,
      respectReducedMotion,
      ...(initialPosition !== undefined ? { initialPosition } : {}),
      boundsElement: containerRef?.current ?? null,
      onCharacterClick: (e) => onClickRef.current?.(e),
      onError: (err) => onErrorRef.current?.(err),
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Re-create engine only when containerRef or resolvedCharacter transitions between defined/undefined.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, Boolean(resolvedCharacter)]);

  useEffect(() => {
    if (!resolvedCharacter) return;
    engineRef.current?.updateOptions({
      character: resolvedCharacter,
      behavior,
      animation,
      animationKey,
      ...(speed !== undefined ? { speed } : {}),
      ...(scale !== undefined ? { scale } : {}),
      enabled,
      idleTimeout,
      runThreshold,
      respectReducedMotion,
      boundsElement: containerRef?.current ?? null,
    });
  }, [
    resolvedCharacter,
    behavior,
    animation,
    animationKey,
    speed,
    scale,
    enabled,
    idleTimeout,
    runThreshold,
    respectReducedMotion,
    containerRef,
  ]);

  const style: CSSProperties = containerRef
    ? {
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex,
      }
    : {
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex,
      };

  return <canvas ref={canvasRef} className={className} style={style} aria-hidden="true" />;
}
