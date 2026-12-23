import { describe, expect, it } from "vitest";
import { extractFrameRect, resolveAnimationClip } from "../frame-extractor";
import type { CharacterConfig } from "../types";

const testCharacter: CharacterConfig = {
  id: "test-critter",
  name: "Test Critter",
  description: "Test fixture",
  spriteUrl: "data:image/png;base64,AA==",
  frameWidth: 16,
  frameHeight: 16,
  layout: {
    type: "grid",
    columns: 4,
    rows: 2,
    marginX: 2,
    marginY: 2,
    spacingX: 1,
    spacingY: 1,
  },
  defaultAnimation: "idle",
  animations: {
    idle: {
      fps: 2,
      directions: {
        default: [0, { col: 1, row: 0 }],
      },
    },
    walk: {
      fps: 6,
      directions: {
        E: [{ col: 0, row: 1 }, { col: 1, row: 1 }],
        customRect: [{ x: 100, y: 200, width: 20, height: 24 }],
      } as never,
    },
  },
};

describe("extractFrameRect", () => {
  it("extracts linear index frame with margins and spacing", () => {
    expect(extractFrameRect(testCharacter, 0, false)).toEqual({
      sx: 2,
      sy: 2,
      sw: 16,
      sh: 16,
      flipX: false,
    });
    expect(extractFrameRect(testCharacter, 5, true)).toEqual({
      sx: 2 + 1 * 17,
      sy: 2 + 1 * 17,
      sw: 16,
      sh: 16,
      flipX: true,
    });
  });

  it("extracts explicit rect frame", () => {
    expect(
      extractFrameRect(testCharacter, { x: 40, y: 80, width: 24, height: 32, durationMs: 250 }, false),
    ).toEqual({
      sx: 40,
      sy: 80,
      sw: 24,
      sh: 32,
      flipX: false,
      durationMs: 250,
    });
  });
});

describe("resolveAnimationClip", () => {
  it("falls back from run to walk when run is not defined", () => {
    const clip = resolveAnimationClip(testCharacter, "run", "E");
    expect(clip?.animationName).toBe("walk");
    expect(clip?.flipX).toBe(false);
  });

  it("auto-flips W to E when only E is defined", () => {
    const clip = resolveAnimationClip(testCharacter, "walk", "W");
    expect(clip?.animationName).toBe("walk");
    expect(clip?.flipX).toBe(true);
  });

  it("falls back from sleep to idle when sleep is not defined", () => {
    const clip = resolveAnimationClip(testCharacter, "sleep", "S");
    expect(clip?.animationName).toBe("idle");
  });
});
