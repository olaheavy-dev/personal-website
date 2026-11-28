import { describe, expect, it } from "vitest";
import { sceneFrames, stepAt } from "./timing";

describe("sceneFrames", () => {
  it("rounds up to a whole frame", () => {
    expect(sceneFrames({ seconds: 9.8 }, 30)).toBe(294);
    expect(sceneFrames({ seconds: 22.15 }, 30)).toBe(665);
  });
});

describe("stepAt", () => {
  it("lights one step at a time, in order, across the scene", () => {
    const weights = [1, 1, 2];
    expect(stepAt(0, 100, weights)).toBe(0);
    expect(stepAt(24, 100, weights)).toBe(0);
    expect(stepAt(25, 100, weights)).toBe(1);
    expect(stepAt(50, 100, weights)).toBe(2);
    expect(stepAt(99, 100, weights)).toBe(2);
    expect(stepAt(500, 100, weights)).toBe(2);
  });
});
