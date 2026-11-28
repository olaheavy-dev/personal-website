import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cut from "../cuts/fastpilot.json";
import type { Manifest, Scene } from "./manifest";
import { cutFrames, cutTimeline, sceneTimeline } from "./timeline";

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
    expect(t[0]).toEqual({ name: "01", from: 0, frames: 225, freezeFrames: 45 });
  });
  it("keeps the whole clip when the clip is longer than the line", () => {
    expect(t[2]).toMatchObject({ frames: 300, freezeFrames: 0 });
  });
  it("lasts as long as the line for an explainer", () => {
    expect(t[1]).toMatchObject({ frames: 120, freezeFrames: 0 });
  });
  it("follows the manifest order with no gaps", () => {
    expect(t.map((e) => e.name)).toEqual(["01", "02", "03"]);
    for (let i = 1; i < t.length; i++) expect(t[i]!.from).toBe(t[i - 1]!.from + t[i - 1]!.frames);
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
  it.skipIf(!existsSync(recorded))("only restates the approved captions of the manifest", () => {
    const m = JSON.parse(readFileSync(recorded, "utf8")) as Manifest;
    const squash = (s: string) => s.replace(/\s+/g, " ");
    for (const pick of cut.picks) {
      const scene = m.scenes.find((s) => s.name === pick.scene);
      expect(scene, pick.scene).toBeDefined();
      expect(squash(scene!.caption)).toContain(squash(pick.caption));
    }
  });
});
