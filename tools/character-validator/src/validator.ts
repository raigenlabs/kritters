import fs from "node:fs";
import path from "node:path";
import {
  extractFrameRect,
  validateCharacterConfig,
  type CharacterConfig,
  type FrameRef,
} from "cursor-critters";

export interface CharacterDirectoryResult {
  readonly directory: string;
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/**
 * Reads width and height from a PNG file's IHDR chunk.
 */
export function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`"${filePath}" is not a valid PNG file.`);
  }
  const chunkType = buf.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    throw new Error(`"${filePath}" is missing an IHDR header chunk.`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

/**
 * Reads width and height from a GIF87a/GIF89a file's logical screen descriptor.
 */
export function readGifDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const header = buf.subarray(0, 6).toString("ascii");
  if (buf.length < 10 || (header !== "GIF87a" && header !== "GIF89a")) {
    throw new Error(`"${filePath}" is not a valid GIF file.`);
  }
  const width = buf.readUInt16LE(6);
  const height = buf.readUInt16LE(8);
  return { width, height };
}

/**
 * Validates a character directory containing `character.json` and its sprite asset.
 */
export function validateCharacterDirectory(dirPath: string): CharacterDirectoryResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const configPath = path.join(dirPath, "character.json");

  if (!fs.existsSync(configPath)) {
    return {
      directory: dirPath,
      valid: false,
      errors: [`Missing character.json in "${dirPath}".`],
      warnings,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (err) {
    return {
      directory: dirPath,
      valid: false,
      errors: [`Invalid JSON in "${configPath}": ${err instanceof Error ? err.message : String(err)}`],
      warnings,
    };
  }

  const schemaResult = validateCharacterConfig(parsed);
  if (!schemaResult.valid) {
    for (const issue of schemaResult.issues) {
      errors.push(`${issue.path || "root"}: ${issue.message}`);
    }
    return { directory: dirPath, valid: false, errors, warnings };
  }

  const config = parsed as CharacterConfig;

  if (!config.license) {
    warnings.push("Missing recommended `license` field (e.g. CC0-1.0, MIT).");
  }

  if (!config.spriteUrl.startsWith("data:")) {
    const spritePath = path.resolve(dirPath, config.spriteUrl);
    if (!fs.existsSync(spritePath)) {
      errors.push(`Sprite file not found at "${spritePath}".`);
      return { directory: dirPath, valid: false, errors, warnings };
    }

    const lowerSprite = spritePath.toLowerCase();
    if (lowerSprite.endsWith(".png") || lowerSprite.endsWith(".gif")) {
      try {
        const dims = lowerSprite.endsWith(".png")
          ? readPngDimensions(spritePath)
          : readGifDimensions(spritePath);
        for (const [animName, anim] of Object.entries(config.animations)) {
          for (const [dirKey, entry] of Object.entries(anim.directions)) {
            if (!entry) continue;
            const frames: readonly FrameRef[] = Array.isArray(entry)
              ? entry
              : (entry as { frames: readonly FrameRef[] }).frames;
            frames.forEach((frame, idx) => {
              const rect = extractFrameRect(config, frame, false, dims.width);
              if (rect.sx + rect.sw > dims.width || rect.sy + rect.sh > dims.height) {
                errors.push(
                  `Frame ${animName}.${dirKey}[${idx}] (${rect.sx},${rect.sy} ${rect.sw}x${rect.sh}) exceeds sprite bounds (${dims.width}x${dims.height}).`,
                );
              }
            });
          }
        }
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    }
  }

  return {
    directory: dirPath,
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates all character directories under `assetsDir`.
 */
export function validateAllCharacters(assetsDir: string): CharacterDirectoryResult[] {
  if (!fs.existsSync(assetsDir)) {
    return [];
  }

  const entries = fs.readdirSync(assetsDir, { withFileTypes: true });
  const results: CharacterDirectoryResult[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(assetsDir, entry.name);
    results.push(validateCharacterDirectory(fullPath));
  }

  return results;
}
