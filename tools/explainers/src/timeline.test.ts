import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cut from "../cuts/fastpilot.json";
import type { Manifest, Scene } from "./manifest";
import { cutFrames, cutTimeline, footageParts, sceneTimeline } from "./timeline";

const base: Scene = {
  name: "x",
  kind: "footage",
  start: 10,
  end: 16,
  done: null,
  audio: "x.wav",
  seconds: 7.5,
  text: "",
  caption: "",
};

const manifest: Manifest = {
  version: 1,
  narration: "ai-generated",
  recorded: "2026-11-28",
  url: "https://example.test",
  video: "v.webm",
  scenes: [
    { ...base, name: "01", start: 0, end: 6, seconds: 7.5 },
    { ...base, name: "02", kind: "explainer", start: null, end: null, seconds: 4 },
    { ...base, name: "03", start: 20, end: 30, seconds: 3 },
  ],
};

describe("sceneTimeline", () => {
  const t = sceneTimeline(manifest, 30);
  it("freezes the last frame when the line is longer than the clip", () => {
    expect(t[0]).toMatchObject({ name: "01", from: 0, frames: 225, freezeFrames: 45, speedFrames: 0 });
  });
  it("speeds up a long wait after the line", () => {
    // 10 s window, 3 s line: 4.5 s at 1x, then 5.5 s sped up at 1.5x.
    expect(t[2]).toMatchObject({ normalFrames: 135, speedRate: 1.5, speedFrames: 110, freezeFrames: 0 });
  });
  it("lasts as long as the line for an explainer", () => {
    expect(t[1]).toMatchObject({ frames: 120, freezeFrames: 0 });
  });
  it("follows the manifest order with no gaps", () => {
    expect(t.map((e) => e.name)).toEqual(["01", "02", "03"]);
    for (let i = 1; i < t.length; i++) expect(t[i]!.from).toBe(t[i - 1]!.from + t[i - 1]!.frames);
  });
});

describe("footageParts", () => {
  const fps = 30;
  it("keeps a sped part of at most 6 s for a 60 s window and a 9.6 s line", () => {
    const p = footageParts({ start: 0, end: 60, seconds: 9.6 }, fps);
    expect(p.normal).toBe(333); // 9.6 s line plus a 1.5 s hold
    expect(p.rate).toBe(8.5); // 48.9 s / 6 s = 8.15, rounded up to the next half step
    expect(p.speed).toBeLessThanOrEqual(6 * fps);
    expect(p.speed).toBe(Math.floor((60 * fps - 333) / 8.5));
    expect(p.freeze).toBe(0);
  });
  it("speeds up everything after the line plus the hold, whatever the page shows", () => {
    const p = footageParts({ start: 10, end: 70, seconds: 5 }, fps);
    expect(p.normal).toBe(Math.ceil(5 * fps) + 45);
  });
  it("never reads media past the end of the window", () => {
    for (const [end, seconds] of [
      [60, 9.6],
      [44, 9.6],
      [9.4, 3],
      [119.3, 5.2],
      [20, 1],
      [33.3, 7.7],
    ] as const) {
      const p = footageParts({ start: 0, end, seconds }, fps);
      const window = Math.round(end * fps);
      expect(p.normal + p.speed * p.rate).toBeLessThanOrEqual(window);
    }
  });
  it("still freezes when the window is shorter than the line", () => {
    const p = footageParts({ start: 0, end: 6, seconds: 7.5 }, fps);
    expect(p).toEqual({ normal: 180, speed: 0, rate: 1, freeze: 45 });
  });
  it("does not speed up a wait of under a second", () => {
    const p = footageParts({ start: 0, end: 11, seconds: 9.6 }, fps);
    expect(p.speed).toBe(0);
    expect(p.normal).toBe(330);
  });
  it("makes the total frames the sum of the parts", () => {
    for (const e of sceneTimeline(manifest, fps)) {
      expect(e.frames).toBe(e.normalFrames + e.speedFrames + e.freezeFrames);
    }
  });
});

describe("the FastPilot cut", () => {
  it("lasts between 15 and 30 seconds", () => {
    const seconds = cutFrames(cut, 30) / 30;
    expect(seconds).toBeGreaterThanOrEqual(15);
    expect(seconds).toBeLessThanOrEqual(30);
  });
  it("has picks end to end", () => {
    const t = cutTimeline(cut, 30);
    for (let i = 1; i < t.length; i++) expect(t[i]!.at).toBe(t[i - 1]!.at + t[i - 1]!.frames);
  });
  const recorded = new URL("../public/footage/fastpilot/manifest.json", import.meta.url);
  // Owner-approved cut captions that are not a quote of the manifest (owner, 28 Nov 2026).
  const ownerApproved = ["Answers cite their sources."];
  it.skipIf(!existsSync(recorded))("only restates the approved captions of the manifest", () => {
    const m = JSON.parse(readFileSync(recorded, "utf8")) as Manifest;
    const squash = (s: string) => s.replace(/\s+/g, " ");
    for (const pick of cut.picks) {
      const scene = m.scenes.find((s) => s.name === pick.scene);
      expect(scene, pick.scene).toBeDefined();
      if (ownerApproved.includes(pick.caption)) continue;
      expect(squash(scene!.caption)).toContain(squash(pick.caption));
    }
  });
});
