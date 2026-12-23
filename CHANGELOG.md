# Changelog

All notable changes to **CursorCritters** will be documented in this file.

## [0.1.0] - 2026-12-23

### Added
- Initial monorepo foundation (`packages/react`, `apps/website`, `tools/character-validator`, `assets/characters`).
- Framework-independent Canvas 2D animation engine with delta-time playback, sprite caching, 8-direction detection, horizontal mirroring, and animation fallbacks.
- Strongly typed `CharacterConfig` schema with runtime validation (`validateCharacterConfig`).
- Modular movement behaviors (`follow`, `wander`, `static`) and `registerBehavior` extensibility.
- `CursorCharacter` React component with `prefers-reduced-motion` support and zero per-frame React rerenders.
- CC0 `sample-critter` template character and `character-validator` CLI.
- Vite + React showcase website with Home, Gallery, Playground, and Docs pages.
