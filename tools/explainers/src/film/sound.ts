// The film's sound: how loud the music plays, and when each effect is heard. All times are in film seconds.
import { type Film, LEAD, SEND_CLICK, cueAt, filmTimeline, landings, questionTabs, wordAt } from "./film.ts";

type Span = { from: number; to: number };

const UNDER_VOICE = 0.08;
const ALONE = 0.22;
/** Seconds that the music takes to move between its two levels. */
const MOVE = 0.3;
const FADE_IN = 0.4;
const FADE_OUT = 1.6;

const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** When each sentence is spoken. */
export function filmSpeech(film: Pick<Film, "scenes">, fps: number): Span[] {
  const slots = filmTimeline(film, fps);
  return film.scenes.flatMap((s, i) => {
    const start = slots[i]!.from / fps + LEAD;
    return s.sentences.map((x) => ({ from: start + x.from, to: start + x.to }));
  });
}

/** Quiet under the voice, louder in the gaps, silent at both ends of the film. */
export function musicVolume(t: number, speech: readonly Span[], end: number): number {
  // The music is already down when a sentence starts. It stays down in a short breath between two sentences.
  const away = Math.min(...speech.map((s) => (t < s.from ? s.from - t : t > s.to ? t - s.to : 0)));
  const before = speech.findLast((s) => s.to <= t);
  const after = speech.find((s) => s.from >= t);
  const breath = before && after ? after.from - before.to : Infinity;
  const level = breath < 3 * MOVE ? UNDER_VOICE : UNDER_VOICE + (ALONE - UNDER_VOICE) * clamp(away / MOVE);
  return level * clamp(t / FADE_IN) * clamp((end - t) / FADE_OUT);
}

export const EFFECTS = ["pop", "whoosh", "click", "error", "success", "sweep"] as const;
export type Effect = (typeof EFFECTS)[number];
export type EffectCue = { name: Effect; at: number; volume: number };

/** Every effect in the film. The times come from the same words that move the picture. */
export function effectCues(film: Pick<Film, "scenes">, fps: number): EffectCue[] {
  const slots = filmTimeline(film, fps);
  const cues: EffectCue[] = [];
  const add = (
    scene: string,
    name: Effect,
    volume: number,
    times: (s: Film["scenes"][number]) => number[],
  ) => {
    const i = film.scenes.findIndex((s) => s.name === scene);
    for (const t of times(film.scenes[i]!)) cues.push({ name, at: slots[i]!.from / fps + t, volume });
  };
  // Each scene change: the panels cross during 0.62 seconds, half of it before the cut.
  for (const slot of slots.slice(1)) cues.push({ name: "whoosh", at: slot.from / fps - 0.31, volume: 0.3 });

  add("01-question", "pop", 0.3, (s) => [0.5, ...questionTabs(s.sentences)]);
  add("02-places", "pop", 0.32, (s) => [
    ...landings(s.sentences).map((x) => x + 0.35),
    cueAt(s.sentences, 2) + 0.55,
  ]);
  add("03-library", "pop", 0.25, (s) =>
    ["docs", "example", "GitHub"].map((w) => wordAt(s.sentences, w) - 0.25),
  );
  add("03-library", "sweep", 0.28, (s) => [
    wordAt(s.sentences, "meaning") - 0.45,
    wordAt(s.sentences, "keyword") - 0.2,
  ]);
  add("04-answer", "click", 0.45, (s) => [
    wordAt(s.sentences, "brings") + 0.05,
    wordAt(s.sentences, "the") + 0.17,
    wordAt(s.sentences, "together") + 0.05,
  ]);
  add("05-agent", "pop", 0.25, () => [1.2]);
  add("05-agent", "error", 0.34, (s) => [wordAt(s.sentences, "breaks") - 0.1]);
  add("05-agent", "success", 0.34, (s) => [wordAt(s.sentences, "again") + 0.1]);
  add("06-sealed", "click", 0.4, (s) => ["network", "keys"].map((w) => wordAt(s.sentences, w) + 0.05));
  add("06-sealed", "sweep", 0.3, (s) => [wordAt(s.sentences, "clean-up") + 0.05]);
  add("07-playground", "click", 0.45, (s) => [SEND_CLICK, cueAt(s.sentences, 1) + 1.35]);
  add("07-playground", "success", 0.26, (s) => [wordAt(s.sentences, "see") + 0.25]);
  add("08-close", "pop", 0.25, () => [0.95, 1.17, 1.39]);
  return cues.sort((a, b) => a.at - b.at);
}
