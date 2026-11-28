// Writes out/fastpilot-demo.vtt: the demo's captions, timed to its timeline.
// Run with: pnpm --filter explainers write-vtt
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildVtt } from "../src/vtt.ts";
import type { Manifest } from "../src/manifest.ts";

const here = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  readFileSync(join(here, "..", "public", "footage", "fastpilot", "manifest.json"), "utf8"),
) as Manifest;
const out = join(here, "..", "out", "fastpilot-demo.vtt");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, buildVtt(manifest, 30));
console.log(`Wrote ${out}`);
