# Changelog

All notable changes to **CursorCritters** will be documented in this file.

## [0.1.0] - 2026-12-23

### Added
- **Three Oneko Variants (`inu`, `calico`, `tora`):** Added Inu (floppy-eared pixel dog), Calico (cream-and-brown spotted cat), and Tora (striped tabby cat), each `256x128` (`8x4` grid of `32x32` frames) with full 8-direction `walk`, `idle`, `alert`, `tired`, `sleep`, `scratch`, and wall-scratch animations.
- **Monkey D. Luffy (`luffy`)** built-in character (`1024x1408`, `8x11` grid of `128x128` frames, 8-direction `walk` and `run`, `idle`, `alert`, `curious`, `laugh`, `hatAdjust`, `jump`, `gumGumPistol`, `gumGumBazooka`, `gumGumGatling`, `gumGumWhip`, `excited`, and `sleep`).
- **Batman (`batman`)** built-in character (`1024x1280`, `8x10` grid of `128x128` frames, hand-authored 8-direction `walk` and `run` gaits without mirroring, `idle`, `alert`, `lookAround`, `capeFlourish`, `batarang`, `punch`, and `detectiveScan`).
- **Pikachu (`pikachu`)** built-in character (`512x384`, `8x6` grid of `64x64` frames, 1:1 Oneko slot parity on rows 0–3 plus `sitBlink`, `earTwitch`, `happyWave`, and `cheekSpark` on rows 4–5).
- **Guts — Black Swordsman (`guts`)** built-in character (`1024x768`, `8x6` grid of `128x128` frames, 8-direction walking with horizontal mirroring on `W`/`NW`/`SW`, ping-pong breathing `idle`, `alert`, `ready`, `stepStart`, `stepStop`, `battleStance`, heavy Dragonslayer `cleave`, `tired`, `vigilRest`, `sleeping`, `wallBrace`, and `edgeStare`).
- **Tanjiro Kamado (`tanjiro`)** built-in character (`1024x640`, `8x5` grid of `128x128` frames, 8-direction walk, idle, happy, blink, alert, tired, sleep, sit, wave, scratch, swordDraw, swordSlash, swordSheathe, and Water Breathing).
- Generic `animation` preview prop on `CursorCharacter` and Playground animation preview selector.
- **Gojo Satoru (`gojo`)** built-in character (`384x240`, `8x5` grid of `48x48` frames, 8-direction walk, idle, alert, tired, sleep, scratch, and Limitless `float`).
- Distance-synchronized walking gait (`stridePixels`), configurable `stopDistance`, and `alert` wake-up phase in the core engine.
- **Oneko (`oneko`)** as the first built-in character (`256x128`, `8x4` grid of `32x32` frames, 8-direction walk, idle, sleep, scratch, alert, tired).
- String character ID support in `<CursorCharacter character="oneko" />` resolved via `getCharacterById`.
- GIF87a/GIF89a dimension and bounds validation in `@cursor-critters/character-validator`.
- Initial monorepo foundation (`packages/react`, `apps/website`, `tools/character-validator`, `assets/characters`).
- Framework-independent Canvas 2D animation engine with delta-time playback, sprite caching, 8-direction detection, horizontal mirroring, and animation fallbacks.
- Strongly typed `CharacterConfig` schema with runtime validation (`validateCharacterConfig`).
- Modular movement behaviors (`follow`, `wander`, `static`) and `registerBehavior` extensibility.
- `CursorCharacter` React component with `prefers-reduced-motion` support and zero per-frame React rerenders.
- CC0 `sample-critter` template character and `character-validator` CLI.
- Vite + React showcase website with Home, Gallery, Playground, and Docs pages.
