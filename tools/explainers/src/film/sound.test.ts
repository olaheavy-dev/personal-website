import { expect, it } from "vitest";
import { type Film, filmTimeline } from "./film";
import { effectCues, filmSpeech, musicVolume } from "./sound";

const speech = [
  { from: 2, to: 4 },
  { from: 4.4, to: 6 },
  { from: 9, to: 10 },
];

it("plays the music quietly under the voice and louder between the scenes", () => {
  expect(musicVolume(3, speech, 14)).toBeCloseTo(0.08);
  expect(musicVolume(7.5, speech, 14)).toBeCloseTo(0.22);
});

it("has gone quiet by the first word, and takes 0.3 seconds to do it", () => {
  expect(musicVolume(8.69, speech, 14)).toBeCloseTo(0.22);
  expect(musicVolume(8.85, speech, 14)).toBeCloseTo(0.15);
  expect(musicVolume(9, speech, 14)).toBeCloseTo(0.08);
  expect(musicVolume(10.31, speech, 14)).toBeCloseTo(0.22);
});

it("stays quiet in the short breaths inside a line", () => {
  expect(musicVolume(4.2, speech, 14)).toBeCloseTo(0.08);
});

it("fades in from nothing and ends at nothing", () => {
  expect(musicVolume(0, speech, 14)).toBe(0);
  expect(musicVolume(14, speech, 14)).toBe(0);
  expect(musicVolume(13.5, speech, 14)).toBeLessThan(0.15);
});

const scene = (name: string, words: string) => ({
  name,
  audio: `${name}.wav`,
  seconds: 4,
  text_sha: "",
  sentences: [
    { text: words, from: 0, to: 2 },
    { text: "More.", from: 2, to: 3 },
    { text: "Again.", from: 3, to: 4 },
    { text: "Last.", from: 3.5, to: 4 },
  ],
});
const film = {
  scenes: [
    scene("01-question", "Your app needs uploads."),
    scene("02-places", "One page shows it."),
    scene("03-library", "docs example GitHub into library two meaning keyword"),
    scene("04-answer", "one brings the together check"),
    scene("05-agent", "runs breaks reads error tries again"),
    scene("06-sealed", "network keys clean-up"),
    scene("07-playground", "sends see"),
    scene("08-close", "FastPilot."),
  ],
} as unknown as Film;

it("puts the speech in film time", () => {
  const slots = filmTimeline(film, 30);
  expect(filmSpeech(film, 30)[4]!.from).toBeCloseTo(slots[1]!.from / 30 + 0.35);
});

it("keeps every effect inside the film and in order", () => {
  const slots = filmTimeline(film, 30);
  const end = (slots.at(-1)!.from + slots.at(-1)!.frames) / 30;
  const cues = effectCues(film, 30);
  expect(cues.filter((c) => c.name === "whoosh").length).toBeGreaterThanOrEqual(7);
  expect(cues.filter((c) => c.name === "error")).toHaveLength(1);
  for (const c of cues) expect(c.at >= 0 && c.at < end).toBe(true);
  expect(cues.map((c) => c.at)).toEqual(cues.map((c) => c.at).sort((a, b) => a - b));
});
