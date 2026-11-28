// Copies what the scenes need into tools/explainers/public/ (git-ignored): the site colours, read from
// src/styles/tokens.css, and the font files the site serves, read from its built CSS in .next.
// Run `pnpm build` in the repository root first. Run with: pnpm --filter explainers prepare-assets
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fontCss, parseFontFaces } from "../src/fonts.ts";
import { readTokens } from "../src/tokens.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");
const pub = join(here, "..", "public");
const wantedFamilies = new Set(["Bricolage Grotesque", "Geist", "Geist Mono"]);

mkdirSync(join(pub, "fonts"), { recursive: true });
writeFileSync(
  join(pub, "tokens.json"),
  JSON.stringify(readTokens(readFileSync(join(repo, "src/styles/tokens.css"), "utf8")), null, 2),
);

const cssDir = join(repo, ".next/static/chunks");
const css = readdirSync(cssDir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(join(cssDir, f), "utf8"))
  .join("\n");
const faces = parseFontFaces(css).filter((f) => wantedFamilies.has(f.family));
if (new Set(faces.map((f) => f.family)).size !== wantedFamilies.size) {
  throw new Error("Fonts not found in .next. Run `pnpm build` in the repository root first.");
}
for (const f of faces) copyFileSync(join(repo, ".next/static/media", f.file), join(pub, "fonts", f.file));
writeFileSync(join(pub, "fonts/fonts.css"), fontCss(faces));
console.log(`Wrote tokens.json and ${faces.length} font files to ${pub}`);
