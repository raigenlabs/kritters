import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateCharacterDirectory } from "./validator";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(__dirname, "..", "..", "..", "assets", "characters", "_template");

describe("validateCharacterDirectory", () => {
  it("validates the _template character directory and PNG bounds", () => {
    const result = validateCharacterDirectory(templateDir);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
