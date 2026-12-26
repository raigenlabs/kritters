// React public API
export { CursorCharacter, type CursorCharacterProps } from "./react/CursorCharacter";

// Character registry & built-in characters
export { batman } from "./characters/batman";
export { calico } from "./characters/calico";
export { gojo } from "./characters/gojo";
export { guts } from "./characters/guts";
export { inu } from "./characters/inu";
export { luffy } from "./characters/luffy";
export { oneko } from "./characters/oneko";
export { pikachu } from "./characters/pikachu";
export { sampleCritter } from "./characters/sampleCritter";
export { tanjiro } from "./characters/tanjiro";
export { tora } from "./characters/tora";
export {
  characterRegistry,
  getCharacterById,
  listCharacters,
  registerCharacter,
} from "./characters/registry";

// Engine & extensibility exports
export { startAction, stepAnimation, type AnimatorOptions } from "./engine/animator";
export { CursorCritterEngine, type EngineOptions } from "./engine/controller";
export {
  followBehavior,
  getBehavior,
  registerBehavior,
  staticBehavior,
  wanderBehavior,
} from "./engine/behaviors";
export { detectDirection, resolveDirectionKey } from "./engine/direction";
export { extractFrameRect, resolveAnimationClip } from "./engine/frame-extractor";
export { SpriteLoader, defaultSpriteLoader } from "./engine/sprite-loader";
export {
  assertValidCharacterConfig,
  validateCharacterConfig,
  type ValidationIssue,
  type ValidationResult,
} from "./engine/validation";
export { clampToViewport } from "./engine/viewport";
export {
  ALL_DIRECTIONS,
  type AnimationConfig,
  type AnimationName,
  type BehaviorContext,
  type BehaviorName,
  type BehaviorStepResult,
  type BuiltinBehaviorName,
  type CharacterConfig,
  type CharacterSettings,
  type CritterRuntimeState,
  type Direction,
  type DirectionalClip,
  type FrameRef,
  type GridFrameRef,
  type IdleActionConfig,
  type IndexFrameRef,
  type MovementBehavior,
  type Point2D,
  type RectFrameRef,
  type SpriteRect,
  type SpriteSheetLayout,
  type StandardAnimationName,
  type ViewportBounds,
} from "./engine/types";
