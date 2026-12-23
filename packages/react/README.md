# cursor-critters

Animated pixel-art characters for React websites.

## Installation

```bash
npm install cursor-critters
```

## Usage

```tsx
import { CursorCharacter } from "cursor-critters";

function App() {
  return (
    <>
      <h1>My website</h1>
      <CursorCharacter
        character="oneko"
        behavior="follow"
        speed={1.3}
        scale={1.5}
      />
    </>
  );
}
```

You can also pass an imported `CharacterConfig` object (`import { CursorCharacter, oneko } from "cursor-critters"`).

## Artwork Attribution

- **Oneko:** Classic Neko bitmaps are historically Public Domain (Kenji Gotoh, Masayuki Koba, Tatsuya Kato); sprite sheet and frame mapping referenced from [`adryd325/oneko.js`](https://github.com/adryd325/oneko.js) (MIT).

## License

MIT
