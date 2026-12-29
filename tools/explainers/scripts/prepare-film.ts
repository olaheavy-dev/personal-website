// Copies the film's inputs (film.json, the voice and the Playground recording) from the FastPilot repository's
// tools/demo/out/film/ into tools/explainers/public/film/ (git-ignored), checks them, and cuts the recording into
// still frames. Also downloads the music. Stills, because each video frame is then exact whatever order the frames are rendered in.
// Run with: pnpm --filter explainers prepare-film <fastpilot-film-dir>
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFilm } from "../src/film/film.ts";
import { MUSIC } from "../src/film/music.ts";

const source = process.argv[2];
if (!source) {
  console.error("Usage: pnpm --filter explainers prepare-film <fastpilot-film-dir>");
  process.exit(1);
}
const from = resolve(source);
const to = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "film");
const files = new Set([...readdirSync(from), ...readdirSync(join(from, "audio"))]);
const read = (...path: string[]) => JSON.parse(readFileSync(join(from, ...path), "utf8"));
const film = loadFilm(read("film.json"), files, read("audio", "durations.json"));

mkdirSync(join(to, "audio"), { recursive: true });
cpSync(join(from, "film.json"), join(to, "film.json"));
for (const s of film.scenes) cpSync(join(from, "audio", s.audio), join(to, "audio", s.audio));
rmSync(join(to, "take"), { recursive: true, force: true });
mkdirSync(join(to, "take"));
const { send, end, video } = film.take;
execFileSync("ffmpeg", [
  ...["-v", "error", "-ss", String(send), "-i", join(from, video), "-t", String(end - send)],
  ...["-vf", "fps=30", "-q:v", "2", join(to, "take", "%04d.jpg")],
]);
const music = await fetch(MUSIC.file);
if (!music.ok) throw new Error(`${MUSIC.title}: ${MUSIC.file} answered ${music.status}`);
const mp3 = Buffer.from(await music.arrayBuffer());
if (createHash("sha256").update(mp3).digest("hex") !== MUSIC.sha256)
  throw new Error(`${MUSIC.title}: the file at ${MUSIC.file} is not the one that was chosen`);
const raw = join(to, "music-source.mp3");
writeFileSync(raw, mp3);
// One loudness for the music, so the levels in src/film/sound.ts mean the same for any track.
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-i", raw, "-t", "75", "-af", "loudnorm=I=-14:TP=-1.5"],
  ...["-ar", "48000", "-b:a", "192k", join(to, "music.mp3")],
]);
rmSync(raw);
const frames = readdirSync(join(to, "take")).length;
writeFileSync(join(to, "take", "count.txt"), String(frames));
console.log(`Copied ${film.scenes.length} voice lines and ${frames} frames to ${to}`);
