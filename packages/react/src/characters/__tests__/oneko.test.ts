import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ALL_DIRECTIONS,
  CursorCharacter,
  extractFrameRect,
  getCharacterById,
  listCharacters,
  oneko,
  resolveAnimationClip,
  validateCharacterConfig,
} from "../../index";
import { stepAnimation } from "../../engine/animator";
import type { CritterRuntimeState } from "../../engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..", "..", "..");

function createRuntimeState(): CritterRuntimeState {
  return {
    x: 200,
    y: 200,
    vx: 0,
    vy: 0,
    targetX: 200,
    targetY: 200,
    direction: "S",
    animation: "idle",
    frameIndex: 0,
    elapsedInFrameMs: 0,
    idleElapsedMs: 0,
    specialIdleIndex: 0,
    specialIdleElapsedMs: 0,
    gaitDistancePx: 0,
    alertRemainingMs: 0,
    activeAction: null,
    nextIdleActionInMs: null,
    lastIdleAction: null,
    wanderTimerMs: 0,
    hasPointer: false,
  };
}

describe("oneko character", () => {
  it("is registered in the character registry and passes runtime validation", () => {
    expect(getCharacterById("oneko")).toBe(oneko);
    expect(listCharacters().some((c) => c.id === "oneko")).toBe(true);
    expect(validateCharacterConfig(oneko)).toEqual({ valid: true, issues: [] });
  });

  it("embeds the exact unmodified sprite.gif asset from assets/characters/oneko", () => {
    const gifPath = path.join(repoRoot, "assets", "characters", "oneko", "sprite.gif");
    const expectedUri = `data:image/gif;base64,${fs.readFileSync(gifPath).toString("base64")}`;
    expect(oneko.spriteUrl).toBe(expectedUri);
  });

  it("maps all 8 walking directions and extracts 32x32 rects within 256x128 bounds", () => {
    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(oneko, "walk", dir);
      expect(clip).not.toBeNull();
      expect(clip?.animationName).toBe("walk");
      expect(clip?.flipX).toBe(false);
      expect(clip?.frames.length).toBe(2);

      for (const frame of clip!.frames) {
        const rect = extractFrameRect(oneko, frame, false, 256);
        expect(rect.sw).toBe(32);
        expect(rect.sh).toBe(32);
        expect(rect.sx).toBeGreaterThanOrEqual(0);
        expect(rect.sy).toBeGreaterThanOrEqual(0);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(256);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(128);
      }
    }

    // Spot-check specific classic Oneko coordinates from adryd325/oneko.js
    const idleClip = resolveAnimationClip(oneko, "idle", "S");
    expect(extractFrameRect(oneko, idleClip!.frames[0]!, false)).toEqual({
      sx: 3 * 32,
      sy: 3 * 32,
      sw: 32,
      sh: 32,
      flipX: false,
    });

    const walkN = resolveAnimationClip(oneko, "walk", "N");
    expect(extractFrameRect(oneko, walkN!.frames[0]!, false)).toEqual({
      sx: 1 * 32,
      sy: 2 * 32,
      sw: 32,
      sh: 32,
      flipX: false,
    });
  });

  it("falls back gracefully from missing animations like run and jump to walk", () => {
    const runClip = resolveAnimationClip(oneko, "run", "NE");
    expect(runClip?.animationName).toBe("walk");

    const jumpClip = resolveAnimationClip(oneko, "jump", "SW");
    expect(jumpClip?.animationName).toBe("walk");
  });

  it("transitions between idle, special idle, and directional walk", () => {
    const state = createRuntimeState();
    stepAnimation(
      state,
      oneko,
      { dx: 0, dy: 0, isMoving: false, isRunning: false },
      100,
      { idleTimeoutMs: 3500 },
    );
    expect(state.animation).toBe("idle");

    stepAnimation(
      state,
      oneko,
      { dx: 0, dy: 0, isMoving: false, isRunning: false },
      3600,
      { idleTimeoutMs: 3500 },
    );
    expect(state.animation).toBe("scratch");

    stepAnimation(
      state,
      oneko,
      { dx: 8, dy: -8, isMoving: true, isRunning: false },
      50,
      { idleTimeoutMs: 3500 },
    );
    expect(state.direction).toBe("NE");
    expect(state.animation).toBe("walk");
  });

  it("supports both string ID and CharacterConfig in CursorCharacter React API", () => {
    const byId = createElement(CursorCharacter, { character: "oneko", behavior: "follow" });
    const byConfig = createElement(CursorCharacter, { character: oneko, behavior: "follow" });
    expect(byId.props.character).toBe("oneko");
    expect(byConfig.props.character).toBe(oneko);
  });
});
