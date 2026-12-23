import { describe, expect, it } from "vitest";
import { sampleCritter } from "../../characters/sampleCritter";
import { validateCharacterConfig } from "../validation";

describe("validateCharacterConfig", () => {
  it("accepts the built-in sampleCritter configuration", () => {
    const result = validateCharacterConfig(sampleCritter);
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it("rejects invalid id, dimensions, and missing defaultAnimation", () => {
    const result = validateCharacterConfig({
      id: "Not Kebab Case!",
      name: "",
      description: "bad",
      spriteUrl: "",
      frameWidth: 0,
      frameHeight: -10,
      layout: { type: "unknown" },
      defaultAnimation: "nonexistent",
      animations: {
        idle: {
          fps: 0,
          directions: {},
        },
      },
    });
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(6);
  });
});
