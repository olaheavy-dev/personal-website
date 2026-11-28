import { describe, expect, it } from "vitest";
import { CORPUS_LABELS, CORPUS_WEIGHTS, corpusFrames } from "./CorpusScene";

const dash = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]|\\s-\\s`);

describe("CorpusScene", () => {
  it("lasts ceil(seconds * fps) frames", () => {
    expect(corpusFrames({ seconds: 11.2 }, 30)).toBe(336);
  });
  it("has no dash between words in any label", () => {
    for (const label of Object.values(CORPUS_LABELS).flat()) expect(label).not.toMatch(dash);
  });
  it("has one weight per step", () => {
    expect(CORPUS_WEIGHTS).toHaveLength(CORPUS_LABELS.steps.length);
  });
  it("shows four sources and the sourced numbers", () => {
    expect(CORPUS_LABELS.sources).toHaveLength(4);
    expect(CORPUS_LABELS.documents).toBe("514 documents");
    expect(CORPUS_LABELS.chunks).toBe("Split into about 4,200 chunks");
  });
});
