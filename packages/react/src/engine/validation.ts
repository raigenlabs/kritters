import { ALL_DIRECTIONS, type CharacterConfig, type FrameRef } from "./types";

export interface ValidationIssue {
  readonly path: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function validateFrameRef(frame: unknown, path: string, issues: ValidationIssue[]): void {
  if (typeof frame === "number") {
    if (!Number.isInteger(frame) || frame < 0) {
      issues.push({ path, message: "Numeric frame index must be a non-negative integer." });
    }
    return;
  }

  if (!isObject(frame)) {
    issues.push({ path, message: "Frame must be a non-negative integer or frame object." });
    return;
  }

  const hasGrid = "col" in frame || "row" in frame;
  const hasRect = "x" in frame || "y" in frame;

  if (hasGrid && hasRect) {
    issues.push({ path, message: "Frame cannot mix grid (col/row) and rect (x/y) properties." });
    return;
  }

  if (hasGrid) {
    if (!isNonNegativeInteger(frame.col) || !isNonNegativeInteger(frame.row)) {
      issues.push({ path, message: "Grid frame requires non-negative integer col and row." });
    }
  } else if (hasRect) {
    if (!isNonNegativeInteger(frame.x) || !isNonNegativeInteger(frame.y)) {
      issues.push({ path, message: "Rect frame requires non-negative integer x and y." });
    }
    if (frame.width !== undefined && !isPositiveNumber(frame.width)) {
      issues.push({ path: `${path}.width`, message: "Frame width must be a positive number." });
    }
    if (frame.height !== undefined && !isPositiveNumber(frame.height)) {
      issues.push({ path: `${path}.height`, message: "Frame height must be a positive number." });
    }
  } else {
    issues.push({ path, message: "Frame object must specify either (col, row) or (x, y)." });
  }

  if (frame.durationMs !== undefined && !isPositiveNumber(frame.durationMs)) {
    issues.push({
      path: `${path}.durationMs`,
      message: "Frame durationMs must be a positive number.",
    });
  }
}

const VALID_DIRECTION_KEYS = new Set<string>([...ALL_DIRECTIONS, "default"]);

/**
 * Validates a CharacterConfig at runtime and returns structured issues.
 */
export function validateCharacterConfig(config: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isObject(config)) {
    return {
      valid: false,
      issues: [{ path: "", message: "Character configuration must be an object." }],
    };
  }

  if (typeof config.id !== "string" || !/^[a-z0-9-]+$/.test(config.id)) {
    issues.push({
      path: "id",
      message: "Character id must be a non-empty kebab-case string (a-z, 0-9, -).",
    });
  }

  if (typeof config.name !== "string" || config.name.trim().length === 0) {
    issues.push({ path: "name", message: "Character name must be a non-empty string." });
  }

  if (typeof config.description !== "string" || config.description.trim().length === 0) {
    issues.push({
      path: "description",
      message: "Character description must be a non-empty string.",
    });
  }

  if (typeof config.spriteUrl !== "string" || config.spriteUrl.trim().length === 0) {
    issues.push({ path: "spriteUrl", message: "spriteUrl must be a non-empty string." });
  }

  if (!isPositiveNumber(config.frameWidth)) {
    issues.push({ path: "frameWidth", message: "frameWidth must be a positive number." });
  }

  if (!isPositiveNumber(config.frameHeight)) {
    issues.push({ path: "frameHeight", message: "frameHeight must be a positive number." });
  }

  if (!isObject(config.layout)) {
    issues.push({ path: "layout", message: "layout must be an object." });
  } else {
    if (config.layout.type !== "grid" && config.layout.type !== "custom") {
      issues.push({ path: "layout.type", message: 'layout.type must be "grid" or "custom".' });
    }
    if (config.layout.columns !== undefined && !isPositiveNumber(config.layout.columns)) {
      issues.push({ path: "layout.columns", message: "layout.columns must be a positive number." });
    }
    if (config.layout.rows !== undefined && !isPositiveNumber(config.layout.rows)) {
      issues.push({ path: "layout.rows", message: "layout.rows must be a positive number." });
    }
  }

  if (!isObject(config.animations) || Object.keys(config.animations).length === 0) {
    issues.push({
      path: "animations",
      message: "animations must be a non-empty record of animation configs.",
    });
  } else {
    if (
      typeof config.defaultAnimation !== "string" ||
      !(config.defaultAnimation in config.animations)
    ) {
      issues.push({
        path: "defaultAnimation",
        message: "defaultAnimation must reference an existing key in animations.",
      });
    }

    for (const [animName, animValue] of Object.entries(config.animations)) {
      const animPath = `animations.${animName}`;
      if (!isObject(animValue)) {
        issues.push({ path: animPath, message: "Animation entry must be an object." });
        continue;
      }
      if (!isPositiveNumber(animValue.fps)) {
        issues.push({ path: `${animPath}.fps`, message: "Animation fps must be a positive number." });
      }
      if (animValue.loop !== undefined && typeof animValue.loop !== "boolean") {
        issues.push({ path: `${animPath}.loop`, message: "Animation loop must be a boolean." });
      }
      if (!isObject(animValue.directions) || Object.keys(animValue.directions).length === 0) {
        issues.push({
          path: `${animPath}.directions`,
          message: "Animation must define at least one direction or default clip.",
        });
        continue;
      }

      for (const [dirKey, clipValue] of Object.entries(animValue.directions)) {
        const dirPath = `${animPath}.directions.${dirKey}`;
        if (!VALID_DIRECTION_KEYS.has(dirKey)) {
          issues.push({
            path: dirPath,
            message: `Invalid direction key "${dirKey}". Expected one of N, NE, E, SE, S, SW, W, NW, or default.`,
          });
        }

        let frames: unknown;
        if (Array.isArray(clipValue)) {
          frames = clipValue;
        } else if (isObject(clipValue) && Array.isArray(clipValue.frames)) {
          frames = clipValue.frames;
          if (clipValue.fps !== undefined && !isPositiveNumber(clipValue.fps)) {
            issues.push({ path: `${dirPath}.fps`, message: "Clip fps must be a positive number." });
          }
          if (clipValue.loop !== undefined && typeof clipValue.loop !== "boolean") {
            issues.push({ path: `${dirPath}.loop`, message: "Clip loop must be a boolean." });
          }
        } else {
          issues.push({
            path: dirPath,
            message: "Direction entry must be a frame array or { frames: [...] } clip object.",
          });
          continue;
        }

        const frameList = frames as FrameRef[];
        if (frameList.length === 0) {
          issues.push({ path: dirPath, message: "Direction clip must contain at least one frame." });
        } else {
          frameList.forEach((f, idx) => validateFrameRef(f, `${dirPath}[${idx}]`, issues));
        }
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Throws a descriptive Error if a CharacterConfig fails runtime validation.
 */
export function assertValidCharacterConfig(config: unknown): asserts config is CharacterConfig {
  const result = validateCharacterConfig(config);
  if (!result.valid) {
    const details = result.issues.map((i) => `- ${i.path || "root"}: ${i.message}`).join("\n");
    throw new Error(`Invalid CursorCritters character configuration:\n${details}`);
  }
}
