import { useRef, useState } from "react";
import { CursorCharacter, sampleCritter } from "cursor-critters";

export type PageRoute = "home" | "gallery" | "playground" | "docs";

interface HomePageProps {
  readonly onNavigate: (route: PageRoute) => void;
}

const INSTALL_CMD = "npm install cursor-critters";

export function HomePage({ onNavigate }: HomePageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  };

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-grid">
          <div>
            <span className="hero-kicker">Open-Source React + Canvas 2D Library</span>
            <h1 className="hero-title">CursorCritters</h1>
            <p className="hero-subtitle">
              Add animated pixel-art companions to any React website. One universal,
              framework-independent animation engine — plug in any sprite sheet and JSON config.
            </p>

            <div className="install-bar">
              <code>$ {INSTALL_CMD}</code>
              <button type="button" className="pixel-btn" onClick={() => void copyInstall()}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="hero-actions">
              <button
                type="button"
                className="pixel-btn primary"
                onClick={() => onNavigate("playground")}
              >
                Open Playground
              </button>
              <button type="button" className="pixel-btn" onClick={() => onNavigate("gallery")}>
                Character Gallery
              </button>
              <button type="button" className="pixel-btn" onClick={() => onNavigate("docs")}>
                Read Docs
              </button>
              <a
                className="pixel-btn amber"
                href="https://github.com/cursor-critters/cursor-critters"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </div>
          </div>

          <div ref={stageRef} className="pixel-card hero-stage">
            <div className="stage-hint">LIVE DEMO STAGE — Move your cursor here</div>
            <CursorCharacter
              character={sampleCritter}
              behavior="follow"
              scale={4}
              speed={1.4}
              containerRef={stageRef}
              initialPosition={{ x: 180, y: 145 }}
            />
            <div className="stage-hint">
              Active: <strong>{sampleCritter.name}</strong> (CC0 template)
            </div>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <div className="pixel-card">
          <h3 className="feature-title">Universal Engine</h3>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Zero character-specific offsets in the engine. Every sprite sheet layout is described
            declaratively in JSON.
          </p>
        </div>
        <div className="pixel-card">
          <h3 className="feature-title">Crisp Pixel Art</h3>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Canvas 2D rendering with <code>imageSmoothingEnabled = false</code>, delta-time
            playback, and zero React rerenders per frame.
          </p>
        </div>
        <div className="pixel-card">
          <h3 className="feature-title">Pointer-Transparent</h3>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Overlay canvases use <code>pointer-events: none</code> so critters never block buttons,
            links, or forms behind them.
          </p>
        </div>
        <div className="pixel-card">
          <h3 className="feature-title">Accessible by Default</h3>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Automatically respects <code>prefers-reduced-motion</code> and cleans up animation frames
            and listeners on unmount.
          </p>
        </div>
      </section>
    </div>
  );
}
