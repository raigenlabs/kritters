import { describe, expect, it } from "vitest";
import { detectDirection, resolveDirectionKey } from "../direction";

describe("detectDirection", () => {
  it("returns null within deadzone", () => {
    expect(detectDirection(0, 0)).toBeNull();
    expect(detectDirection(0.001, -0.001, 0.01)).toBeNull();
  });

  it("detects all 8 cardinal and intercardinal directions", () => {
    expect(detectDirection(10, 0)).toBe("E");
    expect(detectDirection(10, 10)).toBe("SE");
    expect(detectDirection(0, 10)).toBe("S");
    expect(detectDirection(-10, 10)).toBe("SW");
    expect(detectDirection(-10, 0)).toBe("W");
    expect(detectDirection(-10, -10)).toBe("NW");
    expect(detectDirection(0, -10)).toBe("N");
    expect(detectDirection(10, -10)).toBe("NE");
  });
});

describe("resolveDirectionKey", () => {
  it("returns exact match when available", () => {
    expect(resolveDirectionKey("NE", ["N", "NE", "S"])).toEqual({
      key: "NE",
      autoFlipX: false,
    });
  });

  it("mirrors horizontally when opposite horizontal direction exists", () => {
    expect(resolveDirectionKey("W", ["E", "S"])).toEqual({
      key: "E",
      autoFlipX: true,
    });
    expect(resolveDirectionKey("NW", ["NE", "S"])).toEqual({
      key: "NE",
      autoFlipX: true,
    });
  });

  it("falls back to default when no directional match is available", () => {
    expect(resolveDirectionKey("N", ["default"])).toEqual({
      key: "default",
      autoFlipX: false,
    });
  });
});
