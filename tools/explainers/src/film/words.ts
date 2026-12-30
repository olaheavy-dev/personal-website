// Captions in step with the voice. The recorder gives each sentence's real start and end. Inside a sentence the
// time is shared out by word length, with a little more after a comma or colon.
import type { Sentence } from "./film.ts";
import { vttTime } from "../vtt.ts";

export type Word = { word: string; from: number; to: number };
export type Line = { words: Word[]; from: number; to: number };

// Built from char codes so this file holds no dash characters itself (decision 0014).
const DASHES = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`, "g");

export function wordTimes({ text, from, to }: Sentence): Word[] {
  const words = text.replace(DASHES, " ").split(/\s+/).filter(Boolean);
  const weight = words.map((w, i) => w.length + 2 + (/[,:]$/.test(w) && i < words.length - 1 ? 4 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  let used = 0;
  return words.map((word, i) => {
    const start = from + (used / total) * (to - from);
    used += weight[i]!;
    return { word, from: start, to: from + (used / total) * (to - from) };
  });
}

/** Caption lines of even length, so no line holds one short word. A line never joins two sentences. */
export function captionLines(sentences: readonly Sentence[], maxChars = 38): Line[] {
  return sentences.flatMap((s) => {
    const words = wordTimes(s);
    const size = (a: number, b: number) => words.slice(a, b).reduce((n, w) => n + w.word.length + 1, -1);
    // best[i]: the least uneven way to break the words from i on (sum of squared empty space).
    const best: { cost: number; next: number }[] = Array.from({ length: words.length + 1 }, () => ({
      cost: Infinity,
      next: words.length,
    }));
    best[words.length]!.cost = 0;
    for (let i = words.length - 1; i >= 0; i -= 1)
      for (let j = i + 1; j <= words.length && (j === i + 1 || size(i, j) <= maxChars); j += 1) {
        const cost = (maxChars - size(i, j)) ** 2 + best[j]!.cost;
        if (cost < best[i]!.cost) best[i] = { cost, next: j };
      }
    const lines: Line[] = [];
    for (let i = 0; i < words.length; i = best[i]!.next) {
      const part = words.slice(i, best[i]!.next);
      lines.push({ words: part, from: part[0]!.from, to: part.at(-1)!.to });
    }
    return lines;
  });
}

/** The caption file. `start` is when a scene's voice starts in the film. */
export function filmVtt(scenes: readonly { start: number; sentences: readonly Sentence[] }[]): string {
  const cues = scenes.flatMap(({ start, sentences }) =>
    captionLines(sentences).map(
      (l) =>
        `${vttTime(start + l.from)} --> ${vttTime(start + l.to)}\n${l.words.map((w) => w.word).join(" ")}`,
    ),
  );
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}
