# Contributing to CursorCritters

Thank you for helping grow **CursorCritters**! We welcome contributions from both **pixel-art artists** and **TypeScript/React developers**.

## 1. Contributing a New Character (Artists & Creators)

You do **not** need to modify the animation engine to add a character.

1. Read [docs/ADDING_CHARACTERS.md](docs/ADDING_CHARACTERS.md).
2. Create a folder under `assets/characters/<kebab-case-id>/` with:
   - `sprite.png` (transparent background, crisp pixel art)
   - `character.json`
   - `README.md` (with license & attribution)
3. Run `pnpm validate:characters` to verify schema and sprite bounds.
4. Register the character in `packages/react/src/characters/registry.ts` if it is part of the built-in pack.

### Asset Licensing Requirements

Every character submitted to this repository **must** include an explicit, compatible open-source or permissive license in both `character.json` (`"license": "..."`) and its `README.md`:

- **Accepted:** `CC0-1.0`, `MIT`, `CC-BY-4.0` (with attribution).
- **Not accepted:** Proprietary game rips, uncredited third-party artwork, or assets with non-commercial/no-derivatives restrictions that conflict with MIT distribution.

## 2. Contributing Engine or Website Improvements (Developers)

1. Fork the repository and create a feature branch.
2. Install dependencies: `pnpm install`
3. Run checks before opening a PR:
   ```bash
   pnpm lint
   pnpm test
   pnpm build
   pnpm validate:characters
   ```
4. Keep the animation engine **character-agnostic**—never hardcode character IDs or sprite offsets inside `packages/react/src/engine/`.
5. Add unit tests in `packages/react/src/engine/__tests__/` for any new engine behavior.
