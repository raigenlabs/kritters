# Sample Critter (Character Template)

This folder is the reference template for adding new characters to **CursorCritters**.

## Files

- `sprite.png` — `64x48` transparent RGBA PNG containing a `4x3` grid of `16x16` frames.
- `character.json` — Strongly typed configuration describing frame size, grid layout, and animations.

## Sprite Layout

| Row | Col 0 | Col 1 | Col 2 | Col 3 |
| --- | ----- | ----- | ----- | ----- |
| 0 | `idle` 0 | `idle` 1 | `sleep` 0 | `sleep` 1 |
| 1 | `walk` S 0 | `walk` S 1 | `walk` N 0 | `walk` N 1 |
| 2 | `walk` E 0 | `walk` E 1 | `walk` W 0 | `walk` W 1 |

## License

`CC0-1.0` (Public Domain) — original placeholder asset created for CursorCritters.
