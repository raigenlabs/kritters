# Pikachu

**Pikachu** from *Pokémon*, integrated into CursorCritters following the exact Oneko architecture with custom idle extensions.

## Sprite Specifications

- **Image dimensions:** `512 × 384` px (transparent RGBA PNG, `pikachu-oneko-64.png`)
- **Grid dimensions:** `8 columns × 6 rows`
- **Cell dimensions:** `64 × 64` px
- **Total cells:** `48`
  - **Rows 0–3 (`512 × 256`):** 1:1 slot parity with `adryd325/oneko.js`
  - **Rows 4–5 (`512 × 128`):** Custom Pikachu idle animations

## Animation & Frame Mapping

| Animation | Direction | Loop | FPS | Frames `(col, row)` |
| --- | --- | --- | --- | --- |
| `idle` | `default` | `true` | `2` | `(3, 3)` |
| `alert` | `default` | `false` | `4` | `(7, 3)` |
| `tired` | `default` | `true` | `2` | `(3, 2)` |
| `sleep` | `default` | `true` | `2.5` | `(2, 0)`, `(2, 1)` |
| `scratch` | `default` | `true` | `6` | `(5, 0)`, `(6, 0)`, `(7, 0)` |
| `scratchWallN` | `default` | `true` | `6` | `(0, 0)`, `(0, 1)` |
| `scratchWallS` | `default` | `true` | `6` | `(7, 1)`, `(6, 2)` |
| `scratchWallE` | `default` | `true` | `6` | `(2, 2)`, `(2, 3)` |
| `scratchWallW` | `default` | `true` | `6` | `(4, 0)`, `(4, 1)` |
| `sitBlink` | `default` | `false` | `5` | `(0, 4)`, `(1, 4)`, `(2, 4)`, `(3, 4)` |
| `earTwitch` | `default` | `false` | `5` | `(4, 4)`, `(5, 4)`, `(6, 4)`, `(7, 4)` |
| `happyWave` | `default` | `false` | `5` | `(0, 5)`, `(1, 5)`, `(2, 5)`, `(3, 5)` |
| `cheekSpark` | `default` | `false` | `5` | `(4, 5)`, `(5, 5)`, `(6, 5)`, `(7, 5)` |

## Walking Direction Mapping (`walk`, `fps: 10`, `loop: true`)

| Direction | Frames `(col, row)` |
| --- | --- |
| `N` | `(1, 2)`, `(1, 3)` |
| `NE` | `(0, 2)`, `(0, 3)` |
| `E` | `(3, 0)`, `(3, 1)` |
| `SE` | `(5, 1)`, `(5, 2)` |
| `S` | `(6, 3)`, `(7, 2)` |
| `SW` | `(5, 3)`, `(6, 1)` |
| `W` | `(4, 2)`, `(4, 3)` |
| `NW` | `(1, 0)`, `(1, 1)` |

## Character Settings

- `defaultScale`: `1` (`64 × 64` px)
- `defaultSpeed`: `1` (`100 CSS px/s`)
- `stridePixels`: `10`
- `stopDistance`: `48`
- `alertDurationMs`: `500`
- `alertThresholdMs`: `200`
- `specialIdles`: `["scratch", "tired", "sleep"]`
- `idleActions`: `sitBlink` (weight 2), `earTwitch` (weight 2), `happyWave` (weight 1), `cheekSpark` (weight 1), `scratch` (weight 1, `durationMs: 1000`), interval `3500–7500 ms`

## Attribution & License Status

Character IP: Pikachu from *Pokémon* (© Nintendo / Creatures Inc. / GAME FREAK inc.). Artwork license and redistribution permission have not been independently established. Inclusion in the CursorCritters repository does not grant permission to redistribute the artwork.
