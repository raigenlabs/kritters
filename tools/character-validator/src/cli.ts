import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateAllCharacters } from "./validator.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..");
const assetsDir = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.join(repoRoot, "assets", "characters");

const results = validateAllCharacters(assetsDir);

if (results.length === 0) {
  console.log(`No character directories found in ${assetsDir}.`);
  process.exit(0);
}

let hasFailure = false;

for (const result of results) {
  const name = path.basename(result.directory);
  if (result.valid) {
    console.log(`[PASS] ${name}`);
  } else {
    hasFailure = true;
    console.error(`[FAIL] ${name}`);
    for (const err of result.errors) {
      console.error(`  - error: ${err}`);
    }
  }
  for (const warn of result.warnings) {
    console.warn(`  - warn: ${warn}`);
  }
}

if (hasFailure) {
  process.exit(1);
}
