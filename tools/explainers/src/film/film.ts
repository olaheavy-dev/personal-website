// The film's inputs, made by FastPilot's tools/demo/film_take.py, and its timing. All times are in seconds.
import { wordTimes } from "./words.ts";

export type Sentence = { text: string; from: number; to: number };
export type FilmScene = {
  name: string;
  audio: string;
  seconds: number;
  text_sha: string;
  sentences: Sentence[];
};
export type Take = { video: string; send: number; sent: number; edited: number; ran: number; end: number };
export type Film = {
  version: number;
  recorded: string;
  scenes: FilmScene[];
  agent: {
    code: string;
    stdout: string;
    exit_code: number;
    failed: { code: string; exit_code: number; stderr: string };
  };
  take: Take;
};

/** Every scene opens with a short breath before its voice line. */
export const LEAD = 0.35;
/** What a scene lasts beyond its voice line, breath included. The last scenes need time to be read. */
export const sceneGap = (name: string): number =>
  name === "07-playground" ? 2.6 : name === "08-close" ? 3 : 1.15;

/** What the voice recorder wrote beside the WAV files (audio/durations.json). */
export type Voice = Record<string, Pick<FilmScene, "seconds" | "sentences" | "text_sha"> | undefined>;

/** Checks film.json against the files on disk and the voice that is really there. */
export function loadFilm(json: unknown, files: ReadonlySet<string>, voice: Voice): Film {
  const film = json as Film;
  if (film?.version !== 1 || !Array.isArray(film.scenes)) throw new Error("film.json: not a version 1 film");
  const key = (v: Voice[string]) =>
    v && JSON.stringify([v.seconds, v.text_sha, v.sentences.map((s) => [s.text, s.from, s.to])]);
  for (const s of film.scenes) {
    if (!files.has(s.audio)) throw new Error(`scene ${s.name}: ${s.audio} is missing`);
    if (key(s) !== key(voice[s.name]))
      throw new Error(
        `scene ${s.name}: the voice changed since film.json was written. Run film_take write again`,
      );
  }
  if (!files.has(film.take.video)) throw new Error(`the recording ${film.take.video} is missing`);
  return film;
}

export type Slot = { name: string; from: number; frames: number };

export function filmTimeline(film: Pick<Film, "scenes">, fps: number, gap = sceneGap): Slot[] {
  let from = 0;
  return film.scenes.map((s) => {
    const slot = { name: s.name, from, frames: Math.ceil((s.seconds + gap(s.name)) * fps - 1e-6) };
    from += slot.frames;
    return slot;
  });
}

/** When sentence `i` starts, in scene time. */
export function cueAt(sentences: readonly Sentence[], i: number, lead = LEAD): number {
  return sentences[i]!.from + lead;
}

/** When a word is spoken, in scene time. The times inside a sentence are estimates (see wordTimes). */
export function wordAt(sentences: readonly Sentence[], word: string, lead = LEAD): number {
  const bare = (w: string) => w.toLowerCase().replace(/[^\w']/g, "");
  const found = sentences.flatMap(wordTimes).find((w) => bare(w.word) === bare(word));
  if (!found) throw new Error(`"${word}" is not spoken in this scene`);
  return found.from + lead;
}

/** When the pointer presses "Send to Playground" in scene 7. */
export const SEND_CLICK = 1.15;

/** When each of the six tabs opens in scene 1. */
export function questionTabs(sentences: readonly Sentence[]): number[] {
  const [simple, scattered] = [cueAt(sentences, 1), cueAt(sentences, 2)];
  return [1.9, 3.0, simple + 0.35, scattered, scattered + 0.16, scattered + 0.32];
}

/** When the pilot lands at each of the three places in scene 2. */
export function landings(sentences: readonly Sentence[]): number[] {
  return [cueAt(sentences, 0) + 0.5, cueAt(sentences, 1) + 0.75, cueAt(sentences, 3) + 0.7];
}

/** The lines of real code around the one that holds `focus`, without comments and blank lines, cut to fit. */
export function fitCode(code: string, focus: string, cols: number, rows: number): string[] {
  const lines = code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
  const at = lines.findIndex((l) => l.includes(focus));
  if (at < 0) throw new Error(`"${focus}" is not in the code`);
  const start = Math.max(0, Math.min(at - Math.floor((rows - 1) / 2), lines.length - rows));
  const chosen = lines.slice(start, start + rows);
  const indent = Math.min(...chosen.map((l) => l.length - l.trimStart().length));
  return chosen.map((l) => l.slice(indent)).map((l) => (l.length > cols ? `${l.slice(0, cols - 1)}…` : l));
}

/** The Agent's printed results in short: "Valid: 200 {...}" becomes "Valid: 200". */
export function printed(stdout: string): string {
  return stdout
    .split("\n")
    .map((l) => /^(\w+: \d+)/.exec(l)?.[1])
    .filter(Boolean)
    .join("   ");
}

type Marks = Record<"send" | "sent" | "edited" | "ran", number>;

/** Which moment of the recording to show. `at` says when each of its marks falls in the scene. */
export function takeTime(t: number, take: Take, at: Marks): number {
  const names = ["send", "sent", "edited", "ran"] as const;
  const last = take.end - 1 / 30;
  if (t <= at.send) return take.send;
  for (let i = 1; i < names.length; i += 1) {
    const a = names[i - 1]!;
    const b = names[i]!;
    if (t <= at[b]) return take[a] + ((take[b] - take[a]) * (t - at[a])) / (at[b] - at[a]);
  }
  return Math.min(last, take.ran + (t - at.ran));
}
