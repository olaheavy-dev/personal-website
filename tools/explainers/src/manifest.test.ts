import { describe, expect, it } from "vitest";
import { loadManifest, sceneCaption, type Scene } from "./manifest";

const footage = {
  name: "01-open",
  kind: "footage",
  start: 0.46,
  end: 17.07,
  done: 2.26,
  audio: "01-open.wav",
  seconds: 16.61,
  text: "Visit fastpilot dot olaheavy dot dev.",
  caption: "fastpilot.olaheavy.dev",
};
const explainer = {
  ...footage,
  name: "02-how",
  kind: "explainer",
  start: null,
  end: null,
  done: null,
  audio: "02-how.wav",
};

function manifest(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    narration: "ai-generated",
    recorded: "2026-11-28",
    url: "https://fastpilot.olaheavy.dev",
    video: "walkthrough.webm",
    scenes: [footage, explainer],
    ...overrides,
  };
}
const files = new Set(["01-open.wav", "02-how.wav"]);

describe("loadManifest", () => {
  it("accepts a valid manifest, with null times on an explainer scene", () => {
    const m = loadManifest(manifest(), files);
    expect(m.scenes).toHaveLength(2);
    expect(m.scenes[1]?.start).toBeNull();
  });

  it("rejects version 2", () => {
    expect(() => loadManifest(manifest({ version: 2 }), files)).toThrow(/version/);
  });

  it("rejects a footage scene with start null and names the scene", () => {
    const bad = manifest({ scenes: [{ ...footage, start: null }] });
    expect(() => loadManifest(bad, files)).toThrow(/01-open/);
  });

  it("rejects a missing audio file and names the scene", () => {
    expect(() => loadManifest(manifest(), new Set(["01-open.wav"]))).toThrow(/02-how.*02-how\.wav/);
  });

  it("rejects input that is not an object", () => {
    expect(() => loadManifest("nope", files)).toThrow(/manifest/);
  });

  it("rejects a scene with a missing caption and names the scene and field", () => {
    const noCaption: Record<string, unknown> = { ...footage };
    delete noCaption.caption;
    expect(() => loadManifest(manifest({ scenes: [noCaption] }), files)).toThrow(/01-open.*caption/);
  });
});

describe("sceneCaption", () => {
  it("returns the caption, never the spoken text", () => {
    const scene: Scene = {
      ...(footage as Scene),
      text: "fastpilot dot olaheavy dot dev",
      caption: "fastpilot.olaheavy.dev",
    };
    expect(sceneCaption(scene)).toBe("fastpilot.olaheavy.dev");
    expect(sceneCaption(scene)).not.toBe(scene.text);
  });
});
