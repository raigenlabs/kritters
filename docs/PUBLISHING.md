# Publishing `cursor-critters` to npm

The React library lives in `packages/react` and publishes as `cursor-critters`.
The website (`apps/website`) and validator (`tools/character-validator`) are marked `"private": true` and are excluded from npm.

## Pre-Publish Checklist

1. Verify `cursor-critters` package name availability/ownership on npm:
   ```bash
   npm view cursor-critters
   ```
2. Update `packages/react/package.json` version and `CHANGELOG.md`.
3. Run the full verification suite:
   ```bash
   pnpm install
   pnpm lint
   pnpm test
   pnpm validate:characters
   pnpm --filter cursor-critters build
   ```
4. Inspect the tarball contents before publishing:
   ```bash
   cd packages/react
   npm pack --dry-run
   ```
   Confirm only `dist/`, `README.md`, `LICENSE`, and `package.json` are included.
5. Publish (requires npm authentication):
   ```bash
   npm publish --access public
   ```
