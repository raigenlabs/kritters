import { useEffect, useState } from "react";
import { oneko } from "cursor-critters";
import { PixelIcon, PixelSkyline } from "./components/PixelPrimitives";
import { SpritePreview } from "./components/SpritePreview";
import { DocsPage } from "./pages/DocsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage, type PageRoute } from "./pages/HomePage";
import { PlaygroundPage } from "./pages/PlaygroundPage";

export function App() {
  const [route, setRoute] = useState<PageRoute>("home");
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>("oneko");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectForPlayground = (characterId: string) => {
    setSelectedCharacterId(characterId);
    navigate("playground");
  };

  return (
    <div className="bg-light">
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="container header-inner">
          <button type="button" className="brand" onClick={() => navigate("home")}>
            <SpritePreview character={oneko} animation="idle" scale={1.1} />
            <span className="brand-wordmark">critters</span>
          </button>

          <nav className="nav-links" aria-label="Primary">
            {(
              [
                ["home", "home"],
                ["gallery", "critters"],
                ["playground", "playground"],
                ["docs", "docs"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`nav-link ${route === key ? "active" : ""}`}
                onClick={() => navigate(key)}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="px-btn px-btn-sm header-cta"
            onClick={() => navigate("playground")}
          >
            let&apos;s play!
          </button>

          <button
            type="button"
            className="hamburger-btn"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <PixelIcon name={menuOpen ? "close" : "menu"} size={20} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu">
          <button type="button" className="nav-link" onClick={() => navigate("home")}>
            home
          </button>
          <button type="button" className="nav-link" onClick={() => navigate("gallery")}>
            critters
          </button>
          <button type="button" className="nav-link" onClick={() => navigate("playground")}>
            playground
          </button>
          <button type="button" className="nav-link" onClick={() => navigate("docs")}>
            docs
          </button>
          <button
            type="button"
            className="px-btn px-btn-sm"
            onClick={() => navigate("playground")}
          >
            let&apos;s play!
          </button>
        </div>
      )}

      <main>
        {route === "home" && (
          <HomePage
            onNavigate={navigate}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacterId={setSelectedCharacterId}
            onSelectForPlayground={handleSelectForPlayground}
          />
        )}
        {route === "gallery" && (
          <GalleryPage onSelectForPlayground={handleSelectForPlayground} />
        )}
        {route === "playground" && (
          <PlaygroundPage
            selectedCharacterId={selectedCharacterId}
            onSelectCharacterId={setSelectedCharacterId}
          />
        )}
        {route === "docs" && <DocsPage />}
      </main>

      {route !== "home" && route !== "gallery" && <PixelSkyline fill="#141414" />}

      <footer className="bg-dark site-footer">
        <div className="container">
          <div className="footer-cols">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                <SpritePreview character={oneko} animation="idle" scale={1.1} />
                <span className="px-font" style={{ fontSize: "24px", color: "var(--color-surface)" }}>
                  critters
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "14px", color: "var(--color-footer-body)", lineHeight: "22.5px" }}>
                Animated pixel-art cursor companions for React websites that refuse to blend into
                the background.
              </p>
            </div>

            <div>
              <h4 className="footer-heading">explore</h4>
              <ul className="footer-link-list">
                <li>
                  <button type="button" className="footer-link-btn" onClick={() => navigate("home")}>
                    home
                  </button>
                </li>
                <li>
                  <button type="button" className="footer-link-btn" onClick={() => navigate("gallery")}>
                    critters
                  </button>
                </li>
                <li>
                  <button type="button" className="footer-link-btn" onClick={() => navigate("playground")}>
                    playground
                  </button>
                </li>
                <li>
                  <button type="button" className="footer-link-btn" onClick={() => navigate("docs")}>
                    docs
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">community</h4>
              <ul className="footer-link-list">
                <li>
                  <a
                    className="footer-link-btn"
                    href="https://github.com/raigenlabs/kritters"
                    target="_blank"
                    rel="noreferrer"
                  >
                    github
                  </a>
                </li>
                <li>
                  <a
                    className="footer-link-btn"
                    href="https://github.com/sponsors/raigenlabs"
                    target="_blank"
                    rel="noreferrer"
                  >
                    sponsors
                  </a>
                </li>
                <li>
                  <a
                    className="footer-link-btn"
                    href="https://www.npmjs.com/package/cursor-critters"
                    target="_blank"
                    rel="noreferrer"
                  >
                    npm package
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">add a critter</h4>
              <p style={{ margin: "0 0 16px", fontSize: "14px", color: "var(--color-footer-body)", lineHeight: "22.5px" }}>
                Have an original pixel-art sprite sheet? Validate it with our CLI and open a PR.
              </p>
              <button
                type="button"
                className="px-btn px-btn-sm"
                onClick={() => navigate("docs")}
              >
                read guide
              </button>
            </div>
          </div>

          <div className="footer-giant-wordmark" aria-hidden="true">
            critters
          </div>

          <div className="footer-bottom">
            <span>© 2026 critters · MIT Licensed Open-Source Project</span>
            <span>Made with pixels, Canvas 2D and a lot of paws.</span>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <span>back to top</span>
              <PixelIcon name="arrow-up" size={14} color="#C4C4C4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
