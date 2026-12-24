# Batman

**Batman** from *DC Comics*, integrated into CursorCritters. See [ANIMATION_GUIDE.md](ANIMATION_GUIDE.md) for the complete animation specification.

## Sprite Specifications

- **Image dimensions:** `1024 × 1280` px (transparent RGBA PNG)
- **Grid dimensions:** `8 columns × 10 rows`
- **Cell dimensions:** `128 × 128` px
- **Total cells:** `80` (all populated, zero blank cells)
- **Mirroring:** None (`flipX: false` on every direction; all 8 directions are individually hand-authored)

## Animation & Frame Mapping

| Animation | Direction | Loop | FPS | Frames `(col, row)` |
| --- | --- | --- | --- | --- |
| `idle` | `default` | `true` | `2` | `(0,8), (1,8)` |
| `alert` | `default` | `false` | `5` | `(2,8)` |
| `lookAround` | `default` | `false` | `2.5` | `(3,8), (4,8)` |
| `capeFlourish` | `default` | `false` | `6` | `(5,8), (6,8), (7,8)` (280 ms final hold) |
| `batarang` | `default` | `false` | `7` | `(0,9), (1,9), (2,9)` (200 ms final hold) |
| `punch` | `default` | `false` | `8` | `(3,9), (4,9), (5,9)` (200 ms final hold) |
| `detectiveScan` | `default` | `true` | `4` | `(6,9), (7,9)` |

## Directional Walk (`fps: 8`, `loop: true`, `flipX: false`) & Run (`fps: 12`, `loop: true`, `flipX: false`)

| Direction | `walk` `(col, row)` | `run` `(col, row)` |
| --- | --- | --- |
| `S` | `(0,0)–(3,0)` | `(0,4)–(3,4)` |
| `N` | `(4,0)–(7,0)` | `(4,4)–(7,4)` |
| `E` | `(0,1)–(3,1)` | `(0,5)–(3,5)` |
| `W` | `(4,1)–(7,1)` | `(4,5)–(7,5)` |
| `SE` | `(0,2)–(3,2)` | `(0,6)–(3,6)` |
| `SW` | `(4,2)–(7,2)` | `(4,6)–(7,6)` |
| `NE` | `(0,3)–(3,3)` | `(0,7)–(3,7)` |
| `NW` | `(4,3)–(7,3)` | `(4,7)–(7,7)` |

## Recommended Settings

- `defaultScale`: `0.75` (`96 × 96` px; also supports `1.0×` = `128 px` and `1.5×` = `192 px`)
- `defaultSpeed`: `0.9`
- `stridePixels`: `14`
- `stopDistance`: `54`
- `alertDurationMs`: `380`
- `alertThresholdMs`: `450`
- `specialIdles`: `["detectiveScan"]`
- `idleActions`: `lookAround` (weight `2`), `capeFlourish` (weight `2`), `detectiveScan` (weight `1`, `durationMs: 3200`), interval `3600–6400 ms`

## Attribution & License Status

Character IP: Batman from *DC Comics* (© DC Comics / Warner Bros.). Artwork license and redistribution permission have not been independently established. Inclusion in the CursorCritters repository does not grant permission to redistribute the artwork.
