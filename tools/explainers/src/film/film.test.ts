import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { cueAt, filmTimeline, fitCode, loadFilm, printed, takeTime, wordAt } from "./film";
import { ANSWER_PARTS, SOURCES } from "./sources";

const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const scene = (name: string, seconds: number, texts = ["One.", "Two."]) => ({
  name,
  audio: `${name}.wav`,
  seconds,
  text_sha: hash(texts.join("\n\n")),
  sentences: texts.map((text, i) => ({ text, from: i, to: i + 0.9 })),
});
const take = { video: "playground.webm", send: 30, sent: 34, edited: 37, ran: 39, end: 42 };
const raw = () => ({
  version: 1,
  recorded: "2026-12-29",
  scenes: [scene("01-question", 2), scene("02-places", 3)],
  agent: { code: "ok", stdout: "", exit_code: 0, failed: { code: "bad", exit_code: 1, stderr: "E" } },
  take,
});
const voice = () =>
  Object.fromEntries(
    raw().scenes.map(({ name, seconds, sentences, text_sha }) => [name, { seconds, sentences, text_sha }]),
  );
const files = new Set(["01-question.wav", "02-places.wav", "playground.webm"]);

describe("loadFilm", () => {
  it("accepts the recorder's file", () => {
    expect(loadFilm(raw(), files, voice()).scenes).toHaveLength(2);
  });
  it("refuses a voice that was recorded again after film.json was written", () => {
    const again = structuredClone(voice());
    again["02-places"]!.seconds = 3.4;
    expect(() => loadFilm(raw(), files, again)).toThrow(/02-places.*film_take write/);
    const words = structuredClone(voice());
    words["01-question"]!.sentences[0]!.text = "Uno.";
    expect(() => loadFilm(raw(), files, words)).toThrow(/01-question/);
    expect(() => loadFilm(raw(), files, {})).toThrow(/01-question/);
  });
  it("refuses a voice line whose words changed", () => {
    const stale = raw();
    stale.scenes[1]!.sentences[0]!.text = "Uno.";
    expect(() => loadFilm(stale, files, voice())).toThrow(/02-places.*changed/);
  });
  it("names a missing audio file", () => {
    expect(() => loadFilm(raw(), new Set(["playground.webm"]), voice())).toThrow(/01-question\.wav/);
  });
  it("names a missing recording", () => {
    expect(() => loadFilm(raw(), new Set(["01-question.wav", "02-places.wav"]), voice())).toThrow(
      /playground\.webm/,
    );
  });
});

describe("filmTimeline", () => {
  it("starts each scene where the last one ends", () => {
    const t = filmTimeline(raw(), 30, () => 0.4);
    expect(t.map((s) => [s.from, s.frames])).toEqual([
      [0, 72],
      [72, 102],
    ]);
  });
});

describe("cues", () => {
  const s = [
    { text: "By meaning and by keyword.", from: 1, to: 3 },
    { text: "Two.", from: 4, to: 5 },
  ];
  it("gives a sentence's start in scene time", () => {
    expect(cueAt(s, 1, 0.35)).toBeCloseTo(4.35);
  });
  it("finds a spoken word, whatever its punctuation", () => {
    expect(wordAt(s, "meaning", 0)).toBeGreaterThan(1);
    expect(wordAt(s, "keyword", 0)).toBeGreaterThan(wordAt(s, "meaning", 0));
  });
  it("refuses a word that is not spoken", () => {
    expect(() => wordAt(s, "exact", 0)).toThrow(/exact/);
  });
});

describe("fitCode", () => {
  const code = [
    "import a",
    "def f():",
    "    # a comment",
    "    first = 1",
    "",
    "    total += len(message.get('body', b''))",
    "    return total",
    "end = 1",
  ].join("\n");
  it("keeps the lines around the one that matters, without comments, blanks or shared indent", () => {
    expect(fitCode(code, "total +=", 60, 3)).toEqual([
      "first = 1",
      "total += len(message.get('body', b''))",
      "return total",
    ]);
  });
  it("cuts a long line at the edge", () => {
    const [, line] = fitCode(code, "total +=", 12, 3);
    expect(line).toBe("total += le…");
    expect(line).toHaveLength(12);
  });
  it("refuses a line that is not in the code", () => {
    expect(() => fitCode(code, "nope", 12, 3)).toThrow(/nope/);
  });
});

describe("takeTime", () => {
  it("moves through the recording's marks in step with the scene", () => {
    const at = { send: 0.5, sent: 1.5, edited: 3, ran: 4 };
    expect(takeTime(0.5, take, at)).toBeCloseTo(30);
    expect(takeTime(1.5, take, at)).toBeCloseTo(34);
    expect(takeTime(4, take, at)).toBeCloseTo(39);
  });
  it("holds the last frame and never runs past the end", () => {
    expect(takeTime(99, take, { send: 0, sent: 1, edited: 2, ran: 3 })).toBeCloseTo(42 - 1 / 30);
  });
});

it("shortens what the Agent's program printed", () => {
  expect(printed("Valid: 200 {'received_bytes': 64}\nOversized: 413 {'detail': 'x'}\n")).toBe(
    "Valid: 200   Oversized: 413",
  );
});

it("cites the sources that the live answer cites", () => {
  expect(ANSWER_PARTS.map((p) => [p.n, p.name])).toEqual([
    [1, "UploadFile"],
    [2, "max_body_size"],
    [5, "copyfileobj"],
  ]);
  expect(SOURCES).toHaveLength(10);
  for (const p of ANSWER_PARTS)
    expect(SOURCES[p.n - 1]).toMatchObject({ n: p.n, title: p.title.join(" "), from: p.from });
});
