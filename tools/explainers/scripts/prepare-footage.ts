// Copies the FastPilot demo recording (manifest, narration and video) from the FastPilot repository's
// tools/demo/out/ into tools/explainers/public/footage/fastpilot/ (git-ignored), and checks that every
// file the manifest names is there.
// Run with: pnpm --filter explainers prepare-footage <fastpilot-out-dir>
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = process.argv[2];
if (!source) {
  console.error("Usage: pnpm --filter explainers prepare-footage <fastpilot-out-dir>");
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const from = resolve(source);
const to = join(here, "..", "public", "footage", "fastpilot");

const manifest = JSON.parse(readFileSync(join(from, "manifest.json"), "utf8")) as {
  video: string;
  scenes: { audio: string }[];
};
const needed = [
  "manifest.json",
  join("video", manifest.video),
  ...manifest.scenes.map((s) => join("audio", s.audio)),
];
const missing = needed.filter((f) => !existsSync(join(from, f)));
if (missing.length > 0) {
  console.error(`Missing in ${from}: ${missing.join(", ")}`);
  process.exit(1);
}

for (const f of needed) {
  mkdirSync(dirname(join(to, f)), { recursive: true });
  cpSync(join(from, f), join(to, f));
}
console.log(`Copied ${needed.length} files to ${to}`);
