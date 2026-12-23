# Adding Characters to CursorCritters

CursorCritters is designed around a single rule:

> **One universal animation engine. Many independent characters. One consistent configuration system.**

You never need to edit `packages/react/src/engine/` to add an ordinary character.

## Step-by-Step Workflow

### 1. Prepare the Sprite Sheet
- Export a transparent PNG (`sprite.png`) or GIF (`sprite.gif`).
- Keep pixel art unblurred (no anti-aliasing).
- Verify its license (`CC0-1.0`, `MIT`, `CC-BY-4.0` with attribution, or documented Public Domain provenance).

### 2. Inspect Dimensions & Frame Layout
Determine:
- Total image width and height in pixels.
- `frameWidth` and `frameHeight` (e.g., `16x16` or `32x32`).
- Whether the sheet is a uniform **grid** (`col`, `row`, optional `marginX`/`marginY`/`spacingX`/`spacingY`) or **custom** pixel rectangles (`x`, `y`, `width`, `height`).

### 3. Map Animations & Directions
Standard animation keys:
- `idle` (recommended)
- `walk` (recommended)
- `run` (optional — falls back to `walk` if omitted)
- `sleep`, `scratch`, `jump`, or any custom state name

Supported direction keys:
- `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW`, or `default` (directionless).
- If you only draw `E` and omit `W`, the engine automatically mirrors `E` horizontally for `W`!

### 4. Create the Character Directory
Create `assets/characters/<id>/`:
- `assets/characters/<id>/sprite.png`
- `assets/characters/<id>/character.json`
- `assets/characters/<id>/README.md` (documenting layout, author, and license)

Use `assets/characters/_template/character.json` as your starting point.

### 5. Register the Character
1. Create `packages/react/src/characters/<camelCaseId>.ts` exporting the `CharacterConfig`.
2. Register it in `packages/react/src/characters/registry.ts` (`registry.set(...)`).
3. Re-export it from `packages/react/src/index.ts`.

Once registered, the website **Gallery** and **Playground** automatically list it.

### 6. Validate & Test
Run:
```bash
pnpm validate:characters
pnpm test
pnpm lint
pnpm build
```
