import type { Direction } from "./types";

const SECTOR_DIRECTIONS: readonly Direction[] = [
  "E",
  "SE",
  "S",
  "SW",
  "W",
  "NW",
  "N",
  "NE",
] as const;

/**
 * Detects one of the eight cardinal/intercardinal directions from a 2D delta vector.
 * Returns null if the vector magnitude is below `deadzone`.
 */
export function detectDirection(dx: number, dy: number, deadzone = 0.01): Direction | null {
  const distSq = dx * dx + dy * dy;
  if (distSq < deadzone * deadzone) {
    return null;
  }

  // atan2 returns [-PI, PI] where 0 is East (+x) and PI/2 is South (+y in screen coordinates).
  const angle = Math.atan2(dy, dx);
  const normalized = angle < 0 ? angle + Math.PI * 2 : angle;
  const sector = Math.round(normalized / (Math.PI / 4)) % 8;
  return SECTOR_DIRECTIONS[sector] ?? "S";
}

const OPPOSITE_HORIZONTAL: Partial<Record<Direction, Direction>> = {
  E: "W",
  W: "E",
  NE: "NW",
  NW: "NE",
  SE: "SW",
  SW: "SE",
};

const NEAREST_FALLBACKS: Record<Direction, readonly Direction[]> = {
  N: ["N", "NE", "NW", "E", "W", "S"],
  NE: ["NE", "N", "E", "NW", "SE", "S"],
  E: ["E", "NE", "SE", "W", "S", "N"],
  SE: ["SE", "S", "E", "SW", "NE", "N"],
  S: ["S", "SE", "SW", "E", "W", "N"],
  SW: ["SW", "S", "W", "SE", "NW", "N"],
  W: ["W", "NW", "SW", "E", "S", "N"],
  NW: ["NW", "N", "W", "NE", "SW", "S"],
};

export interface ResolvedDirectionKey {
  readonly key: Direction | "default";
  readonly autoFlipX: boolean;
}

/**
 * Resolves the best available direction key from a map of direction clips,
 * supporting horizontal mirroring and nearest-direction fallbacks.
 */
export function resolveDirectionKey(
  desired: Direction,
  availableKeys: readonly string[],
): ResolvedDirectionKey | null {
  const available = new Set(availableKeys);

  if (available.has(desired)) {
    return { key: desired, autoFlipX: false };
  }

  const mirror = OPPOSITE_HORIZONTAL[desired];
  if (mirror && available.has(mirror)) {
    return { key: mirror, autoFlipX: true };
  }

  for (const candidate of NEAREST_FALLBACKS[desired]) {
    if (available.has(candidate)) {
      return { key: candidate, autoFlipX: false };
    }
  }

  if (available.has("default")) {
    return { key: "default", autoFlipX: false };
  }

  const first = availableKeys[0];
  if (first && (first === "default" || first in NEAREST_FALLBACKS)) {
    return { key: first as Direction | "default", autoFlipX: false };
  }

  return null;
}
