import { useRef, useState } from "react";
import { CursorCharacter, getCharacterById, listCharacters, oneko } from "cursor-critters";
import { CharacterRosterSection } from "../components/CharacterRosterSection";
import {
  OsWindow,
  PixelCloud,
  PixelIcon,
  PixelSkyline,
} from "../components/PixelPrimitives";
import { PlaygroundPanel } from "../components/PlaygroundPanel";
import { SponsorsSection } from "../components/SponsorsSection";
import { SpritePreview } from "../components/SpritePreview";

export type PageRoute = "home" | "gallery" | "playground" | "docs";

interface HomePageProps {
  readonly onNavigate: (route: PageRoute) => void;
  readonly selectedCharacterId: string;
  readonly onSelectCharacterId: (id: string) => void;
  readonly onSelectForPlayground: (characterId: string) => void;
}

const INSTALL_CMD = "npm install cursor-critters";

const ENGINE_FEATURES = [
  {
    num: "01",
    title: "8-direction gait",
    desc: "Automatic N, NE, E, SE, S, SW, W, NW vector detection with optional flipX mirroring.",
    chips: ["atan2 sectors", "nearest fallback", "flipX support", "zero jitter"],
  },
  {
    num: "02",
    title: "distance-synced walk",
    desc: "Stride-based gait clock locks footsteps to CSS pixels travelled across 30–144 Hz displays.",
    chips: ["stridePixels", "48px stop radius", "no foot sliding", "delta-time"],
  },
  {
    num: "03",
    title: "one-shot actions",
    desc: "Trigger signature attacks, emotes, or alert wake-ups that complete cleanly and return to idle.",
    chips: ["startAction()", "onActionComplete", "per-frame durationMs", "cancelOnMove"],
  },
  {
    num: "04",
    title: "autonomous idles",
    desc: "Weighted randomized idle actions and progressive specialIdles (sit, scratch, sleep) after timeout.",
    chips: ["idleActions", "specialIdles", "non-repeating", "configurable interval"],
  },
  {
    num: "05",
    title: "pointer-transparent",
    desc: "Overlay Canvas 2D renders with pointer-events: none so buttons and links behind never get blocked.",
    chips: ["Canvas 2D", "imageSmoothing=false", "onCharacterClick", "multi-instance"],
  },
  {
    num: "06",
    title: "accessible & clean",
    desc: "Respects prefers-reduced-motion out of the box and cleans up RAF loops and listeners on unmount.",
    chips: ["reduced-motion", "strict TS", "runtime validation", "zero leaks"],
  },
];

export function HomePage({
  onNavigate,
  selectedCharacterId,
  onSelectCharacterId,
  onSelectForPlayground,
}: HomePageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [openRow, setOpenRow] = useState<string>("01");

  const characters = listCharacters();
  const pikachu = getCharacterById("pikachu") ?? oneko;
  const batman = getCharacterById("batman") ?? oneko;
  const luffy = getCharacterById("luffy") ?? oneko;
  const tanjiro = getCharacterById("tanjiro") ?? oneko;
  const guts = getCharacterById("guts") ?? oneko;
  const gojo = getCharacterById("gojo") ?? oneko;

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const marqueePink = [
    "oneko",
    "pikachu",
    "batman",
    "luffy",
    "tanjiro",
    "gojo",
    "guts",
    "sample-critter",
  ];
  const marqueeInk = [
    "zero boring",
    "8 directions",
    "crisp pixels",
    "one engine",
    "canvas 2d",
    "react ready",
  ];

  return (
    <>
      {/* HERO */}
      <section ref={heroRef} className="bg-light hero-section">
        <div className="hero-decor-cloud-left">
          <PixelCloud width={220} />
        </div>
        <div className="hero-decor-cloud-right">
          <PixelCloud width={154} />
        </div>

        <div className="hero-decor-critter-left">
          <div className="speech-bubble">follow!</div>
          <SpritePreview character={pikachu} animation="happyWave" scale={1.5} />
        </div>

        <div className="hero-decor-critter-right">
          <div className="speech-bubble">zzz...</div>
          <SpritePreview character={oneko} animation="sleep" scale={3} />
        </div>

        <CursorCharacter
          character={oneko}
          behavior="follow"
          scale={2}
          speed={1}
          containerRef={heroRef}
          initialPosition={{ x: 260, y: 220 }}
        />

        <div className="container hero-inner">
          <div className="label-box">
            <span className="label-dot" />
            <span>react + canvas 2d pixel companions</span>
          </div>

          <h1 className="hero-h1">
            <span className="hero-line-1">CRITTERS</span>
            <span className="hero-line-2">FOR THE WEB</span>
          </h1>

          <p className="hero-subline">PIXELS THAT FOLLOW YOUR CURSOR</p>

          <div className="hero-actions">
            <button
              type="button"
              className="px-btn px-btn-hero"
              onClick={() => {
                document.getElementById("playground-anchor")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span>try playground</span>
              <PixelIcon name="arrow-right" size={22} />
            </button>

            <button
              type="button"
              className="px-text-link"
              onClick={() => onNavigate("gallery")}
            >
              <span className="underline">see all critters</span>
              <PixelIcon name="arrow-right" size={18} />
            </button>
          </div>

          <div className="hero-install-box">
            <code>$ {INSTALL_CMD}</code>
            <button type="button" className="px-btn px-btn-sm" onClick={() => void copyInstall()}>
              {copied ? "copied!" : "copy"}
            </button>
          </div>

          <div className="hero-blurbs">
            <div className="hero-blurb">
              ONE UNIVERSAL ENGINE. MANY INDEPENDENT CHARACTERS. ONE JSON CONFIG.
            </div>
            <div className="hero-blurb right">
              ZERO BLUR. ZERO BORDER RADIUS. CRISP NEAREST-NEIGHBOR SPRITE RENDERING.
            </div>
          </div>
        </div>
      </section>

      {/* INTRO REVEAL PARAGRAPH (the cool text below hero!) */}
      <section className="bg-light reveal-section">
        <div className="container">
          <p className="reveal-paragraph">
            WANT TO GIVE YOUR WEBSITE A{" "}
            <span className="reveal-mark">PLAYFUL PIXEL COMPANION</span> THAT ACTUALLY WALKS, RUNS
            AND SLEEPS?{" "}
            <span className="reveal-muted">THANKS TO OUR UNIVERSAL CANVAS 2D ENGINE,</span>{" "}
            <span className="reveal-mark">CRITTERS</span> TURNS ANY SPRITE SHEET INTO A LIVING
            DESKTOP PET THAT <span className="reveal-mark">CAPTURES EVERY VISITOR</span>{" "}
            <span className="reveal-muted">WITHOUT BLOCKING A SINGLE CLICK BEHIND IT.</span>
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-light stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-num-row">
                <span className="stat-num">{characters.length}</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">built-in critters ready to drop in</div>
            </div>
            <div className="stat-item">
              <div className="stat-num-row">
                <span className="stat-num">8</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">directional walk &amp; run gaits</div>
            </div>
            <div className="stat-item raised">
              <div className="stat-num-row">
                <span className="stat-num">0</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">runtime dependencies outside react</div>
            </div>
          </div>
        </div>
      </section>

      {/* CROSSED RIBBON MARQUEES */}
      <div className="bg-light ribbons-wrapper" aria-hidden="true">
        <div className="ribbon-band pink-band">
          <div className="ribbon-track">
            {[...marqueePink, ...marqueePink].map((item, idx) => (
              <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: "36px" }}>
                <span>{item}</span>
                <PixelIcon name="plus" size={22} />
              </span>
            ))}
          </div>
        </div>
        <div className="ribbon-band ink-band">
          <div className="ribbon-track">
            {[...marqueeInk, ...marqueeInk].map((item, idx) => (
              <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: "36px" }}>
                <span>{item}</span>
                <PixelIcon name="plus" size={22} color="#E0579C" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* WHO WE ARE / ARCHITECTURE */}
      <section className="bg-light about-section">
        <div className="container">
          <h2 className="section-h2 caps">WHY CRITTERS?</h2>

          <div className="about-grid">
            <OsWindow title="about_critters.txt" variant="pink">
              <p style={{ fontSize: "18px", fontWeight: 500, lineHeight: "29px", marginTop: 0 }}>
                <strong>critters</strong> is an open-source React + TypeScript library built around
                one simple rule: a character should never require rewriting the animation engine.
              </p>
              <p style={{ fontSize: "17px", fontWeight: 500, lineHeight: "28px" }}>
                Supply any transparent sprite sheet and a declarative <code>character.json</code>.
                Our Canvas 2D controller handles elapsed-time frames, distance-synced strides,
                8-direction vectors, and clean unmounting automatically.
              </p>
              <div style={{ marginTop: "24px", display: "flex", alignItems: "center", gap: "16px" }}>
                <button
                  type="button"
                  className="px-text-link"
                  style={{ color: "var(--color-accent)" }}
                  onClick={() => onNavigate("docs")}
                >
                  <span className="underline" style={{ borderColor: "var(--color-accent)" }}>
                    &gt; read the architecture docs
                  </span>
                </button>
              </div>
            </OsWindow>

            <div className="tilted-stack">
              <div className="tilted-card tilt-1">
                <div className="icon-tile pink">
                  <PixelIcon name="sparkle" size={28} />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    one universal engine
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Oneko, Pikachu, Batman, Luffy, Tanjiro, Gojo, and Guts all run on the exact
                    same reusable controller.
                  </p>
                </div>
              </div>

              <div className="tilted-card tilt-2">
                <div className="icon-tile green">
                  <PixelIcon name="check" size={28} />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    zero react rerenders
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Mutable runtime state lives inside a single <code>requestAnimationFrame</code>{" "}
                    loop, keeping your React tree fast.
                  </p>
                </div>
              </div>

              <div className="tilted-card tilt-3">
                <div className="icon-tile white">
                  <PixelIcon name="heart" size={28} color="#E0579C" />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    drop-in sprite packs
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Validate bounds with our CLI, register in one line, and preview instantly in the
                    playground.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PixelSkyline fill="#E0579C" />

      {/* PINK SECTION: LIVE PLAYGROUND + ENGINE ACCORDION */}
      <section id="playground-anchor" className="bg-pink pink-section">
        <div className="container">
          <div className="split-header">
            <div>
              <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
                interactive lab
              </div>
              <h2 className="section-h2">playground</h2>
            </div>
            <p className="section-lead">
              Switch critters, toggle follow/wander/static modes, preview signature attacks, and
              copy ready-to-paste React code.
            </p>
          </div>

          <div style={{ marginTop: "48px" }}>
            <PlaygroundPanel
              selectedCharacterId={selectedCharacterId}
              onSelectCharacterId={onSelectCharacterId}
            />
          </div>

          <div className="accordion-list">
            {ENGINE_FEATURES.map((row) => {
              const isOpen = openRow === row.num;
              return (
                <div key={row.num} className="accordion-row">
                  <div className="accordion-main">
                    <span className="accordion-num">{row.num}</span>
                    <span className="accordion-title">{row.title}</span>
                    <span className="accordion-desc accordion-desc-desktop">{row.desc}</span>
                    <button
                      type="button"
                      className="accordion-toggle"
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${row.title}`}
                      onClick={() => setOpenRow(isOpen ? "" : row.num)}
                    >
                      <PixelIcon name={isOpen ? "close" : "plus"} size={20} />
                    </button>
                  </div>
                  {isOpen && (
                    <div className="accordion-extra">
                      <div className="chip-row">
                        {row.chips.map((c) => (
                          <span key={c} className="px-chip">
                            {c}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="px-text-link"
                        onClick={() => onNavigate("docs")}
                      >
                        <span className="underline">read docs</span>
                        <PixelIcon name="arrow-right" size={18} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PixelSkyline fill="#E0579C" flip />

      {/* STAGGERED SHOWCASE CARDS ("BUILT FOR") */}
      <section className="bg-light audience-section">
        <div className="container">
          <div className="centered-header">
            <div className="eyebrow">where critters live</div>
            <h2 className="section-h2">built for</h2>
            <p className="section-lead">
              Whatever you are shipping on the web, a tiny pixel companion makes visitors smile.
            </p>
          </div>

          <div className="audience-grid">
            <div className="audience-col-0">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={batman} animation="capeFlourish" frameIndex={1} scale={1} />
                </div>
                <div className="audience-card-title">personal portfolios</div>
              </div>
              <p className="audience-desc">
                Give your developer portfolio a memorable companion that greets visitors and rests
                while they read.
              </p>
            </div>

            <div className="audience-col-1">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={tanjiro} animation="waterBreathing" frameIndex={2} scale={1} />
                </div>
                <div className="audience-card-title">open-source docs</div>
              </div>
              <p className="audience-desc">
                Turn dry documentation sites into playful interactive spaces without slowing down
                page navigation.
              </p>
            </div>

            <div className="audience-col-2">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={luffy} animation="gumGumPistol" frameIndex={2} scale={1} />
                </div>
                <div className="audience-card-title">indie web apps</div>
              </div>
              <p className="audience-desc">
                Celebrate easter eggs, loading screens, and playful dashboards with lightweight
                Canvas 2D sprites.
              </p>
            </div>

            <div className="audience-col-3">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={guts} animation="cleave" frameIndex={4} scale={1} />
                </div>
                <div className="audience-card-title">custom sprite packs</div>
              </div>
              <p className="audience-desc">
                Bring your own pixel art, validate frames with our CLI, and share new critters with
                the community.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PixelSkyline fill="#141414" />

      {/* DARK SECTION: HOW IT WORKS ("from sprite to critter") */}
      <section className="bg-dark process-section">
        <div className="container">
          <div className="eyebrow">how it works</div>
          <h2 className="section-h2" style={{ color: "var(--color-surface)" }}>
            from sprite to <span style={{ color: "var(--color-green)" }}>critter</span>
          </h2>
          <p className="section-lead" style={{ color: "var(--color-on-dark)", maxWidth: "560px" }}>
            Adding a new character follows four clean steps. No engine forks, no boilerplate.
          </p>

          <div className="level-grid">
            <div className="level-card">
              <div className="level-top">
                <span className="level-num">level 01</span>
                <span className="cleared-badge">✓ cleared</span>
              </div>
              <div className="level-tile">
                <SpritePreview character={oneko} animation="alert" scale={2.5} />
              </div>
              <div className="level-stage">stage: inspect</div>
              <h3 className="level-title">check sprite</h3>
              <p className="level-body">
                Verify transparent PNG/GIF dimensions, cell grid, and frame coordinates.
              </p>
            </div>

            <div className="level-card">
              <div className="level-top">
                <span className="level-num">level 02</span>
                <span className="cleared-badge">✓ cleared</span>
              </div>
              <div className="level-tile">
                <SpritePreview character={gojo} animation="float" scale={1.7} />
              </div>
              <div className="level-stage">stage: configure</div>
              <h3 className="level-title">map states</h3>
              <p className="level-body">
                Describe walk, idle, sleep, and signature actions inside <code>character.json</code>.
              </p>
            </div>

            <div className="level-card">
              <div className="level-top">
                <span className="level-num">level 03</span>
                <span className="cleared-badge">✓ cleared</span>
              </div>
              <div className="level-tile">
                <SpritePreview character={pikachu} animation="cheekSpark" scale={1.3} />
              </div>
              <div className="level-stage">stage: validate</div>
              <h3 className="level-title">run cli</h3>
              <p className="level-body">
                Run <code>pnpm validate:characters</code> to verify every frame stays in bounds.
              </p>
            </div>

            <div className="level-card">
              <div className="level-top">
                <span className="level-num">level 04</span>
                <span className="cleared-badge">✓ cleared</span>
              </div>
              <div className="level-tile">
                <SpritePreview character={luffy} animation="laugh" scale={0.75} />
              </div>
              <div className="level-stage">stage: ship</div>
              <h3 className="level-title">drop into react</h3>
              <p className="level-body">
                Render <code>&lt;CursorCharacter character=&quot;...&quot; /&gt;</code> anywhere.
              </p>
            </div>
          </div>

          <div className="xp-bar-row">
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              <span className="px-font" style={{ fontSize: "20px", color: "var(--color-surface)" }}>
                xp
              </span>
              <div className="xp-blocks" aria-label="4 of 4 levels complete">
                {Array.from({ length: 16 }).map((_, i) => (
                  <span key={i} className="xp-block" />
                ))}
              </div>
              <span className="px-font" style={{ fontSize: "18px", color: "var(--color-green)" }}>
                4/4
              </span>
            </div>

            <button
              type="button"
              className="px-text-link"
              style={{ color: "var(--color-accent)" }}
              onClick={() => onNavigate("docs")}
            >
              <span className="underline" style={{ borderColor: "var(--color-accent)" }}>
                level complete! read adding guide →
              </span>
            </button>
          </div>
        </div>
      </section>

      <PixelSkyline fill="#141414" flip />

      {/* CHARACTER ROSTER / GALLERY */}
      <CharacterRosterSection onSelectForPlayground={onSelectForPlayground} />

      <PixelSkyline fill="#E0579C" />

      {/* SPONSORS (inspired by florii.art) */}
      <SponsorsSection />

      <PixelSkyline fill="#E0579C" flip />
    </>
  );
}
