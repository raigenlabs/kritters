import { useMemo, useRef, useState } from "react";
import {
  CursorCharacter,
  getCharacterById,
  listCharacters,
  oneko,
  type BuiltinBehaviorName,
} from "cursor-critters";
import { OsWindow } from "./PixelPrimitives";

interface PlaygroundPanelProps {
  readonly selectedCharacterId: string;
  readonly onSelectCharacterId: (id: string) => void;
}

export function PlaygroundPanel({
  selectedCharacterId,
  onSelectCharacterId,
}: PlaygroundPanelProps) {
  const characters = listCharacters();
  const activeCharacter = getCharacterById(selectedCharacterId) ?? oneko;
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
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <OsWindow title="playground.exe" variant="dark">
      <div className="playground-grid">
        <div>
          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-character">
              <span>character</span>
            </label>
            <select
              id="pg-character"
              className="pg-select"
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

          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-behavior">
              <span>behavior</span>
            </label>
            <select
              id="pg-behavior"
              className="pg-select"
              value={behavior}
              onChange={(e) => setBehavior(e.target.value as BuiltinBehaviorName)}
            >
              <option value="follow">follow (tracks cursor)</option>
              <option value="wander">wander (roams arena)</option>
              <option value="static">static (stays in place)</option>
            </select>
          </div>

          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-animation">
              <span>animation preview</span>
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <select
                id="pg-animation"
                className="pg-select"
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
                  className="px-btn px-btn-sm"
                  onClick={() => setPreviewKey((k) => k + 1)}
                >
                  replay
                </button>
              )}
            </div>
          </div>

          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-scale">
              <span>scale</span>
              <span>{scale}x</span>
            </label>
            <input
              id="pg-scale"
              type="range"
              min={0.5}
              max={6}
              step={0.1}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-speed">
              <span>speed</span>
              <span>{speed.toFixed(1)}x</span>
            </label>
            <input
              id="pg-speed"
              type="range"
              min={0.3}
              max={3}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div className="pg-control-group">
            <label className="pg-label" htmlFor="pg-idle">
              <span>idle timeout</span>
              <span>{idleTimeout}ms</span>
            </label>
            <input
              id="pg-idle"
              type="range"
              min={1000}
              max={8000}
              step={500}
              value={idleTimeout}
              onChange={(e) => setIdleTimeout(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div className="pg-control-group" style={{ marginBottom: 0 }}>
            <label className="pg-label" htmlFor="pg-enabled" style={{ marginBottom: 0 }}>
              <span>enabled</span>
              <input
                id="pg-enabled"
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
              />
            </label>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div ref={arenaRef} className="pg-arena">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "var(--font-mono)",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              <span>ARENA — move cursor inside or click {activeCharacter.name}</span>
              <span>clicks: {clicks}</span>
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
              initialPosition={{ x: 240, y: 185 }}
              onCharacterClick={() => setClicks((c) => c + 1)}
            />
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <span className="px-font" style={{ fontSize: "18px" }}>
                react usage
              </span>
              <button type="button" className="px-btn px-btn-sm" onClick={() => void copyCode()}>
                {copied ? "copied!" : "copy code"}
              </button>
            </div>
            <pre className="code-block">{codeSnippet}</pre>
          </div>
        </div>
      </div>
    </OsWindow>
  );
}
