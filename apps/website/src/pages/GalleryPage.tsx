import { useState } from "react";
import { listCharacters, type CharacterConfig } from "cursor-critters";
import { SpritePreview } from "../components/SpritePreview";

interface GalleryPageProps {
  readonly onSelectForPlayground: (characterId: string) => void;
}

export function GalleryPage({ onSelectForPlayground }: GalleryPageProps) {
  const characters = listCharacters();
  const [selected, setSelected] = useState<CharacterConfig | null>(null);

  return (
    <div className="container" style={{ paddingTop: "36px" }}>
      <h2 className="section-title">Character Gallery</h2>
      <p className="section-sub">
        Loaded directly from <code>characterRegistry</code>. Add new characters via{" "}
        <code>assets/characters/&lt;id&gt;/</code> without modifying the animation engine.
      </p>

      <div className="notice-banner">
        <strong>Built-in & Custom Packs:</strong> <code>oneko</code>, <code>pikachu</code>,{" "}
        <code>batman</code>, <code>luffy</code>, <code>gojo</code>, <code>tanjiro</code>, and{" "}
        <code>guts</code> are registered alongside the CC0 <code>sample-critter</code> template.
        Follow <code>docs/ADDING_CHARACTERS.md</code> to add more sprite sheets.
      </div>

      <div className="gallery-grid">
        {characters.map((char) => {
          const animations = Object.keys(char.animations);
          return (
            <article key={char.id} className="pixel-card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "14px",
                }}
              >
                <div
                  style={{
                    background: "#080a0f",
                    border: "2px solid var(--border)",
                    padding: "12px",
                  }}
                >
                  <SpritePreview
                    character={char}
                    scale={char.frameWidth >= 96 ? 1 : char.frameWidth >= 48 ? 2 : 4}
                  />
                </div>
                <span className="tag">{char.frameWidth}x{char.frameHeight}px</span>
              </div>

              <h3 style={{ margin: "0 0 6px", fontFamily: "var(--font-pixel)", fontSize: "1.05rem" }}>
                {char.name}
              </h3>
              <p style={{ margin: "0 0 12px", color: "var(--text-muted)", fontSize: "0.92rem" }}>
                {char.description}
              </p>

              <div className="tag-row">
                {animations.map((anim) => (
                  <span key={anim} className="tag">
                    {anim}
                  </span>
                ))}
                {char.license && <span className="tag accent">{char.license}</span>}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
                <button
                  type="button"
                  className="pixel-btn primary"
                  onClick={() => onSelectForPlayground(char.id)}
                >
                  Try in Playground
                </button>
                <button type="button" className="pixel-btn" onClick={() => setSelected(char)}>
                  Details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <section className="pixel-card" style={{ marginTop: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontFamily: "var(--font-pixel)" }}>
              {selected.name} — Configuration
            </h3>
            <button type="button" className="pixel-btn" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <p style={{ color: "var(--text-muted)" }}>
            ID: <code>{selected.id}</code> | Layout: <code>{selected.layout.type}</code> | Default
            animation: <code>{selected.defaultAnimation}</code> | Author:{" "}
            <code>{selected.author ?? "Unknown"}</code>
          </p>
          <pre className="code-block">
            {JSON.stringify(
              {
                ...selected,
                spriteUrl: selected.spriteUrl.startsWith("data:")
                  ? "<embedded-data-uri>"
                  : selected.spriteUrl,
              },
              null,
              2,
            )}
          </pre>
        </section>
      )}
    </div>
  );
}
