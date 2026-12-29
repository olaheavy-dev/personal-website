import { describe, expect, it } from "vitest";
import { captionLines, filmVtt, wordTimes } from "./words";

const dash = String.fromCharCode(0x2014);
const long = {
  text: "FastPilot puts the docs, example code and GitHub threads into one library, and searches it two ways: by meaning and by keyword.",
  from: 1,
  to: 7.84,
};

describe("wordTimes", () => {
  it("covers the sentence with no gap", () => {
    const w = wordTimes(long);
    expect(w[0]!.from).toBe(1);
    expect(w.at(-1)!.to).toBeCloseTo(7.84);
    w.slice(1).forEach((x, i) => expect(x.from).toBeCloseTo(w[i]!.to));
  });
  it("gives a longer word more time", () => {
    const [a, b] = wordTimes({ text: "a discussion", from: 0, to: 1 });
    expect(b!.to - b!.from).toBeGreaterThan(a!.to - a!.from);
  });
  it("never passes a dash to the screen", () => {
    expect(wordTimes({ text: `one ${dash} two`, from: 0, to: 1 }).map((w) => w.word)).toEqual(["one", "two"]);
  });
});

describe("captionLines", () => {
  const lines = captionLines([long, { text: "Two.", from: 8, to: 8.5 }]);
  it("keeps every line to 38 characters and one sentence", () => {
    for (const l of lines) expect(l.words.map((w) => w.word).join(" ").length).toBeLessThanOrEqual(38);
    expect(lines.at(-1)!.words.map((w) => w.word)).toEqual(["Two."]);
  });
  it("leaves no line too short to read", () => {
    for (const l of lines.slice(0, -1)) expect(l.to - l.from).toBeGreaterThanOrEqual(0.8);
  });
});

it("writes a caption file in film time", () => {
  const vtt = filmVtt([{ start: 2, sentences: [{ text: "Hello there.", from: 0, to: 1 }] }]);
  expect(vtt).toBe("WEBVTT\n\n00:00:02.000 --> 00:00:03.000\nHello there.\n");
});
