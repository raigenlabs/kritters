# Tanjiro Kamado

**Tanjiro Kamado** from *Demon Slayer: Kimetsu no Yaiba*, configured for CursorCritters.

## Files

- `sprite.png` — `1024x640` transparent RGBA PNG (`8x5` grid of `128x128` frames, 40 total cells).
- `character.json` — Declarative CursorCritters configuration mapping all 40 cells across idle, combat, emote, resting, and 8-direction walk states.

## Sprite Layout (`8x5` grid, `128x128` frames)

| State | Direction | Frames `(col, row)` |
| --- | --- | --- |
| `idle` | `default` | `(2, 0)`, `(1, 0)` |
| `happy` | `default` | `(0, 0)` |
| `blink` | `default` | `(1, 0)` |
| `alert` | `default` | `(3, 0)` |
| `tired` | `default` | `(4, 0)` |
| `sleep` | `default` | `(5, 0)`, `(6, 0)`, `(7, 0)` |
| `swordDraw` | `default` | `(0, 1)`, `(1, 1)`, `(2, 1)`, `(2, 1)`, `(3, 1)`, `(4, 1)` (one-shot) |
| `swordSlash` | `default` | `(0, 1)`, `(1, 1)`, `(2, 1)`, `(2, 1)` (one-shot) |
| `swordSheathe` | `default` | `(3, 1)`, `(3, 1)`, `(4, 1)` (one-shot) |
| `wave` | `default` | `(5, 1)`, `(6, 1)`, `(5, 1)`, `(6, 1)` (one-shot) |
| `sit` | `default` | `(7, 1)`, `(7, 2)` |
| `waterBreathing` | `default` | `(0, 2)`, `(1, 2)`, `(2, 2)`, `(2, 2)`, `(3, 2)`, `(3, 2)`, `(4, 2)` (one-shot) |
| `scratch` | `default` | `(5, 2)`, `(6, 2)` |
| `walk` | `N` | `(0, 3)`, `(1, 3)` |
| `walk` | `NE` | `(2, 3)`, `(3, 3)` |
| `walk` | `E` | `(4, 3)`, `(5, 3)` |
| `walk` | `SE` | `(6, 3)`, `(7, 3)` |
| `walk` | `S` | `(0, 4)`, `(1, 4)` |
| `walk` | `SW` | `(2, 4)`, `(3, 4)` |
| `walk` | `W` | `(4, 4)`, `(5, 4)` |
| `walk` | `NW` | `(6, 4)`, `(7, 4)` |

## Attribution & Licensing Notice

- **Character IP:** Tanjiro Kamado is a copyrighted character from *Demon Slayer: Kimetsu no Yaiba* (© Koyoharu Gotouge / Shueisha).
- **Artwork License Status:** **Unspecified / Fan-art.** No open-source redistribution license (such as CC0, MIT, or CC-BY) was provided with the sprite sheet. Do **not** assume this artwork is cleared for commercial or public npm redistribution without explicit permission from the artist and rights holder.
