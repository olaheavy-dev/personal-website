import type { CSSProperties, ReactElement } from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { captionChunks } from "../captions";
import type { Scene } from "../manifest";
import { CorpusScene } from "../scenes/CorpusScene";
import { QualityScene } from "../scenes/QualityScene";
import { RetrievalScene } from "../scenes/RetrievalScene";
import { RunnerScene } from "../scenes/RunnerScene";
import type { Tokens } from "../tokens";
import { FONT } from "../ui";

export const FPS = 30;
export const FOOTAGE_DIR = "footage/fastpilot";

/** The recording fills the frame. It is 16:10, so "cover" trims about 2.8% from the top and the bottom. */
export const VIDEO_STYLE = {
  position: "absolute",
  left: 0,
  top: 0,
  width: 1920,
  height: 1080,
  objectFit: "cover",
} as const;

export const footageFile = (path: string) => staticFile(`${FOOTAGE_DIR}/${path}`);

function Pill({ text, tokens, style }: { text: string; tokens: Tokens; style: CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        fontFamily: FONT.mono,
        fontWeight: 500,
        fontSize: 22,
        color: tokens.ink,
        background: tokens.paper,
        border: `2px solid ${tokens.ink}`,
        borderRadius: 999,
        padding: "6px 18px",
        ...style,
      }}
    >
      {text}
    </div>
  );
}

/** The label shows this long at the start and at the end of the demo. */
export const LABEL_SECONDS = 5;
/** It fades in and out over this long. */
export const LABEL_FADE_SECONDS = 0.3;

/**
 * How visible the label is at a frame: 1 in the first and last LABEL_SECONDS of the demo, 0 in between,
 * with a short fade at each edge. `total` is the composition's length in frames.
 */
export function labelOpacity(frame: number, total: number, fps: number): number {
  const show = LABEL_SECONDS * fps;
  const fade = LABEL_FADE_SECONDS * fps;
  // Start: fully shown from frame 0, then fades out. End: fades in, then stays to the last frame.
  const start = frame < show ? Math.min(1, (show - frame) / fade) : 0;
  const end = Math.min(1, Math.max(0, (frame - (total - show)) / fade));
  return Math.max(start, end);
}

/**
 * The disclosure that the voice is AI-generated. It is in the root layer, outside the scenes, so its timing does
 * not depend on them. It shows at the start and at the end of the demo only, so it does not cover the app.
 */
export function NarrationLabel({ text, tokens }: { text: string; tokens: Tokens }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const opacity = labelOpacity(frame, durationInFrames, fps);
  if (opacity <= 0) return null;
  return <Pill text={text} tokens={tokens} style={{ right: 40, bottom: 28, opacity }} />;
}

/** Shown while footage plays faster than it was recorded. Top right, clear of the narration label. */
export function SpedUpPill({ tokens }: { tokens: Tokens }) {
  return <Pill text="Sped up" tokens={tokens} style={{ right: 40, top: 28 }} />;
}

/** One short caption at a time, on a paper strip near the bottom. Chunks come from `captionChunks`. */
export function Captions({
  text,
  seconds,
  tokens,
  bottom = 92,
}: {
  text: string;
  seconds: number;
  tokens: Tokens;
  bottom?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunk = captionChunks(text, seconds).find((c) => t >= c.from && t < c.to);
  if (!chunk) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT.body,
          fontSize: 44,
          color: tokens.ink,
          background: tokens.paper,
          opacity: 0.94,
          borderRadius: 16,
          border: `2px solid ${tokens.ink}`,
          padding: "10px 28px",
        }}
      >
        {chunk.text}
      </div>
    </div>
  );
}

type ExplainerComponent = (props: { scene: Scene; tokens: Tokens }) => ReactElement;

/** The explainer scenes, by manifest name. */
export const EXPLAINERS: Record<string, ExplainerComponent> = {
  "04b-corpus": CorpusScene,
  "05-retrieval": RetrievalScene,
  "05b-quality": QualityScene,
  "08-runner": RunnerScene,
};

export function ExplainerBody({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  const Body = EXPLAINERS[scene.name];
  if (!Body) throw new Error(`No explainer scene for "${scene.name}"`);
  return <Body scene={scene} tokens={tokens} />;
}

/** The explainer scenes, picked by their manifest name. They are drawn at 90% so the caption band stays clear. */
export function Explainer({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  return (
    <div style={{ position: "absolute", inset: 0, transform: "scale(0.9)", transformOrigin: "50% 0" }}>
      <ExplainerBody scene={scene} tokens={tokens} />
    </div>
  );
}
