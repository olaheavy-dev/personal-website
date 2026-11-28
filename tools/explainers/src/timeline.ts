import type { Manifest } from "./manifest";
import { sceneFrames } from "./timing";

export type TimelineEntry = {
  name: string;
  /** The frame the scene starts at. */
  from: number;
  /** How many frames the scene lasts. */
  frames: number;
  /** Frames at the end where the last footage frame is held, because the line is longer than the clip. */
  freezeFrames: number;
  /** Footage only: frames played at normal speed from the start of the window. */
  normalFrames: number;
  /** Footage only: frames the sped up rest of the window lasts in the demo. 0 when nothing is sped up. */
  speedFrames: number;
  /** How many times faster the rest of the window plays. 1 when nothing is sped up. */
  speedRate: number;
};

/** Normal speed is kept this long after the line ends, so the picture can settle. */
export const HOLD_SECONDS = 1.5;
/** The sped up part of a window lasts at most this long. */
export const MAX_SPED_SECONDS = 6;
/** Rates are whole steps of this size, and never below `MIN_RATE`. */
const RATE_STEP = 0.5;
const MIN_RATE = 1.5;

type Parts = { normal: number; speed: number; rate: number; freeze: number };

/**
 * Splits a footage window into a normal part, a sped up part and a held last frame.
 * The normal part lasts until the line ends plus a short hold, or until the page shows it is done
 * (`done`, when that is before the end of the window), whichever is later. The rest plays faster, at a rate
 * that makes it last at most MAX_SPED_SECONDS. If the line is longer than the window, the last frame is held.
 */
export function footageParts(
  scene: { start: number; end: number; done: number | null; seconds: number },
  fps: number,
): Parts {
  const window = windowFrames(scene.start, scene.end, fps);
  const line = Math.ceil(scene.seconds * fps);
  const doneAt =
    scene.done !== null && scene.done < scene.end ? Math.round((scene.done - scene.start) * fps) : 0;
  const normal = Math.min(window, Math.max(line + Math.round(HOLD_SECONDS * fps), doneAt));
  const rest = window - normal;
  if (rest < fps) {
    // Nothing worth speeding up: play the window as it is, and hold the last frame if the line is longer.
    return { normal: window, speed: 0, rate: 1, freeze: Math.max(0, line - window) };
  }
  const exact = rest / (MAX_SPED_SECONDS * fps);
  const rate = Math.max(MIN_RATE, Math.ceil(exact / RATE_STEP) * RATE_STEP);
  return { normal, speed: Math.ceil(rest / rate), rate, freeze: 0 };
}

/**
 * Lays the scenes end to end, in manifest order. A footage scene plays its window, with a long wait after the
 * line sped up (see `footageParts`). If the line is longer than the window, the last frame is held for the
 * difference. An explainer scene lasts as long as its line.
 */
export function sceneTimeline(m: Manifest, fps: number): TimelineEntry[] {
  let from = 0;
  return m.scenes.map((scene) => {
    const line = sceneFrames(scene, fps);
    const parts: Parts =
      scene.kind === "footage"
        ? footageParts({ ...scene, start: scene.start!, end: scene.end! }, fps)
        : { normal: line, speed: 0, rate: 1, freeze: 0 };
    const frames = parts.normal + parts.speed + parts.freeze;
    const entry = {
      name: scene.name,
      from,
      frames,
      freezeFrames: parts.freeze,
      normalFrames: parts.normal,
      speedFrames: parts.speed,
      speedRate: parts.rate,
    };
    from += frames;
    return entry;
  });
}

/** How many frames a stretch of the recording lasts. */
export function windowFrames(start: number, end: number, fps: number): number {
  return Math.round((end - start) * fps);
}

export type CutPick = { scene: string; from: number; to: number; caption: string };
export type Cut = { picks: CutPick[] };

export type CutEntry = CutPick & {
  /** The frame this pick starts at in the cut. */
  at: number;
  frames: number;
};

/** Lays the picks of the website cut end to end. `from` and `to` are seconds, in the recording or in an explainer scene. */
export function cutTimeline(cut: Cut, fps: number): CutEntry[] {
  let at = 0;
  return cut.picks.map((pick) => {
    const frames = windowFrames(pick.from, pick.to, fps);
    const entry = { ...pick, at, frames };
    at += frames;
    return entry;
  });
}

export function cutFrames(cut: Cut, fps: number): number {
  return cutTimeline(cut, fps).reduce((sum, e) => sum + e.frames, 0);
}
