// Makes the film's sound effects from plain waves and noise, so no recorded sound and no licence is needed.
// Writes one WAV file for each effect into public/film/effects/ (git-ignored).
// Run with: pnpm --filter explainers make-effects
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EFFECTS, type Effect } from "../src/film/sound.ts";

const RATE = 48_000;
const sine = (hz: number, t: number) => Math.sin(2 * Math.PI * hz * t);

/** The same noise on every run, so the file never changes by itself. */
function noise(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return s / 2_147_483_648 - 1;
  };
}

/** Noise through a filter whose pitch follows `hz`: a soft rush of air. */
function air(seconds: number, hz: (x: number) => number, level: (x: number) => number): number[] {
  const next = noise(7);
  let low = 0;
  let band = 0;
  return Array.from({ length: Math.round(seconds * RATE) }, (_, i) => {
    const x = i / (seconds * RATE);
    const f = 2 * Math.sin((Math.PI * hz(x)) / RATE);
    low += f * band;
    band += f * (next() - low - 0.9 * band);
    return band * level(x);
  });
}

/** Notes with a soft start that die away. Each note is [start, pitch, how fast it dies]. */
function notes(seconds: number, list: [number, number, number][], colour = 0.25): number[] {
  return Array.from({ length: Math.round(seconds * RATE) }, (_, i) => {
    const t = i / RATE;
    return list.reduce((sum, [from, hz, die]) => {
      const u = t - from;
      if (u < 0) return sum;
      return sum + Math.min(1, u / 0.004) * Math.exp(-die * u) * (sine(hz, u) + colour * sine(hz * 2, u));
    }, 0);
  });
}

const SOUNDS: Record<Effect, () => number[]> = {
  pop: () =>
    Array.from({ length: 0.16 * RATE }, (_, i) => {
      const t = i / RATE;
      // The pitch rises fast, like a bubble.
      return Math.min(1, t / 0.003) * Math.exp(-30 * t) * Math.sin(2 * Math.PI * (380 * t + 1700 * t * t));
    }),
  whoosh: () =>
    air(
      0.7,
      (x) => 350 + 1900 * Math.sin(Math.PI * x),
      (x) => Math.sin(Math.PI * x) ** 2,
    ),
  sweep: () =>
    air(
      0.95,
      (x) => 900 + 3200 * x,
      (x) => Math.sin(Math.PI * x) ** 1.5,
    ),
  click: () =>
    notes(0.09, [
      [0, 1500, 75],
      [0.012, 2300, 110],
    ]),
  error: () =>
    notes(
      0.6,
      [
        [0, 233, 9],
        [0.13, 175, 7],
      ],
      0.5,
    ),
  success: () =>
    notes(0.9, [
      [0, 659, 7],
      [0.1, 988, 5],
    ]),
};

function wav(samples: readonly number[]): Buffer {
  const peak = Math.max(...samples.map(Math.abs));
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => {
    // The last hundredth of a second fades out, so nothing ends in a click.
    const tail = Math.min(1, (samples.length - 1 - i) / (RATE * 0.01));
    data.writeInt16LE(Math.round((s / peak) * tail * 0.7 * 32_767), 44 + i * 2);
  });
  return data;
}

const to = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "film", "effects");
mkdirSync(to, { recursive: true });
for (const name of EFFECTS) writeFileSync(join(to, `${name}.wav`), wav(SOUNDS[name]()));
console.log(`Made ${EFFECTS.length} effects in ${to}`);
