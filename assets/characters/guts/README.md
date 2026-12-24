# Guts — Black Swordsman

**Guts — Black Swordsman** from *Berserk*, integrated into CursorCritters.

## Sprite Specifications

- **Image dimensions:** `1024 × 768` px (transparent RGBA PNG)
- **Grid dimensions:** `8 columns × 6 rows`
- **Cell dimensions:** `128 × 128` px
- **Total cells:** `48`

## Animation & Frame Mapping

| Animation | Direction | Loop | FPS | Frames `(col, row)` |
| --- | --- | --- | --- | --- |
| `idle` | `default` | `true` | `3` | `(0,0), (1,0), (2,0), (3,0), (4,0), (5,0), (4,0), (3,0), (2,0), (1,0)` |
| `alert` | `default` | `false` | `4` | `(6,0)` |
| `ready` | `default` | `false` | `4` | `(7,0)` |
| `stepStart` | `default` | `false` | `6` | `(4,1), (5,1)` |
| `stepStop` | `default` | `false` | `6` | `(6,1), (7,1)` |
| `battleStance` | `default` | `true` | `4` | `(0,2), (1,2), (2,2), (1,2)` |
| `cleave` | `default` | `false` | `6` | `(2,2), (3,2), (3,2), (4,2), (5,2), (6,2), (6,2), (7,2)` |
| `tired` | `default` | `true` | `2` | `(0,3)` |
| `vigilRest` | `default` | `true` | `2` | `(1,3)` |
| `sleeping` | `default` | `true` | `2` | `(2,3), (3,3), (4,3)` |
| `wallBrace` | `default` | `true` | `3` | `(5,3), (6,3)` |
| `edgeStare` | `default` | `true` | `2` | `(7,3)` |

## Walking Direction & Mirroring Rules

| Direction | Source Frames `(col, row)` | `flipX` |
| --- | --- | --- |
| `N` | `(0,4), (1,4), (2,4), (3,4)` | `false` |
| `NE` | `(0,5), (1,5), (2,5), (3,5)` | `false` |
| `E` | `(0,1), (1,1), (2,1), (3,1)` | `false` |
| `SE` | `(4,5), (5,5), (6,5), (7,5)` | `false` |
| `S` | `(4,4), (5,4), (6,4), (7,4)` | `false` |
| `SW` | `(4,5), (5,5), (6,5), (7,5)` | `true` |
| `W` | `(0,1), (1,1), (2,1), (3,1)` | `true` |
| `NW` | `(0,5), (1,5), (2,5), (3,5)` | `true` |

## Recommended Settings

- `defaultScale`: `0.65`
- `defaultSpeed`: `0.9`
- `stridePixels`: `16`
- `stopDistance`: `56`
- `alertDurationMs`: `500`
- `alertThresholdMs`: `250`
- `specialIdles`: `["tired", "vigilRest", "sleeping"]`
- `idleActions`: `battleStance` (weight 3), `cleave` (weight 2), `wallBrace` (weight 1), `edgeStare` (weight 1), interval `7000–14000 ms`

## Attribution & License Status

Character IP: Guts from *Berserk*. Character rights belong to their respective rights holders (© Kentaro Miura / Hakusensha). Artwork license and redistribution permission have not been independently established. Inclusion in the CursorCritters repository does not grant permission to redistribute the artwork.
