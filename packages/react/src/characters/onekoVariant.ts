import type { CharacterConfig } from "../engine/types";
import { oneko } from "./oneko";

export interface OnekoVariantInput {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly spriteUrl: string;
}

/**
 * Builds an independent CharacterConfig sharing Oneko's 8x4 32x32 grid layout,
 * animations, and stride/stop/alert tuning with its own sprite asset and metadata.
 */
export function createOnekoVariant(input: OnekoVariantInput): CharacterConfig {
  return {
    id: input.id,
    name: input.name,
    description: input.description,
    spriteUrl: input.spriteUrl,
    frameWidth: 32,
    frameHeight: 32,
    layout: {
      type: "grid",
      columns: 8,
      rows: 4,
    },
    defaultAnimation: "idle",
    license: "Unspecified / Community Oneko Variant — redistribution permission unverified",
    author: "User-supplied Oneko variant sprite sheet",
    animations: oneko.animations,
    ...(oneko.settings ? { settings: oneko.settings } : {}),
  };
}
