import { describe, expect, it } from "vitest";
import { QUALITY_LABELS, QUALITY_WEIGHTS, qualityFrames } from "./QualityScene";

const dash = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]|\\s-\\s`);

describe("QualityScene", () => {
  it("lasts ceil(seconds * fps) frames", () => {
    expect(qualityFrames({ seconds: 7.48 }, 30)).toBe(225);
  });
  it("has no dash between words in any label", () => {
    for (const label of Object.values(QUALITY_LABELS).flat()) expect(label).not.toMatch(dash);
  });
  it("has one weight per step", () => {
    expect(QUALITY_WEIGHTS).toHaveLength(QUALITY_LABELS.steps.length);
  });
  it("makes no claim beyond the narration", () => {
    const all = Object.values(QUALITY_LABELS).flat().join(" ");
    expect(all).not.toMatch(/every change|each change|\bCI\b|tested on/i);
  });
  it("states the sourced figure", () => {
    expect(QUALITY_LABELS.result).toBe("About 95%");
    expect(QUALITY_LABELS.resultSub).toBe("of claims backed by sources");
  });
});
