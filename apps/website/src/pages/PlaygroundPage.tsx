import { useMemo, useRef, useState } from "react";
import {
  CursorCharacter,
  getCharacterById,
  listCharacters,
  sampleCritter,
  type BuiltinBehaviorName,
} from "cursor-critters";

interface PlaygroundPageProps {
  readonly selectedCharacterId: string;
  readonly onSelectCharacterId: (id: string) => void;
}

export function PlaygroundPage({
  selectedCharacterId,
  onSelectCharacterId,
}: PlaygroundPageProps) {
  const characters = listCharacters();
  const activeCharacter = getCharacterById(selectedCharacterId) ?? sampleCritter;
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const [behavior, setBehavior] = useState<BuiltinBehaviorName>("follow");
  const [previewAnimation, setPreviewAnimation] = useState<string>("");
  const [previewKey, setPreviewKey] = useState<number>(0);
  const [scale, setScale] = useState<number>(activeCharacter.settings?.defaultScale ?? 1.5);
  const [speed, setSpeed] = useState<number>(activeCharacter.settings?.defaultSpeed ?? 1);
  const [idleTimeout, setIdleTimeout] = useState<number>(3500);
  const [enabled, setEnabled] = useState<boolean>(true);
  const [clicks, setClicks] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const availableAnimations = useMemo(
    () => Object.keys(activeCharacter.animations),
    [activeCharacter],
  );

  const codeSnippet = useMemo(() => {
    const animLine = previewAnimation ? `\n      animation="${previewAnimation}"` : "";
    return `import { CursorCharacter } from "cursor-critters";

export function App() {
  return (
    <CursorCharacter
      character="${activeCharacter.id}"
      behavior="${behavior}"${animLine}
      speed={${speed}}
      scale={${scale}}
      idleTimeout={${idleTimeout}}
      enabled={${enabled}}
    />
  );
}`;
  }, [activeCharacter.id, behavior, previewAnimation, speed, scale, idleTimeout, enabled]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted environments
    }
  };

  return (
    <div className="container" style={{ paddingTop: "36px" }}>
      <h2 className="section-title">Interactive Playground</h2>
      <p className="section-sub">
        Tune props in real time and copy the generated React snippet.
      </p>

      {activeCharacter.isTemplate && (
        <div className="notice-banner">
          <strong>Template Mode:</strong> You are previewing the built-in CC0{" "}
          <code>sample-critter</code> template. Add your own sprite sheet under{" "}
          <code>assets/characters/</code> to preview custom characters here.
        </div>
      )}

      <div className="playground-layout">
        <aside className="pixel-card">
          <div className="control-group">
            <label className="control-label" htmlFor="pg-character">
              <span>Character</span>
            </label>
            <select
              id="pg-character"
              className="control-select"
              value={activeCharacter.id}
              onChange={(e) => {
                const nextId = e.target.value;
                onSelectCharacterId(nextId);
                setPreviewAnimation("");
                const nextChar = getCharacterById(nextId);
                if (nextChar?.settings?.defaultScale !== undefined) {
                  setScale(nextChar.settings.defaultScale);
                }
                if (nextChar?.settings?.defaultSpeed !== undefined) {
                  setSpeed(nextChar.settings.defaultSpeed);
                }
              }}
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="pg-behavior">
              <span>Behavior</span>
            </label>
            <select
              id="pg-behavior"
              className="control-select"
              value={behavior}
              onChange={(e) => setBehavior(e.target.value as BuiltinBehaviorName)}
            >
              <option value="follow">follow (tracks cursor)</option>
              <option value="wander">wander (roams arena)</option>
              <option value="static">static (stays in place)</option>
            </select>
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="pg-animation">
              <span>Animation Preview</span>
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <select
                id="pg-animation"
                className="control-select"
                value={previewAnimation}
                onChange={(e) => {
                  setPreviewAnimation(e.target.value);
                  setPreviewKey((k) => k + 1);
                }}
              >
                <option value="">Auto (behavior-driven)</option>
                {availableAnimations.map((anim) => (
                  <option key={anim} value={anim}>
                    {anim}
                  </option>
                ))}
              </select>
              {previewAnimation && (
                <button
                  type="button"
                  className="pixel-btn"
                  style={{ padding: "6px 10px", whiteSpace: "nowrap" }}
                  onClick={() => setPreviewKey((k) => k + 1)}
                >
                  Replay
                </button>
              )}
            </div>
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="pg-scale">
              <span>Scale</span>
              <span>{scale}x</span>
            </label>
            <input
              id="pg-scale"
              className="control-input"
              type="range"
              min={0.5}
              max={6}
              step={0.1}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="pg-speed">
              <span>Speed</span>
              <span>{speed.toFixed(1)}x</span>
            </label>
            <input
              id="pg-speed"
              className="control-input"
              type="range"
              min={0.3}
              max={3}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label className="control-label" htmlFor="pg-idle">
              <span>Idle Timeout</span>
              <span>{idleTimeout}ms</span>
            </label>
            <input
              id="pg-idle"
              className="control-input"
              type="range"
              min={1000}
              max={8000}
              step={500}
              value={idleTimeout}
              onChange={(e) => setIdleTimeout(Number(e.target.value))}
            />
          </div>

          <div className="control-group" style={{ marginBottom: 0 }}>
            <label className="control-label" htmlFor="pg-enabled">
              <span>Enabled</span>
              <input
                id="pg-enabled"
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
              />
            </label>
          </div>
        </aside>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div ref={arenaRef} className="pixel-card playground-arena">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "var(--font-mono)",
                fontSize: "0.8rem",
                color: "var(--text-muted)",
              }}
            >
              <span>ARENA — Move cursor inside or click the critter</span>
              <span>Clicks: {clicks}</span>
            </div>

            <CursorCharacter
              character={activeCharacter}
              behavior={behavior}
              {...(previewAnimation
                ? { animation: previewAnimation, animationKey: previewKey }
                : {})}
              scale={scale}
              speed={speed}
              idleTimeout={idleTimeout}
              enabled={enabled}
              containerRef={arenaRef}
              initialPosition={{ x: 240, y: 180 }}
              onCharacterClick={() => setClicks((c) => c + 1)}
            />
          </div>

          <div className="pixel-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                React Usage Example
              </span>
              <button type="button" className="pixel-btn" onClick={() => void copyCode()}>
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="code-block">{codeSnippet}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
