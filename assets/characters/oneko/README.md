# Oneko

A classic pixel-art cat that chases your cursor and rests when you stop moving.

## Files

- `sprite.gif` — `256x128` transparent GIF89a sprite sheet (`8x4` grid of `32x32` frames), preserved unmodified from `adryd325/oneko.js`.
- `character.json` — Declarative CursorCritters configuration mapping all 8 walking directions and idle/sleep/scratch animations.

## Sprite Layout (`8x4` grid, `32x32` frames)

| Animation | Direction | Frames `(col, row)` |
| --- | --- | --- |
| `idle` | `default` | `(3, 3)` |
| `alert` | `default` | `(7, 3)` |
| `tired` | `default` | `(3, 2)` |
| `sleep` | `default` | `(2, 0)`, `(2, 1)` |
| `scratch` | `default` | `(5, 0)`, `(6, 0)`, `(7, 0)` |
| `scratchWallN` | `default` | `(0, 0)`, `(0, 1)` |
| `scratchWallS` | `default` | `(7, 1)`, `(6, 2)` |
| `scratchWallE` | `default` | `(2, 2)`, `(2, 3)` |
| `scratchWallW` | `default` | `(4, 0)`, `(4, 1)` |
| `walk` | `N` | `(1, 2)`, `(1, 3)` |
| `walk` | `NE` | `(0, 2)`, `(0, 3)` |
| `walk` | `E` | `(3, 0)`, `(3, 1)` |
| `walk` | `SE` | `(5, 1)`, `(5, 2)` |
| `walk` | `S` | `(6, 3)`, `(7, 2)` |
| `walk` | `SW` | `(5, 3)`, `(6, 1)` |
| `walk` | `W` | `(4, 2)`, `(4, 3)` |
| `walk` | `NW` | `(1, 0)`, `(1, 1)` |

## Attribution & License

- **Original Neko Artwork:** Derived from *NekoDA* (1989) by Kenji Gotoh, *xneko* (1990) by Masayuki Koba, and *oneko* by Tatsuya Kato. The classic Neko bitmaps are historically distributed as **Public Domain** across Unix/Linux distributions (e.g., Debian, Fedora).
- **Web Sprite Sheet & Frame Mapping Reference:** [`adryd325/oneko.js`](https://github.com/adryd325/oneko.js) (MIT License, Copyright © 2022 adryd).
