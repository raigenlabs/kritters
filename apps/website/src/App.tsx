import { useState } from "react";
import { DocsPage } from "./pages/DocsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage, type PageRoute } from "./pages/HomePage";
import { PlaygroundPage } from "./pages/PlaygroundPage";

export function App() {
  const [route, setRoute] = useState<PageRoute>("home");
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>("sample-critter");

  const handleSelectForPlayground = (characterId: string) => {
    setSelectedCharacterId(characterId);
    setRoute("playground");
  };

  return (
    <div>
      <header className="site-header">
        <div className="container header-inner">
          <button type="button" className="brand" onClick={() => setRoute("home")}>
            <span className="brand-badge">CC</span>
            <span>CursorCritters</span>
          </button>

          <nav className="nav-links" aria-label="Primary">
            {(["home", "gallery", "playground", "docs"] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={`nav-btn ${route === item ? "active" : ""}`}
                onClick={() => setRoute(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main>
        {route === "home" && <HomePage onNavigate={setRoute} />}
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

      <footer className="site-footer">
        <div
          className="container"
          style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}
        >
          <span>CursorCritters — MIT Licensed Open-Source Project</span>
          <span>One universal animation engine. Many independent characters.</span>
        </div>
      </footer>
    </div>
  );
}
