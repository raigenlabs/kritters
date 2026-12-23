# cursor-critters

Animated pixel-art characters for React websites.

## Installation

```bash
npm install cursor-critters
```

## Usage

```tsx
import { CursorCharacter, sampleCritter } from "cursor-critters";

function App() {
  return (
    <>
      <h1>My website</h1>
      <CursorCharacter
        character={sampleCritter}
        behavior="follow"
        speed={1.5}
        scale={3}
      />
    </>
  );
}
```

## License

MIT
