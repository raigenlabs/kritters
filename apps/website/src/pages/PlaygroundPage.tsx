import { PixelSkyline } from "../components/PixelPrimitives";
import { PlaygroundPanel } from "../components/PlaygroundPanel";

interface PlaygroundPageProps {
  readonly selectedCharacterId: string;
  readonly onSelectCharacterId: (id: string) => void;
}

export function PlaygroundPage({
  selectedCharacterId,
  onSelectCharacterId,
}: PlaygroundPageProps) {
  return (
    <>
      <section className="bg-pink pink-section">
        <div className="container">
          <div className="split-header">
            <div>
              <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
                interactive lab
              </div>
              <h2 className="section-h2">playground</h2>
            </div>
            <p className="section-lead">
              Tune props in real time, preview one-shot signature actions, and copy the generated
              React snippet.
            </p>
          </div>

          <div style={{ marginTop: "40px" }}>
            <PlaygroundPanel
              selectedCharacterId={selectedCharacterId}
              onSelectCharacterId={onSelectCharacterId}
            />
          </div>
        </div>
      </section>
      <PixelSkyline fill="#E0579C" flip />
    </>
  );
}
