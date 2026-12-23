import type { CharacterConfig } from "../engine/types";

const GOJO_SPRITE_DATA_URI = "data:image/png;base64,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";

/**
 * Gojo Satoru character configuration.
 * Character IP: Jujutsu Kaisen (© Gege Akutami / Shueisha).
 * Artwork redistribution license is unspecified; see assets/characters/gojo/README.md.
 */
export const gojo: CharacterConfig = {
  id: "gojo",
  name: "Gojo Satoru",
  description:
    "The strongest jujutsu sorcerer from Jujutsu Kaisen, with Limitless floating, resting, and 8-direction walking animations.",
  spriteUrl: GOJO_SPRITE_DATA_URI,
  frameWidth: 48,
  frameHeight: 48,
  layout: {
    type: "grid",
    columns: 8,
    rows: 5,
  },
  defaultAnimation: "idle",
  license: "Proprietary / Fan-Art (Jujutsu Kaisen © Gege Akutami / Shueisha) — redistribution unclear",
  author: "User-supplied Gojo Satoru pixel sprite sheet (character © Gege Akutami / Shueisha)",
  animations: {
    idle: {
      fps: 2,
      loop: true,
      directions: {
        default: [
          { col: 0, row: 0 },
          { col: 1, row: 0 },
        ],
      },
    },
    alert: {
      fps: 4,
      loop: false,
      directions: {
        default: [{ col: 2, row: 0 }],
      },
    },
    tired: {
      fps: 2,
      loop: true,
      directions: {
        default: [{ col: 1, row: 1 }],
      },
    },
    sleep: {
      fps: 2.5,
      loop: true,
      directions: {
        default: [
          { col: 2, row: 1 },
          { col: 3, row: 1 },
          { col: 4, row: 4 },
        ],
      },
    },
    scratch: {
      fps: 6,
      loop: true,
      directions: {
        default: [
          { col: 3, row: 0 },
          { col: 4, row: 0 },
          { col: 5, row: 0 },
        ],
      },
    },
    float: {
      fps: 6,
      loop: true,
      directions: {
        default: [
          { col: 6, row: 0 },
          { col: 7, row: 0 },
          { col: 0, row: 1 },
          { col: 6, row: 4 },
        ],
      },
    },
    walk: {
      fps: 9,
      loop: true,
      directions: {
        N: [
          { col: 6, row: 1 },
          { col: 7, row: 1 },
        ],
        NE: [
          { col: 4, row: 1 },
          { col: 5, row: 1 },
        ],
        E: [
          { col: 0, row: 2 },
          { col: 1, row: 2 },
        ],
        SE: [
          { col: 6, row: 2 },
          { col: 7, row: 2 },
        ],
        S: [
          { col: 4, row: 2 },
          { col: 5, row: 2 },
        ],
        SW: [
          { col: 2, row: 2 },
          { col: 3, row: 2 },
        ],
        W: [
          { col: 0, row: 3 },
          { col: 1, row: 3 },
        ],
        NW: [
          { col: 2, row: 3 },
          { col: 3, row: 3 },
        ],
      },
    },
  },
  settings: {
    defaultScale: 1.25,
    defaultSpeed: 1.1,
    stridePixels: 12,
    stopDistance: 52,
    alertDurationMs: 500,
    alertThresholdMs: 200,
    specialIdles: ["float", "scratch", "sleep"],
  },
};
