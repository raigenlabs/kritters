# Monkey D. Luffy

**Monkey D. Luffy** from *One Piece*, integrated into CursorCritters.

## Sprite Specifications

- **Image dimensions:** `1024 × 1408` px (transparent RGBA PNG, `colorType: 6`)
- **Grid dimensions:** `8 columns × 11 rows`
- **Cell dimensions:** `128 × 128` px
- **Total cells:** `88` (all populated, zero empty cells)
- **Mirroring:** None (`flipX: false` on all 8 directions; all walk and run directions are individually hand-authored)

## Animation & Frame Mapping

| Animation | Direction | Loop | FPS | Frames `(col, row)` |
| --- | --- | --- | --- | --- |
| `idle` | `default` | `true` | `2` | `(0,8), (1,8)` |
| `alert` | `default` | `false` | `5` | `(2,8)` |
| `curious` | `default` | `true` | `2` | `(3,8), (4,8)` |
| `laugh` | `default` | `false` | `4` | `(5,8), (1,8), (5,8)` |
| `hatAdjust` | `default` | `false` | `4` | `(6,8), (7,8)` (`320 ms` final hold) |
| `jump` | `default` | `false` | `7` | `(0,9), (1,9), (2,9)` |
| `gumGumPistol` | `default` | `false` | `8` | `(3,9), (4,9), (5,9)` (`220 ms` final hold) |
| `gumGumBazooka` | `default` | `false` | `8` | `(6,9), (7,9), (0,10)` (`240 ms` final hold) |
| `gumGumGatling` | `default` | `true` | `12` | `(1,10), (2,10), (3,10)` |
| `gumGumWhip` | `default` | `false` | `7` | `(4,10), (5,10)` (`220 ms` final hold) |
| `excited` | `default` | `true` | `3` | `(6,10)` |
| `sleep` | `default` | `true` | `2` | `(7,10)` |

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

## Character Settings

- `defaultScale`: `0.75` (`96 × 96` px)
- `defaultSpeed`: `1` (`100 CSS px/s`)
- `stridePixels`: `14`
- `stopDistance`: `54`
- `alertDurationMs`: `400`, `alertThresholdMs`: `300`
- `specialIdles`: `["curious", "sleep"]`
- `idleActions`: `laugh` (weight `3`), `hatAdjust` (weight `3`), `jump` (weight `2`), `excited` (weight `1`, `durationMs: 2000`), interval `4500–9000 ms`, `cancelOnMove: true`

## Attribution & License Status

Character IP: Monkey D. Luffy from *One Piece* (© Eiichiro Oda / Shueisha). Artwork license and redistribution permission have not been independently established. Inclusion in the CursorCritters repository does not grant permission to redistribute the artwork.
