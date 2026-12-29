// Turns the rendered master (out/fastpilot-film-master.mkv) into the files a page needs: MP4, WebM and a poster.
// Also sets the loudness, then measures it and the MP4's size, and stops if either is outside the film's limits.
// Run by: pnpm --filter explainers render:fastpilot-film
import { execFileSync, spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
const master = join(out, "fastpilot-film-master.mkv");
const file = (end: string) => join(out, `fastpilot-film${end}`);
const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });

const MAX_MB = 15;
// The limiter holds single loud moments down, so the rest can be louder.
const sound = ["-af", "volume=3dB,alimiter=limit=0.8:level=disabled:attack=2:release=60", "-ar", "48000"];
const web = [
  "-pix_fmt",
  "yuv420p",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
  "-colorspace",
  "bt709",
];

ffmpeg(
  ...["-i", master, ...sound, "-c:a", "aac", "-b:a", "160k", ...web],
  ...["-c:v", "libx264", "-preset", "slow", "-crf", "22", "-movflags", "+faststart", file(".mp4")],
);
ffmpeg(
  ...["-i", master, ...sound, "-c:a", "libopus", "-b:a", "112k", ...web],
  ...[
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "32",
    "-b:v",
    "0",
    "-row-mt",
    "1",
    "-tile-columns",
    "2",
    "-cpu-used",
    "3",
  ],
  file(".webm"),
);
// Near the end, where the name and the address are on the screen.
ffmpeg("-sseof", "-1.2", "-i", master, "-frames:v", "1", "-q:v", "3", file("-poster.jpg"));

for (const end of [".mp4", ".webm"]) {
  const log = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", file(end), "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8" },
  ).stderr;
  const summary = log.slice(log.lastIndexOf("Summary:"));
  const loudness = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);
  const mb = statSync(file(end)).size / 1e6;
  console.log(`fastpilot-film${end}: ${mb.toFixed(1)} MB, ${loudness} LUFS, true peak ${peak} dBTP`);
  if (!(Math.abs(loudness + 16) <= 1)) throw new Error("the loudness must be -16 LUFS, give or take 1");
  if (!(peak <= -1)) throw new Error("the true peak must stay at or under -1 dBTP");
  if (end === ".mp4" && mb > MAX_MB) throw new Error(`the MP4 must be ${MAX_MB} MB or less: raise its -crf`);
}
