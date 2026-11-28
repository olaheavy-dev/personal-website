import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { describe, expect, it } from "vitest";
import type { Manifest, Scene } from "../manifest";
import type { Tokens } from "../tokens";
import { FastPilotDemo } from "./FastPilotDemo";
import { EXPLAINERS, NarrationLabel } from "./parts";

const tokens: Tokens = { paper: "#fff", ink: "#000", lilac: "#a", teal: "#b", tealText: "#c" };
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
  it("keeps the label out of every Sequence, so it shows on every frame", () => {
    const sequences = elementsIn(root.props.children).filter((el) => el.type === Sequence);
    expect(sequences).toHaveLength(manifest.scenes.length);
    for (const s of sequences) expect(contains(s, NarrationLabel)).toBe(false);
  });
  it("has an explainer scene for every explainer in the manifest", () => {
    for (const s of manifest.scenes.filter((x) => x.kind === "explainer")) {
      expect(EXPLAINERS[s.name], s.name).toBeDefined();
    }
  });
});
