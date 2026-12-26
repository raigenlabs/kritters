import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateCharacterDirectory } from "./validator";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, "..", "..", "..", "assets", "characters");

describe("validateCharacterDirectory", () => {
  it("validates the _template character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "_template"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the oneko character directory and GIF bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "oneko"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the gojo character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "gojo"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the tanjiro character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "tanjiro"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the guts character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "guts"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the pikachu character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "pikachu"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the batman character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "batman"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("validates the luffy character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(path.join(assetsDir, "luffy"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it.each(["inu", "calico", "tora"])("validates the %s character directory and PNG bounds", (id) => {
    const result = validateCharacterDirectory(path.join(assetsDir, id));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
