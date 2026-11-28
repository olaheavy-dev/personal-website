// Writes tools/explainers/public/tokens.json (git-ignored): the site colours, read from
// src/styles/tokens.css. The fonts are committed in public/fonts/.
// Run with: pnpm --filter explainers prepare-assets
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readTokens } from "../src/tokens.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");
const pub = join(here, "..", "public");

mkdirSync(pub, { recursive: true });
writeFileSync(
  join(pub, "tokens.json"),
  JSON.stringify(readTokens(readFileSync(join(repo, "src/styles/tokens.css"), "utf8")), null, 2),
);
console.log(`Wrote tokens.json to ${pub}`);
