import type { CharacterConfig } from "../engine/types";

const SAMPLE_CRITTER_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAYAAAChS3wfAAABTklEQVR4nO1YwRGDIBC0A5/pITPpILWkqDSUJqwiLeSRjJnBQSJyuOBy8XaGh8pyxx6Ca9cZDAYf/en8Hpv0/t/BTTTWpHzp/dJ8CC7I7TksNkkSpQSkFGBt8r4IqeBbBaQXwAVfSsJ/VlNAZgGKCaBVwO8Ar/s1Sh6f7SFAWEn/uroAl+Gx2lIJlBAQXQFbBZzeobXJpxJABUT50ArowF20hIDMAvwkEruWcBnfAWHfULiceagFWgCDwXBwxDaL3F1cK78ZO0vhh5+Qe9tZNp/uxnqyGzUB2An0Bdwkwm9CAOYKnBSMOSlpBRA+0043YWeZ/NkgKs/xWm4wlwwFazC+wWAwHAexHTT3GNLKp5/DVL7rpNXPo3y6GWHzZwMsDSapAMqP8aQCIHwTwHVM/VSoxU/xUhNA+XQ/zubT/TibPxtE5Tlu/wPqxDf8Mz46BGsA1bHhZAAAAABJRU5ErkJggg==";

/**
 * Built-in CC0 sample template character.
 * Replace or add new characters via assets/characters/<id>/character.json.
 */
export const sampleCritter: CharacterConfig = {
  id: "sample-critter",
  name: "Sample Critter (Template)",
  description:
    "A minimal CC0 pixel-art template character included so the playground and demos work out of the box.",
  spriteUrl: SAMPLE_CRITTER_DATA_URI,
  frameWidth: 16,
  frameHeight: 16,
  layout: {
    type: "grid",
    columns: 4,
    rows: 3,
  },
  defaultAnimation: "idle",
  license: "CC0-1.0",
  author: "CursorCritters",
  isTemplate: true,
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
    sleep: {
      fps: 2,
      loop: true,
      directions: {
        default: [
          { col: 2, row: 0 },
          { col: 3, row: 0 },
        ],
      },
    },
    walk: {
      fps: 6,
      loop: true,
      directions: {
        S: [
          { col: 0, row: 1 },
          { col: 1, row: 1 },
        ],
        N: [
          { col: 2, row: 1 },
          { col: 3, row: 1 },
        ],
        E: [
          { col: 0, row: 2 },
          { col: 1, row: 2 },
        ],
        W: [
          { col: 2, row: 2 },
          { col: 3, row: 2 },
        ],
      },
    },
  },
  settings: {
    defaultScale: 3,
    defaultSpeed: 1.2,
    specialIdles: ["sleep"],
  },
};
