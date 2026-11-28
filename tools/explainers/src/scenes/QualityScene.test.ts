import { describe, expect, it } from "vitest";
import { QUALITY_LABELS, QUALITY_WEIGHTS, qualityFrames } from "./QualityScene";

const dash = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]|\\s-\\s`);

describe("QualityScene", () => {
  it("lasts ceil(seconds * fps) frames", () => {
    expect(qualityFrames({ seconds: 8.1 }, 30)).toBe(243);
  });
  it("has no dash between words in any label", () => {
    for (const label of Object.values(QUALITY_LABELS).flat()) expect(label).not.toMatch(dash);
  });
  it("has one weight per step", () => {
    expect(QUALITY_WEIGHTS).toHaveLength(QUALITY_LABELS.steps.length);
  });
  it("states the sourced figure", () => {
    expect(QUALITY_LABELS.result).toBe("95%");
    expect(QUALITY_LABELS.resultSub).toBe("of claims backed by sources");
  });
});
