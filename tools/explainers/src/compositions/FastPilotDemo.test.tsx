import { readFileSync } from "node:fs";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { describe, expect, it } from "vitest";
import type { Manifest, Scene } from "../manifest";
import { type Tokens, readTokens } from "../tokens";
import { FastPilotDemo } from "./FastPilotDemo";
import { EXPLAINERS, NarrationLabel, labelOpacity } from "./parts";

const tokens: Tokens = readTokens(
  readFileSync(new URL("../../../../src/styles/tokens.css", import.meta.url), "utf8"),
);
const scene: Scene = {
  name: "01-open",
  kind: "footage",
  start: 0,
  end: 6,
  done: null,
  audio: "01.wav",
  seconds: 7.5,
  text: "spoken",
  caption: "shown",
};
const manifest: Manifest = {
  version: 1,
  narration: "ai-generated",
  recorded: "2026-11-28",
  url: "https://example.test",
  video: "v.webm",
  scenes: [
    scene,
    { ...scene, name: "04b-corpus", kind: "explainer", start: null, end: null },
    { ...scene, name: "05-retrieval", kind: "explainer", start: null, end: null },
    { ...scene, name: "05b-quality", kind: "explainer", start: null, end: null },
  ],
};

function elementsIn(node: ReactNode): ReactElement[] {
  const found: ReactElement[] = [];
  Children.forEach(node, (child) => {
    if (isValidElement(child)) found.push(child as ReactElement);
  });
  return found;
}

function contains(node: ReactNode, type: unknown): boolean {
  return elementsIn(node).some(
    (el) => el.type === type || contains((el.props as { children?: ReactNode }).children, type),
  );
}

describe("FastPilotDemo", () => {
  const root = FastPilotDemo({ manifest, tokens }) as ReactElement<{ children: ReactNode }>;
  it("is an AbsoluteFill", () => {
    expect(root.type).toBe(AbsoluteFill);
  });
  it("has the AI narration label as a direct child of the root", () => {
    const label = elementsIn(root.props.children).find((el) => el.type === NarrationLabel);
    expect(label).toBeDefined();
    expect((label!.props as { text: string }).text).toBe("Narration is AI-generated");
  });
  it("keeps the label out of every Sequence, so its timing does not depend on the scenes", () => {
    const sequences = elementsIn(root.props.children).filter((el) => el.type === Sequence);
    expect(sequences).toHaveLength(manifest.scenes.length);
    for (const s of sequences) expect(contains(s, NarrationLabel)).toBe(false);
  });
  it("has an explainer scene for every explainer in the manifest", () => {
    for (const s of manifest.scenes.filter((x) => x.kind === "explainer")) {
      expect(EXPLAINERS[s.name], s.name).toBeDefined();
    }
  });
  describe("label timing", () => {
    const total = 4056;
    const fps = 30;
    it("is visible at frame 0 and on the last frame", () => {
      expect(labelOpacity(0, total, fps)).toBe(1);
      expect(labelOpacity(total - 1, total, fps)).toBe(1);
    });
    it("is visible through the first 4.7 s and the last 4.7 s", () => {
      expect(labelOpacity(Math.round(4.7 * fps), total, fps)).toBe(1);
      expect(labelOpacity(total - Math.round(4.7 * fps), total, fps)).toBe(1);
    });
    it("is hidden in the middle", () => {
      expect(labelOpacity(Math.floor(total / 2), total, fps)).toBe(0);
      expect(labelOpacity(5 * fps, total, fps)).toBe(0);
      expect(labelOpacity(total - 5 * fps - 1, total, fps)).toBe(0);
    });
    it("fades over about 0.3 s", () => {
      const half = labelOpacity(Math.round(4.85 * fps), total, fps);
      expect(half).toBeGreaterThan(0);
      expect(half).toBeLessThan(1);
    });
    it("follows the total length, not fixed frames", () => {
      expect(labelOpacity(2000, 4000 + 20, fps)).toBe(0);
      expect(labelOpacity(2000, 2100, fps)).toBe(1);
    });
  });
});
