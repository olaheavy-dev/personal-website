import { describe, expect, it } from "vitest";
import { RUNNER_LABELS, RUNNER_WEIGHTS, runnerFrames } from "./RunnerScene";

// Em dash, horizontal bar, en dash (built from code points so this file has none), or a spaced hyphen.
const dash = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]|\\s-\\s`);

describe("RunnerScene", () => {
  it("lasts ceil(seconds * fps) frames", () => {
    expect(runnerFrames({ seconds: 9.8 }, 30)).toBe(294);
  });
  it("has no dash between words in any label", () => {
    for (const label of Object.values(RUNNER_LABELS).flat()) expect(label).not.toMatch(dash);
  });
  it("has one weight per step", () => {
    expect(RUNNER_WEIGHTS).toHaveLength(RUNNER_LABELS.steps.length);
  });
  it("states only what the wiki supports about the runner", () => {
    expect(RUNNER_LABELS.ownUser).toBe("Runs use separate users");
    expect(RUNNER_LABELS.cleaned).toBe("Leftover files and processes removed");
  });
});
