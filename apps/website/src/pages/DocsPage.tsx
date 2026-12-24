export function DocsPage() {
  return (
    <div className="container docs-prose" style={{ paddingTop: "36px", maxWidth: "880px" }}>
      <h2 className="section-title">Documentation</h2>
      <p className="section-sub">
        Everything you need to install <code>cursor-critters</code>, configure characters, and
        contribute new sprite packs.
      </p>

      <h3>Installation</h3>
      <pre className="code-block">{`npm install cursor-critters
# or
pnpm add cursor-critters`}</pre>

      <h3>Basic Usage</h3>
      <pre className="code-block">{`import { CursorCharacter } from "cursor-critters";

export function App() {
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
}`}</pre>

      <h3>Component Props (CursorCharacter)</h3>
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
            <td>Registered character ID (e.g. <code>"oneko"</code>) or full <code>CharacterConfig</code> object.</td>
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
            <td>Optional explicit animation state to preview instead of automatic transitions.</td>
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
            <td>Pixel-art scale multiplier.</td>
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
            <td>Milliseconds of inactivity before playing sleep/special idle animations.</td>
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
            <td>Called when clicking directly on the character without blocking page interaction.</td>
          </tr>
          <tr>
            <td><code>respectReducedMotion</code></td>
            <td><code>boolean</code></td>
            <td><code>true</code></td>
            <td>Switches to static idle when <code>prefers-reduced-motion: reduce</code> is active.</td>
          </tr>
        </tbody>
      </table>

      <h3>Supported Character Format</h3>
      <p>
        Characters are defined via a <code>CharacterConfig</code> object or{" "}
        <code>character.json</code> file. Both uniform grid sprite sheets (<code>col</code>/
        <code>row</code> or linear frame indices) and custom pixel rectangles (<code>x</code>/
        <code>y</code>/<code>width</code>/<code>height</code>) are supported. If a character omits{" "}
        <code>run</code>, the engine automatically falls back to <code>walk</code> or{" "}
        <code>idle</code>.
      </p>

      <h3>Custom Character Creation</h3>
      <p>
        See <code>docs/ADDING_CHARACTERS.md</code> and <code>CHARACTER_CREATION_PROMPT.md</code> in
        the repository for the step-by-step workflow and validation CLI (
        <code>pnpm validate:characters</code>).
      </p>

      <h3>Troubleshooting</h3>
      <ul>
        <li>
          <strong>Character not visible:</strong> Check that <code>enabled</code> is{" "}
          <code>true</code> and inspect browser console or <code>onError</code> for sprite loading
          errors.
        </li>
        <li>
          <strong>Character does not move:</strong> Verify your OS/browser does not have{" "}
          <code>prefers-reduced-motion: reduce</code> enabled (or set{" "}
          <code>respectReducedMotion={"{false}"}</code> for testing).
        </li>
      </ul>

      <h3>Contributing</h3>
      <p>
        Contributions for both engine improvements and properly licensed (CC0, MIT, CC-BY) pixel-art
        characters are welcome. Read <code>CONTRIBUTING.md</code> before opening a PR.
      </p>
    </div>
  );
}
