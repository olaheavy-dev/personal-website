import { describe, expect, it } from "vitest";
import { RETRIEVAL_LABELS, RETRIEVAL_WEIGHTS, retrievalFrames } from "./RetrievalScene";

// Em dash, horizontal bar, en dash (built from code points so this file has none), or a spaced hyphen.
const dash = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]|\\s-\\s`);

describe("RetrievalScene", () => {
  it("lasts ceil(seconds * fps) frames", () => {
    expect(retrievalFrames({ seconds: 9.8 }, 30)).toBe(294);
  });
  it("has no dash between words in any label", () => {
    for (const label of Object.values(RETRIEVAL_LABELS).flat()) expect(label).not.toMatch(dash);
  });
  it("has one weight per step", () => {
    expect(RETRIEVAL_WEIGHTS).toHaveLength(RETRIEVAL_LABELS.steps.length);
  });
});
