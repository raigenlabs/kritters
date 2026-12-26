# CursorCritters

> **One universal animation engine. Many independent characters. One consistent configuration system.**

CursorCritters is an open-source React + TypeScript library for adding animated pixel-art companions (cats, ghosts, frogs, robots, monsters, and custom sprites) to any website.

## Features

- **Universal Canvas 2D Engine:** Framework-independent animation loop with `requestAnimationFrame`, delta-time playback, and `imageSmoothingEnabled = false` for crisp pixel art.
- **Declarative Character Configs:** Describe any sprite sheet layout (uniform grid or custom pixel rects) in JSON/TypeScript without touching engine code.
- **8-Direction & Fallback Support:** Automatic `N, NE, E, SE, S, SW, W, NW` direction detection, horizontal mirroring, and animation fallbacks (`run` → `walk` → `idle`).
- **Modular Behaviors:** Built-in `follow`, `wander`, and `static` behaviors, extensible via `registerBehavior`.
- **Non-Blocking & Accessible:** Uses `pointer-events: none`, respects `prefers-reduced-motion`, supports multiple concurrent instances, and cleans up all resources on unmount.

## Monorepo Structure

```text
cursor-critters/
├── apps/website/              # Vite + React showcase, gallery, playground & docs
├── packages/react/            # Publishable `cursor-critters` npm package
├── assets/characters/         # Standalone character sprite sheets & character.json
├── tools/character-validator/ # CLI validator for character assets & bounds
├── docs/                      # Architecture, onboarding & publishing guides
├── CHARACTER_CREATION_PROMPT.md
├── CONTRIBUTING.md
├── CHANGELOG.md
└── LICENSE
```

## Quick Start

```bash
pnpm install
pnpm dev
```

### Common Workspace Commands

| Command | Description |
| --- | --- |
| `pnpm install` | Install all workspace dependencies |
| `pnpm dev` | Start the website (`apps/website`) in dev mode |
| `pnpm build` | Build `cursor-critters`, `character-validator`, and `website` |
| `pnpm test` | Run Vitest unit tests across packages |
| `pnpm lint` | Run ESLint across the monorepo |
| `pnpm validate:characters` | Validate all `assets/characters/*` packs |
| `pnpm --filter website dev` | Run only the website dev server |
| `pnpm --filter cursor-critters build` | Build only the React library (`packages/react`) |

> Note: `pnpm --filter ./packages/react build` also targets the React package by directory path.

## React Usage

```tsx
import { CursorCharacter } from "cursor-critters";

export function App() {
  return (
    <CursorCharacter
      character="oneko"
      behavior="follow"
      speed={1.3}
      scale={1.5}
    />
  );
}
```

You can also pass a `CharacterConfig` object directly (e.g. `import { CursorCharacter, oneko } from "cursor-critters"`).

## Built-in Characters

| ID | Name | Frame Size | License & Attribution |
| --- | --- | --- | --- |
| `oneko` | Oneko | `32x32` (`8x4` grid) | Public Domain (original Neko bitmaps by Kenji Gotoh, Masayuki Koba, Tatsuya Kato); MIT web port reference by `adryd325/oneko.js` |
| `inu` | Inu | `32x32` (`8x4` grid) | Unspecified / Community Oneko Variant — redistribution permission unverified; see [assets/characters/inu/README.md](assets/characters/inu/README.md) |
| `calico` | Calico | `32x32` (`8x4` grid) | Unspecified / Community Oneko Variant — redistribution permission unverified; see [assets/characters/calico/README.md](assets/characters/calico/README.md) |
| `tora` | Tora | `32x32` (`8x4` grid) | Unspecified / Community Oneko Variant — redistribution permission unverified; see [assets/characters/tora/README.md](assets/characters/tora/README.md) |
| `pikachu` | Pikachu | `64x64` (`8x6` grid) | Proprietary / Fan-Art (*Pokémon* © Nintendo / Creatures Inc. / GAME FREAK inc.) — artwork license and redistribution permission have not been independently established; see [assets/characters/pikachu/README.md](assets/characters/pikachu/README.md) |
| `batman` | Batman | `128x128` (`8x10` grid) | Proprietary / Fan-Art (*DC Comics* © DC Comics / Warner Bros.) — artwork license and redistribution permission have not been independently established; see [assets/characters/batman/README.md](assets/characters/batman/README.md) |
| `luffy` | Monkey D. Luffy | `128x128` (`8x11` grid) | Proprietary / Fan-Art (*One Piece* © Eiichiro Oda / Shueisha) — artwork license and redistribution permission have not been independently established; see [assets/characters/luffy/README.md](assets/characters/luffy/README.md) |
| `gojo` | Gojo Satoru | `48x48` (`8x5` grid) | Proprietary / Fan-Art (*Jujutsu Kaisen* © Gege Akutami / Shueisha) — redistribution license unspecified; see [assets/characters/gojo/README.md](assets/characters/gojo/README.md) |
| `tanjiro` | Tanjiro Kamado | `128x128` (`8x5` grid) | Proprietary / Fan-Art (*Demon Slayer: Kimetsu no Yaiba* © Koyoharu Gotouge / Shueisha) — redistribution license unspecified; see [assets/characters/tanjiro/README.md](assets/characters/tanjiro/README.md) |
| `guts` | Guts — Black Swordsman | `128x128` (`8x6` grid) | Proprietary / Fan-Art (*Berserk* © Kentaro Miura / Hakusensha) — artwork license and redistribution permission have not been independently established; see [assets/characters/guts/README.md](assets/characters/guts/README.md) |
| `sample-critter` | Sample Critter (Template) | `16x16` (`4x3` grid) | `CC0-1.0` (CursorCritters) |

## Adding Characters

See [docs/ADDING_CHARACTERS.md](docs/ADDING_CHARACTERS.md) and [CHARACTER_CREATION_PROMPT.md](CHARACTER_CREATION_PROMPT.md) for the repeatable workflow to onboard new sprite sheets without modifying the core engine.

## License

MIT — see [LICENSE](LICENSE).
