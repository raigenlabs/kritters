import { useState } from "react";
import { listCharacters, type CharacterConfig } from "cursor-critters";
import { OsWindow, PixelMeter } from "./PixelPrimitives";
import { SpritePreview } from "./SpritePreview";

interface CharacterRosterSectionProps {
  readonly onSelectForPlayground: (characterId: string) => void;
}

export function CharacterRosterSection({
  onSelectForPlayground,
}: CharacterRosterSectionProps) {
  const characters = listCharacters();
  const [inspecting, setInspecting] = useState<CharacterConfig | null>(null);

  return (
    <section id="characters" className="bg-light roster-section">
      <div className="container">
        <div className="centered-header">
          <div className="eyebrow">choose your player</div>
          <h2 className="section-h2">critters</h2>
          <p className="section-lead">
            Loaded directly from <code>characterRegistry</code>. Drop in any sprite sheet and{" "}
            <code>character.json</code> — zero engine changes required.
          </p>
        </div>

        <div className="player-grid">
          {characters.map((char, idx) => {
            const animNames = Object.keys(char.animations);
            const speedScore = Math.min(
              10,
              Math.max(4, Math.round((char.settings?.defaultSpeed ?? 1) * 7)),
            );
            const animScore = Math.min(10, Math.max(3, animNames.length));
            const previewScale = char.frameWidth >= 96 ? 1 : char.frameWidth >= 48 ? 2 : 3.5;

            return (
              <article key={char.id} className="player-card">
                <div className="player-header">
                  <span>player {idx + 1}</span>
                  <span className="player-status">ready</span>
                </div>

                <div className="player-slot">
                  <SpritePreview character={char} scale={previewScale} />
                </div>

                <div className="player-info">
                  <h3 className="player-name">{char.name}</h3>
                  <p className="player-role">
                    {char.id} · {char.frameWidth}×{char.frameHeight}px ·{" "}
                    {char.layout.columns ?? "?"}×{char.layout.rows ?? "?"} grid
                  </p>

                  <PixelMeter
                    label="speed"
                    value={speedScore}
                    color={idx % 2 === 0 ? "pink" : "green"}
                  />
                  <PixelMeter
                    label="moves"
                    value={animScore}
                    color={idx % 2 === 0 ? "pink" : "green"}
                  />

                  <hr className="player-divider" />

                  <p className="player-special">
                    <strong>special move:</strong>{" "}
                    {animNames.slice(0, 5).join(", ")}
                    {animNames.length > 5 ? ` +${animNames.length - 5} more` : ""}
                  </p>

                  <div className="player-actions">
                    <button
                      type="button"
                      className="px-btn px-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onSelectForPlayground(char.id)}
                    >
                      play
                    </button>
                    <button
                      type="button"
                      className="px-btn px-btn-sm px-btn-white"
                      onClick={() => setInspecting(char)}
                    >
                      json
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {inspecting && (
          <div style={{ marginTop: "40px" }}>
            <OsWindow title={`${inspecting.id}/character.json`} variant="pink">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginBottom: "16px",
                }}
              >
                <div>
                  <strong className="px-font" style={{ fontSize: "24px" }}>
                    {inspecting.name}
                  </strong>
                  <p style={{ margin: "4px 0 0", fontSize: "14px", color: "var(--color-muted)" }}>
                    {inspecting.description}
                  </p>
                  {inspecting.license && (
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--color-muted)" }}>
                      License: {inspecting.license}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="px-btn px-btn-sm px-btn-white"
                  onClick={() => setInspecting(null)}
                >
                  close
                </button>
              </div>
              <pre className="code-block">
                {JSON.stringify(
                  {
                    ...inspecting,
                    spriteUrl: inspecting.spriteUrl.startsWith("data:")
                      ? "<embedded-data-uri>"
                      : inspecting.spriteUrl,
                  },
                  null,
                  2,
                )}
              </pre>
            </OsWindow>
          </div>
        )}
      </div>
    </section>
  );
}
