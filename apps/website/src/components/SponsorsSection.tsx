import { useState } from "react";
import { getCharacterById, oneko } from "cursor-critters";
import { OsWindow } from "./PixelPrimitives";
import { SpritePreview } from "./SpritePreview";

interface SponsorEntry {
  readonly name: string;
  readonly url: string;
  readonly description: string;
  readonly badge: string;
  readonly openSlot?: boolean;
}

const SPONSOR_SLOTS: readonly SponsorEntry[] = [
  {
    name: "raigenlabs",
    url: "https://github.com/raigenlabs/kritters",
    description:
      "Maintaining the open-source CursorCritters engine, validator CLI, and character gallery.",
    badge: "creator",
  },
  {
    name: "your brand here",
    url: "https://github.com/sponsors/raigenlabs",
    description:
      "Support critters with any one-time amount ($1+ / ₹1+) to feature your product name, link, and 200-char pitch.",
    badge: "open slot",
    openSlot: true,
  },
  {
    name: "indie dev slot",
    url: "https://github.com/sponsors/raigenlabs",
    description:
      "Includes a homepage sponsor card, gallery mention, and a community shoutout on X / GitHub.",
    badge: "open slot",
    openSlot: true,
  },
  {
    name: "pixel studio slot",
    url: "https://github.com/sponsors/raigenlabs",
    description:
      "Help fund new original CC0 sprite packs, behavior modes, and framework adapters.",
    badge: "open slot",
    openSlot: true,
  },
];

const TIER_CHIPS = ["$1+ coffee", "$15 supporter", "$50 featured", "$100+ studio"];

export function SponsorsSection() {
  const [selectedTier, setSelectedTier] = useState<string>("$15 supporter");
  const pikachu = getCharacterById("pikachu") ?? oneko;

  return (
    <section id="sponsors" className="bg-pink pink-section">
      <div className="container">
        <div className="sponsors-grid">
          <div>
            <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
              support open source
            </div>
            <h2 className="section-h2">sponsors</h2>
            <p className="section-lead" style={{ maxWidth: "460px" }}>
              Like florii.art, critters is 100% free and open-source. Backers keep the pixels
              moving and get a permanent spot right here.
            </p>

            <div className="numbered-list">
              <div className="numbered-item">
                <div className="num-box">01</div>
                <span style={{ fontWeight: 600, fontSize: "16px" }}>
                  your product name, link &amp; 200-char description on the homepage
                </span>
              </div>
              <div className="numbered-item">
                <div className="num-box">02</div>
                <span style={{ fontWeight: 600, fontSize: "16px" }}>
                  pay what you want (starting from $1 / ₹1) — zero recurring lock-in
                </span>
              </div>
              <div className="numbered-item">
                <div className="num-box">03</div>
                <span style={{ fontWeight: 600, fontSize: "16px" }}>
                  community shoutout &amp; priority support for custom critter requests
                </span>
              </div>
            </div>

            <div style={{ marginTop: "28px", display: "flex", alignItems: "center", gap: "16px" }}>
              <SpritePreview character={pikachu} animation="happyWave" scale={1.25} />
              <span className="speech-bubble" style={{ marginBottom: 0 }}>
                pika-thanks!
              </span>
            </div>
          </div>

          <OsWindow title="sponsors.exe" variant="dark">
            <div className="sponsor-cards-grid">
              {SPONSOR_SLOTS.map((slot) => (
                <a
                  key={slot.name}
                  href={slot.url}
                  target="_blank"
                  rel="noreferrer"
                  className="sponsor-slot-card"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <strong className="px-font" style={{ fontSize: "20px" }}>
                      {slot.name}
                    </strong>
                    <span
                      className="px-chip"
                      style={{
                        height: "24px",
                        fontSize: "11px",
                        background: slot.openSlot ? "var(--color-accent)" : "var(--color-green)",
                      }}
                    >
                      {slot.badge}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--color-muted)" }}>
                    {slot.description}
                  </p>
                </a>
              ))}
            </div>

            <div style={{ borderTop: "var(--border)", paddingTop: "20px" }}>
              <div className="pg-label">
                <span>choose a support tier</span>
              </div>
              <div className="chip-row" style={{ marginBottom: "20px" }}>
                {TIER_CHIPS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={`choice-chip ${selectedTier === tier ? "selected" : ""}`}
                    onClick={() => setSelectedTier(tier)}
                  >
                    {tier}
                  </button>
                ))}
              </div>
              <a
                href="https://github.com/sponsors/raigenlabs"
                target="_blank"
                rel="noreferrer"
                className="px-btn px-btn-sm"
                style={{ width: "100%", height: "48px" }}
              >
                <span>become a sponsor ({selectedTier})</span>
              </a>
            </div>
          </OsWindow>
        </div>
      </div>
    </section>
  );
}
