import type { CharacterConfig } from "../engine/types";
import { assertValidCharacterConfig } from "../engine/validation";
import { batman } from "./batman";
import { calico } from "./calico";
import { gojo } from "./gojo";
import { guts } from "./guts";
import { inu } from "./inu";
import { luffy } from "./luffy";
import { oneko } from "./oneko";
import { pikachu } from "./pikachu";
import { sampleCritter } from "./sampleCritter";
import { tanjiro } from "./tanjiro";
import { tora } from "./tora";

const registry = new Map<string, CharacterConfig>([
  [oneko.id, oneko],
  [inu.id, inu],
  [calico.id, calico],
  [tora.id, tora],
  [pikachu.id, pikachu],
  [batman.id, batman],
  [luffy.id, luffy],
  [gojo.id, gojo],
  [tanjiro.id, tanjiro],
  [guts.id, guts],
  [sampleCritter.id, sampleCritter],
]);

/**
 * Registers a character configuration in the runtime registry.
 */
export function registerCharacter(character: CharacterConfig): void {
  assertValidCharacterConfig(character);
  registry.set(character.id, character);
}

/**
 * Looks up a registered character by its kebab-case ID.
 */
export function getCharacterById(id: string): CharacterConfig | undefined {
  return registry.get(id);
}

/**
 * Returns all currently registered characters.
 */
export function listCharacters(): readonly CharacterConfig[] {
  return Array.from(registry.values());
}

/**
 * Read-only view of the built-in character registry.
 */
export const characterRegistry: ReadonlyMap<string, CharacterConfig> = registry;
