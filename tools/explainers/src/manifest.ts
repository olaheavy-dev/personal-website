// The manifest written by the FastPilot demo recorder (part A). Footage scenes carry times in the
// recording; explainer scenes have start, end and done set to null.
export type Scene = {
  name: string;
  kind: "footage" | "explainer";
  start: number | null;
  end: number | null;
  /** When the page showed the scene finished, so a long wait after the line ends can be sped up. */
  done: number | null;
  audio: string;
  seconds: number;
  /** What is spoken. */
  text: string;
  /** What to show on screen. It can differ from the spoken text, for example a web address. */
  caption: string;
};

export type Manifest = {
  version: 1;
  narration: "ai-generated";
  recorded: string;
  url: string;
  video: string;
  scenes: Scene[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(obj: Record<string, unknown>, field: string, where: string): string {
  const v = obj[field];
  if (typeof v !== "string") throw new Error(`${where}: "${field}" must be a string`);
  return v;
}

function num(obj: Record<string, unknown>, field: string, where: string): number {
  const v = obj[field];
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${where}: "${field}" must be a number`);
  return v;
}

function numOrNull(obj: Record<string, unknown>, field: string, where: string): number | null {
  const v = obj[field];
  if (v === null) return null;
  return num(obj, field, where);
}

function loadScene(raw: unknown, index: number, files: Set<string>): Scene {
  const label = isRecord(raw) && typeof raw.name === "string" ? `scene "${raw.name}"` : `scene #${index + 1}`;
  if (!isRecord(raw)) throw new Error(`${label}: must be an object`);
  const name = str(raw, "name", label);
  const kind = raw.kind;
  if (kind !== "footage" && kind !== "explainer") {
    throw new Error(`${label}: "kind" must be "footage" or "explainer"`);
  }
  const scene: Scene = {
    name,
    kind,
    start: numOrNull(raw, "start", label),
    end: numOrNull(raw, "end", label),
    done: numOrNull(raw, "done", label),
    audio: str(raw, "audio", label),
    seconds: num(raw, "seconds", label),
    text: str(raw, "text", label),
    caption: str(raw, "caption", label),
  };
  if (kind === "footage" && (scene.start === null || scene.end === null)) {
    throw new Error(`${label}: a footage scene needs "start" and "end" times`);
  }
  if (!files.has(scene.audio)) {
    throw new Error(`${label}: audio file "${scene.audio}" is missing`);
  }
  return scene;
}

/** Checks a parsed manifest and the audio files on disk. Throws an Error naming the scene or field. */
export function loadManifest(json: unknown, files: Set<string>): Manifest {
  if (!isRecord(json)) throw new Error("manifest: must be an object");
  if (json.version !== 1)
    throw new Error(`manifest: unsupported version ${String(json.version)}, expected 1`);
  if (json.narration !== "ai-generated") throw new Error('manifest: "narration" must be "ai-generated"');
  if (!Array.isArray(json.scenes)) throw new Error('manifest: "scenes" must be a list');
  return {
    version: 1,
    narration: "ai-generated",
    recorded: str(json, "recorded", "manifest"),
    url: str(json, "url", "manifest"),
    video: str(json, "video", "manifest"),
    scenes: json.scenes.map((s, i) => loadScene(s, i, files)),
  };
}

/** Captions always come from `caption`, never from the spoken `text`. */
export function sceneCaption(scene: Scene): string {
  return scene.caption;
}
