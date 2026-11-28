import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence } from "remotion";
import type { Manifest, Scene } from "../manifest";
import { sceneCaption } from "../manifest";
import { sceneTimeline } from "../timeline";
import type { Tokens } from "../tokens";
import { Captions, Explainer, FPS, NarrationLabel, VIDEO_BOX, footageFile } from "./parts";

export const NARRATION_LABEL = "Narration is AI-generated";

export type DemoProps = { manifest: Manifest; tokens: Tokens };

const videoStyle = { ...VIDEO_BOX, position: "absolute", objectFit: "contain" } as const;

function Footage({ scene, src, frames, freezeFrames }: FootageProps) {
  const first = Math.round(scene.start! * FPS);
  const last = Math.round(scene.end! * FPS);
  return (
    <>
      <Sequence durationInFrames={frames - freezeFrames} layout="none">
        <OffthreadVideo src={src} trimBefore={first} trimAfter={last} muted style={videoStyle} />
      </Sequence>
      {freezeFrames > 0 ? (
        <Sequence from={frames - freezeFrames} durationInFrames={freezeFrames} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={src} trimBefore={last - 1} trimAfter={last} muted style={videoStyle} />
          </Freeze>
        </Sequence>
      ) : null}
    </>
  );
}

type FootageProps = { scene: Scene; src: string; frames: number; freezeFrames: number };

/** The whole demo: footage windows and explainer scenes end to end, each with its narration and captions. */
export function FastPilotDemo({ manifest, tokens }: DemoProps) {
  const timeline = sceneTimeline(manifest, FPS);
  return (
    <AbsoluteFill style={{ background: tokens.paper }}>
      {manifest.scenes.map((scene, i) => {
        const { from, frames, freezeFrames } = timeline[i]!;
        return (
          <Sequence key={scene.name} name={scene.name} from={from} durationInFrames={frames}>
            {scene.kind === "footage" ? (
              <Footage
                scene={scene}
                src={footageFile(`video/${manifest.video}`)}
                frames={frames}
                freezeFrames={freezeFrames}
              />
            ) : (
              <Explainer scene={scene} tokens={tokens} />
            )}
            <Captions text={sceneCaption(scene)} seconds={scene.seconds} tokens={tokens} />
            <Audio src={footageFile(`audio/${scene.audio}`)} />
          </Sequence>
        );
      })}
      <NarrationLabel text={NARRATION_LABEL} tokens={tokens} />
    </AbsoluteFill>
  );
}

/** Total length of the demo in frames. */
export function demoFrames(manifest: Manifest): number {
  const t = sceneTimeline(manifest, FPS);
  const last = t[t.length - 1];
  return last ? last.from + last.frames : 1;
}
