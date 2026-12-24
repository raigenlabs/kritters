# Batman Pixel-Art Sprite Sheet Animation Guide

- **Dimensions:** `1024 × 1280 px` (transparent RGBA PNG)
- **Grid:** `8 columns × 10 rows` (`80` total frames, zero blank cells)
- **Cell Size:** `128 × 128 px`
- **Anchor & Baseline:** Horizontal center `x = 64`, ground/boot-sole baseline `groundY = 114`
- **Recommended Scales:** `0.75×` (`96×96`), `1×` (`128×128`), `1.5×` (`192×192`)

## Rendering Rules
- Use nearest-neighbor / crisp pixel rendering (`imageSmoothingEnabled = false`).
- Do **not** mask or crop with `border-radius` — cape, ears, arms, Batarang, and visor scan effects extend across the `128 × 128` cell.
- Do **not** horizontally mirror (`flipX`) any direction — all 8 directions are individually hand-authored with asymmetric shading and bat emblem orientation.

## Grid Overview
- **Row 0:** `walk` S (`0–3`), N (`4–7`)
- **Row 1:** `walk` E (`0–3`), W (`4–7`)
- **Row 2:** `walk` SE (`0–3`), SW (`4–7`)
- **Row 3:** `walk` NE (`0–3`), NW (`4–7`)
- **Row 4:** `run` S (`0–3`), N (`4–7`)
- **Row 5:** `run` E (`0–3`), W (`4–7`)
- **Row 6:** `run` SE (`0–3`), SW (`4–7`)
- **Row 7:** `run` NE (`0–3`), NW (`4–7`)
- **Row 8:** `idle` (`0, 1`), `alert` (`2`), `lookAround` (`3, 4`), `capeFlourish` (`5, 6, 7`)
- **Row 9:** `batarang` (`0, 1, 2`), `punch` (`3, 4, 5`), `detectiveScan` (`6, 7`)

## Strict 4-Phase Bipedal Gait Order
Play `walk` and `run` frames sequentially `0 → 1 → 2 → 3 → 0` and preserve phase across direction changes within the same gait.
