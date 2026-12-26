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

## Artwork Attribution & Licensing

- **Oneko (`oneko`):** Classic Neko bitmaps are historically Public Domain (Kenji Gotoh, Masayuki Koba, Tatsuya Kato); sprite sheet and frame mapping referenced from [`adryd325/oneko.js`](https://github.com/adryd325/oneko.js) (MIT).
- **Oneko Variants (`inu`, `calico`, `tora`):** User-supplied community Oneko-style variants; redistribution permission has not been independently established.
- **Pikachu (`pikachu`):** Copyrighted character from *Pokémon* (© Nintendo / Creatures Inc. / GAME FREAK inc.). Artwork license and redistribution permission have not been independently established.
- **Batman (`batman`):** Copyrighted character from *DC Comics* (© DC Comics / Warner Bros.). Artwork license and redistribution permission have not been independently established.
- **Monkey D. Luffy (`luffy`):** Copyrighted character from *One Piece* (© Eiichiro Oda / Shueisha). Artwork license and redistribution permission have not been independently established.
- **Gojo Satoru (`gojo`):** Copyrighted character from *Jujutsu Kaisen* (© Gege Akutami / Shueisha). The user-supplied sprite sheet has an unspecified redistribution license and is not cleared for unrestricted commercial npm redistribution without rights-holder permission.
- **Tanjiro Kamado (`tanjiro`):** Copyrighted character from *Demon Slayer: Kimetsu no Yaiba* (© Koyoharu Gotouge / Shueisha). The user-supplied sprite sheet has an unspecified redistribution license and is not cleared for unrestricted commercial npm redistribution without rights-holder permission.
- **Guts — Black Swordsman (`guts`):** Copyrighted character from *Berserk* (© Kentaro Miura / Hakusensha). Artwork license and redistribution permission have not been independently established.

## License

MIT
