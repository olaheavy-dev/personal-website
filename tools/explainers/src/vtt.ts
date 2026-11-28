import { captionChunks } from "./captions.ts";
import type { Manifest } from "./manifest.ts";
import { sceneTimeline } from "./timeline.ts";

/** A WebVTT time: HH:MM:SS.mmm. */
export function vttTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  const pad = (n: number, w: number) => String(n).padStart(w, "0");
  return `${pad(Math.floor(ms / 3_600_000), 2)}:${pad(Math.floor(ms / 60_000) % 60, 2)}:${pad(Math.floor(ms / 1000) % 60, 2)}.${pad(ms % 1000, 3)}`;
}

/**
 * The caption file of the demo. Each scene's caption chunks start at the scene's start in the final timeline,
 * where its narration starts, and never run past the scene's end. Text comes from `caption`, never from the spoken `text`.
 */
export function buildVtt(manifest: Manifest, fps: number): string {
  const timeline = sceneTimeline(manifest, fps);
  const cues: string[] = [];
  manifest.scenes.forEach((scene, i) => {
    const entry = timeline[i]!;
    const start = entry.from / fps;
    const end = (entry.from + entry.frames) / fps;
    for (const chunk of captionChunks(scene.caption, scene.seconds)) {
      const from = start + chunk.from;
      const to = Math.min(start + chunk.to, end);
      if (to <= from) continue;
      cues.push(`${vttTime(from)} --> ${vttTime(to)}\n${chunk.text}`);
    }
  });
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}
