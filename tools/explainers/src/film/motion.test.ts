import { describe, expect, it } from "vitest";
import { noise, pop, ramp, track, track3 } from "./motion";

describe("motion", () => {
  const keys = [
    [0, 1],
    [1, 5],
    [3, 2],
  ] as const;

  it("passes through every key and rests outside them", () => {
    for (const [t, v] of keys) expect(track(t, keys)).toBeCloseTo(v);
    expect(track(-1, keys)).toBe(1);
    expect(track(9, keys)).toBe(2);
  });

  it("never swings past the keys", () => {
    for (let t = 0; t <= 3; t += 0.01) {
      expect(track(t, keys)).toBeLessThanOrEqual(5.0001);
      expect(track(t, keys)).toBeGreaterThanOrEqual(0.9999);
    }
  });

  it("moves each axis on its own", () => {
    expect(
      track3(1, [
        [0, [0, 0, 0]],
        [1, [1, 2, 3]],
      ]),
    ).toEqual([1, 2, 3]);
  });

  it("ramps and pops from 0 to 1", () => {
    expect(ramp(0, 1, 2)).toBe(0);
    expect(ramp(2, 1, 2)).toBe(1);
    expect(pop(1, 1)).toBe(0);
    expect(pop(4, 1)).toBeCloseTo(1);
  });

  it("gives the same noise every time", () => {
    expect(noise(3, 4)).toBe(noise(3, 4));
    expect(noise(3, 4)).not.toBe(noise(4, 3));
  });
});
