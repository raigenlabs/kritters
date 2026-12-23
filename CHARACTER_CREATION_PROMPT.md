# Reusable AI Character Creation Prompt

Copy and paste the prompt below to an AI coding agent whenever you want to add a new character to **CursorCritters**:

---

```text
You are adding a new character to the CursorCritters monorepo.

Follow `docs/ADDING_CHARACTERS.md` strictly. Do NOT modify the core animation engine (`packages/react/src/engine/`) unless a genuine bug blocks this character.

Inputs I am providing:
- Character ID (kebab-case): <e.g., orange-cat>
- Display name: <e.g., Orange Cat>
- Sprite sheet file path: <path/to/sprite.png>
- License & author: <e.g., CC0-1.0 by ArtistName>

Steps to complete:
1. Inspect the sprite sheet's exact pixel dimensions and frame grid/rects.
2. Identify which frames belong to each animation (`idle`, `walk`, `run`, `sleep`, `scratch`, `jump`, etc.) and direction (`N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW`, or `default`). If anything is ambiguous, ask me to confirm before finalizing.
3. Place `sprite.png`, `character.json`, and `README.md` inside `assets/characters/<id>/`.
4. Add the TypeScript `CharacterConfig` export in `packages/react/src/characters/` and register it in `packages/react/src/characters/registry.ts` and `packages/react/src/index.ts`.
5. Run `pnpm validate:characters`, `pnpm test`, `pnpm lint`, and `pnpm build` to verify everything passes.
6. Confirm the character appears in the website Gallery and Playground.
```
