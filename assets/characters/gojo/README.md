# Gojo Satoru

**Gojo Satoru** from *Jujutsu Kaisen*, configured for CursorCritters.

## Files

- `sprite.png` — `384x240` transparent RGBA PNG (`8x5` grid of `48x48` frames, 40 total frames).
- `character.json` — Declarative CursorCritters configuration mapping 8-direction walking, idle, alert, tired, sleep, scratch, and Limitless `float` animations.

## Sprite Layout (`8x5` grid, `48x48` frames)

| Animation | Direction | Frames `(col, row)` |
| --- | --- | --- |
| `idle` | `default` | `(0, 0)`, `(1, 0)` |
| `alert` | `default` | `(2, 0)` |
| `scratch` | `default` | `(3, 0)`, `(4, 0)`, `(5, 0)` |
| `float` | `default` | `(6, 0)`, `(7, 0)`, `(0, 1)`, `(6, 4)` |
| `tired` | `default` | `(1, 1)` |
| `sleep` | `default` | `(2, 1)`, `(3, 1)`, `(4, 4)` |
| `walk` | `N` | `(6, 1)`, `(7, 1)` |
| `walk` | `NE` | `(4, 1)`, `(5, 1)` |
| `walk` | `E` | `(0, 2)`, `(1, 2)` |
| `walk` | `SE` | `(6, 2)`, `(7, 2)` |
| `walk` | `S` | `(4, 2)`, `(5, 2)` |
| `walk` | `SW` | `(2, 2)`, `(3, 2)` |
| `walk` | `W` | `(0, 3)`, `(1, 3)` |
| `walk` | `NW` | `(2, 3)`, `(3, 3)` |

## Attribution & Licensing Notice

- **Character IP:** Gojo Satoru is a copyrighted character from *Jujutsu Kaisen* (© Gege Akutami / Shueisha).
- **Artwork License Status:** **Unspecified / Fan-art.** No open-source redistribution license (such as CC0, MIT, or CC-BY) was provided with the sprite sheet. Do **not** assume this artwork is cleared for commercial or public npm redistribution without explicit permission from the artist and rights holder.
