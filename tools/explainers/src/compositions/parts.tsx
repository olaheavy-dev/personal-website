import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { captionChunks } from "../captions";
import type { Scene } from "../manifest";
import { RetrievalScene } from "../scenes/RetrievalScene";
import { RunnerScene } from "../scenes/RunnerScene";
import type { Tokens } from "../tokens";
import { FONT } from "../ui";

export const FPS = 30;
export const FOOTAGE_DIR = "footage/fastpilot";

/** Where the recording sits in the frame: it is shown whole, with the caption band beneath it. */
export const VIDEO_BOX = { left: 192, top: 0, width: 1536, height: 960 } as const;

export const footageFile = (path: string) => staticFile(`${FOOTAGE_DIR}/${path}`);

/** The disclosure that the voice is AI-generated. It is in the root layer, so every frame shows it. */
export function NarrationLabel({ text, tokens }: { text: string; tokens: Tokens }) {
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        bottom: 28,
        fontFamily: FONT.mono,
        fontWeight: 500,
        fontSize: 22,
        color: tokens.ink,
        background: tokens.paper,
        border: `2px solid ${tokens.ink}`,
        borderRadius: 999,
        padding: "6px 18px",
      }}
    >
      {text}
    </div>
  );
}

/** One short caption at a time, in the band under the picture. Chunks come from `captionChunks`. */
export function Captions({ text, seconds, tokens }: { text: string; seconds: number; tokens: Tokens }) {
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
        top: VIDEO_BOX.height,
        height: 1080 - VIDEO_BOX.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT.body,
        fontSize: 44,
        color: tokens.ink,
      }}
    >
      {chunk.text}
    </div>
  );
}

function ExplainerBody({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  if (scene.name === "05-retrieval") return <RetrievalScene scene={scene} tokens={tokens} />;
  if (scene.name === "08-runner") return <RunnerScene scene={scene} tokens={tokens} />;
  throw new Error(`No explainer scene for "${scene.name}"`);
}

/** The two explainer scenes, picked by their manifest name. They are drawn at 90% so the caption band stays clear. */
export function Explainer({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  return (
    <div style={{ position: "absolute", inset: 0, transform: "scale(0.9)", transformOrigin: "50% 0" }}>
      <ExplainerBody scene={scene} tokens={tokens} />
    </div>
  );
}
