import { OsWindow } from "../components/PixelPrimitives";

export function DocsPage() {
  return (
    <section className="bg-light" style={{ padding: "64px 0 96px" }}>
      <div className="container" style={{ maxWidth: "960px" }}>
        <div className="eyebrow">documentation</div>
        <h2 className="section-h2">docs</h2>
        <p className="section-lead" style={{ marginBottom: "40px" }}>
          Everything you need to install <code>cursor-critters</code>, configure characters, and
          contribute new sprite packs.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <OsWindow title="install_and_usage.txt" variant="pink">
            <h3 className="px-font" style={{ fontSize: "24px", marginTop: 0 }}>
              installation
            </h3>
            <pre className="code-block">{`npm install cursor-critters
# or
pnpm add cursor-critters`}</pre>

            <h3 className="px-font" style={{ fontSize: "24px", marginTop: "24px" }}>
              basic usage
            </h3>
            <pre className="code-block">{`import { CursorCharacter } from "cursor-critters";

export function App() {
  return (
    <>
      <h1>My website</h1>
      <CursorCharacter
        character="oneko"
        behavior="follow"
        speed={1}
        scale={1.5}
      />
    </>
  );
}`}</pre>
          </OsWindow>

          <OsWindow title="props_reference.exe" variant="dark">
            <h3 className="px-font" style={{ fontSize: "24px", marginTop: 0 }}>
              CursorCharacter props
            </h3>
            <div style={{ overflowX: "auto" }}>
              <table className="props-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>character</code></td>
                    <td><code>CharacterConfig | string</code></td>
                    <td>Required</td>
                    <td>Registered character ID (e.g. <code>"oneko"</code>) or full config.</td>
                  </tr>
                  <tr>
                    <td><code>behavior</code></td>
                    <td><code>"follow" | "wander" | "static"</code></td>
                    <td><code>"follow"</code></td>
                    <td>Movement behavior mode.</td>
                  </tr>
                  <tr>
                    <td><code>animation</code></td>
                    <td><code>AnimationName</code></td>
                    <td><code>undefined</code></td>
                    <td>Explicit animation state to preview instead of automatic transitions.</td>
                  </tr>
                  <tr>
                    <td><code>speed</code></td>
                    <td><code>number</code></td>
                    <td><code>1</code></td>
                    <td>Movement speed multiplier.</td>
                  </tr>
                  <tr>
                    <td><code>scale</code></td>
                    <td><code>number</code></td>
                    <td><code>2</code></td>
                    <td>Nearest-neighbor pixel-art scale multiplier.</td>
                  </tr>
                  <tr>
                    <td><code>zIndex</code></td>
                    <td><code>number</code></td>
                    <td><code>9999</code></td>
                    <td>CSS z-index of the transparent overlay canvas.</td>
                  </tr>
                  <tr>
                    <td><code>enabled</code></td>
                    <td><code>boolean</code></td>
                    <td><code>true</code></td>
                    <td>Toggles rendering and animation loop.</td>
                  </tr>
                  <tr>
                    <td><code>idleTimeout</code></td>
                    <td><code>number</code></td>
                    <td><code>3500</code></td>
                    <td>Milliseconds of inactivity before playing special idle animations.</td>
                  </tr>
                  <tr>
                    <td><code>runThreshold</code></td>
                    <td><code>number</code></td>
                    <td><code>140</code></td>
                    <td>Distance in pixels above which <code>run</code> is preferred over <code>walk</code>.</td>
                  </tr>
                  <tr>
                    <td><code>onCharacterClick</code></td>
                    <td><code>(event: MouseEvent) =&gt; void</code></td>
                    <td><code>undefined</code></td>
                    <td>Called when clicking directly on the character without blocking UI.</td>
                  </tr>
                  <tr>
                    <td><code>respectReducedMotion</code></td>
                    <td><code>boolean</code></td>
                    <td><code>true</code></td>
                    <td>Switches to static idle when <code>prefers-reduced-motion: reduce</code> is active.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </OsWindow>

          <OsWindow title="adding_characters.md" variant="pink">
            <h3 className="px-font" style={{ fontSize: "24px", marginTop: 0 }}>
              custom character creation
            </h3>
            <p>
              Characters are defined via a <code>CharacterConfig</code> object or{" "}
              <code>character.json</code> file. Both uniform grid sprite sheets (<code>col</code>/
              <code>row</code> or linear indices) and custom pixel rectangles are supported. Run{" "}
              <code>pnpm validate:characters</code> to verify sprite dimensions and frame bounds.
            </p>
            <p style={{ marginBottom: 0 }}>
              See <code>docs/ADDING_CHARACTERS.md</code>, <code>CHARACTER_CREATION_PROMPT.md</code>
              , and <code>CONTRIBUTING.md</code> in the repository for asset licensing rules and
              contribution steps.
            </p>
          </OsWindow>
        </div>
      </div>
    </section>
  );
}
