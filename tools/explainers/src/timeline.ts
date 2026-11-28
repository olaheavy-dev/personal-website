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
};

/**
 * Lays the scenes end to end, in manifest order. A footage scene lasts as long as the longer of its
 * recording window and its spoken line. If the line is longer, the last frame is held for the difference.
 * Nothing is sped up. An explainer scene lasts as long as its line.
 */
export function sceneTimeline(m: Manifest, fps: number): TimelineEntry[] {
  let from = 0;
  return m.scenes.map((scene) => {
    const line = sceneFrames(scene, fps);
    const window = scene.kind === "footage" ? windowFrames(scene.start!, scene.end!, fps) : 0;
    const frames = Math.max(window, line);
    const freezeFrames = scene.kind === "footage" ? frames - window : 0;
    const entry = { name: scene.name, from, frames, freezeFrames };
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
