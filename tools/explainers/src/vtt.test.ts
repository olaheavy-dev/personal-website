import { describe, expect, it } from "vitest";
import type { Manifest, Scene } from "./manifest";
import { sceneTimeline } from "./timeline";
import { buildVtt, vttTime } from "./vtt";

const EM = String.fromCharCode(0x2014);
const base: Scene = {
  name: "x",
  kind: "footage",
  start: 0,
  end: 6,
  done: null,
  audio: "x.wav",
  seconds: 7.5,
  text: "SPOKEN words that differ",
  caption: "Shown caption one. Then a second sentence, long enough to split into chunks.",
};
const manifest: Manifest = {
  version: 1,
  narration: "ai-generated",
  recorded: "2026-11-28",
  url: "https://example.test",
  video: "v.webm",
  scenes: [
    { ...base, name: "01" },
    {
      ...base,
      name: "02",
      kind: "explainer",
      start: null,
      end: null,
      seconds: 4,
      caption: "An explainer line.",
    },
    { ...base, name: "03", start: 20, end: 30, seconds: 3, caption: `Sped scene ${EM} with a dash` },
  ],
};

const toSeconds = (t: string) => {
  const [h, m, s] = t.split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
};
const vtt = buildVtt(manifest, 30);
const cues = vtt
  .split("\n\n")
  .slice(1)
  .map((block) => {
    const [time, ...text] = block.trim().split("\n");
    const [from, to] = time!.split(" --> ");
    return { from: from!, to: to!, text: text.join("\n") };
  });

describe("vttTime", () => {
  it("formats HH:MM:SS.mmm", () => {
    expect(vttTime(0)).toBe("00:00:00.000");
    expect(vttTime(3725.5)).toBe("01:02:05.500");
  });
});

describe("buildVtt", () => {
  it("starts with the WEBVTT header", () => {
    expect(vtt.startsWith("WEBVTT\n\n")).toBe(true);
  });
  it("writes cue times as HH:MM:SS.mmm", () => {
    for (const c of cues) {
      expect(c.from).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
      expect(c.to).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
    }
  });
  it("keeps cues in order and not overlapping", () => {
    for (let i = 0; i < cues.length; i++) {
      expect(toSeconds(cues[i]!.to)).toBeGreaterThan(toSeconds(cues[i]!.from));
      if (i > 0) expect(toSeconds(cues[i]!.from)).toBeGreaterThanOrEqual(toSeconds(cues[i - 1]!.to));
    }
  });
  it("starts each scene's first cue at the scene start in the timeline", () => {
    const t = sceneTimeline(manifest, 30);
    for (const e of t) {
      expect(
        cues.some((c) => Math.abs(toSeconds(c.from) - e.from / 30) < 0.001),
        e.name,
      ).toBe(true);
    }
  });
  it("takes text from the caption, never the spoken text", () => {
    expect(vtt).toContain("Shown caption one.");
    expect(vtt).not.toContain("SPOKEN");
  });
  it("has no dash between words (decision 0014)", () => {
    expect(vtt).not.toMatch(new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`));
  });
  it("ends before the last scene ends", () => {
    const t = sceneTimeline(manifest, 30);
    const last = t[t.length - 1]!;
    expect(toSeconds(cues[cues.length - 1]!.to)).toBeLessThanOrEqual((last.from + last.frames) / 30 + 0.001);
  });
});
