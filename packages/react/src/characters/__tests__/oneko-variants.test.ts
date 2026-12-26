import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ALL_DIRECTIONS,
  CursorCharacter,
  calico,
  characterRegistry,
  extractFrameRect,
  followBehavior,
  getCharacterById,
  inu,
  listCharacters,
  resolveAnimationClip,
  tora,
  validateCharacterConfig,
} from "../../index";
import { stepAnimation } from "../../engine/animator";
import type { CritterRuntimeState } from "../../engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..", "..", "..");

const VARIANTS = [
  { id: "inu", name: "Inu", config: inu },
  { id: "calico", name: "Calico", config: calico },
  { id: "tora", name: "Tora", config: tora },
] as const;

function makeState(): CritterRuntimeState {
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
    hasPointer: true,
  };
}

describe("oneko variants (inu, calico, tora)", () => {
  it.each(VARIANTS)("$id is registered, exported, and passes validation", ({ id, name, config }) => {
    expect(config.id).toBe(id);
    expect(config.name).toBe(name);
    expect(characterRegistry.get(id)).toBe(config);
    expect(getCharacterById(id)).toBe(config);
    expect(listCharacters().some((c) => c.id === id)).toBe(true);
    expect(validateCharacterConfig(config)).toEqual({ valid: true, issues: [] });
  });

  it.each(VARIANTS)("$id embeds the exact unmodified 256x128 RGBA sprite.png", ({ id, config }) => {
    const pngPath = path.join(repoRoot, "assets", "characters", id, "sprite.png");
    const buf = fs.readFileSync(pngPath);
    expect(buf.readUInt32BE(16)).toBe(256);
    expect(buf.readUInt32BE(20)).toBe(128);
    expect(buf[25]).toBe(6);
    expect(config.frameWidth).toBe(32);
    expect(config.frameHeight).toBe(32);
    expect(config.layout).toEqual({ type: "grid", columns: 8, rows: 4 });
    expect(config.spriteUrl).toBe(`data:image/png;base64,${buf.toString("base64")}`);
  });

  it.each(VARIANTS)("$id resolves all 8 walk directions, fallbacks, and CursorCharacter API", ({ id, config }) => {
    for (const dir of ALL_DIRECTIONS) {
      const clip = resolveAnimationClip(config, "walk", dir);
      expect(clip?.animationName).toBe("walk");
      expect(clip?.flipX).toBe(false);
      for (const frame of clip!.frames) {
        const rect = extractFrameRect(config, frame, false, 256);
        expect(rect.sw).toBe(32);
        expect(rect.sh).toBe(32);
        expect(rect.sx + rect.sw).toBeLessThanOrEqual(256);
        expect(rect.sy + rect.sh).toBeLessThanOrEqual(128);
      }
    }

    // run falls back to walk
    expect(resolveAnimationClip(config, "run", "NE")?.animationName).toBe("walk");

    // Transitions idle -> scratch -> sleep and wakes on follow
    const state = makeState();
    stepAnimation(state, config, { dx: 0, dy: 0, distance: 0, isMoving: false, isRunning: false }, 3600, { idleTimeoutMs: 3500 }, 256);
    expect(state.animation).toBe("scratch");

    const step = followBehavior.update(state, {
      deltaMs: 50,
      speed: 1,
      runThreshold: 140,
      idleTimeout: 3500,
      stopDistance: 48,
      alertDurationMs: 0,
      alertThresholdMs: 200,
      viewport: { width: 1280, height: 720 },
      pointer: { x: 500, y: 200 },
      characterSize: { width: 32, height: 32 },
    });
    expect(step.isMoving).toBe(true);

    const byId = createElement(CursorCharacter, { character: id, behavior: "follow" });
    expect(byId.props.character).toBe(id);
  });
});
