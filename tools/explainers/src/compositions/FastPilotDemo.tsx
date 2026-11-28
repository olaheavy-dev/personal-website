import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence } from "remotion";
import type { Manifest, Scene } from "../manifest";
import { sceneCaption } from "../manifest";
import { type TimelineEntry, sceneTimeline } from "../timeline";
import type { Tokens } from "../tokens";
import { Captions, Explainer, FPS, NarrationLabel, SpedUpPill, VIDEO_STYLE, footageFile } from "./parts";

export const NARRATION_LABEL = "Narration is AI-generated";

export type DemoProps = { manifest: Manifest; tokens: Tokens };

function Footage({ scene, tokens, src, entry }: FootageProps) {
  const first = Math.round(scene.start! * FPS);
  const { normalFrames, speedFrames, speedRate, freezeFrames } = entry;
  const last = first + normalFrames + Math.round(speedFrames * speedRate);
  return (
    <>
      <Sequence durationInFrames={normalFrames} layout="none">
        <OffthreadVideo src={src} trimBefore={first} muted style={VIDEO_STYLE} />
      </Sequence>
      {speedFrames > 0 ? (
        <Sequence from={normalFrames} durationInFrames={speedFrames} layout="none">
          <OffthreadVideo
            src={src}
            trimBefore={first + normalFrames}
            playbackRate={speedRate}
            muted
            style={VIDEO_STYLE}
          />
          <SpedUpPill tokens={tokens} />
        </Sequence>
      ) : null}
      {freezeFrames > 0 ? (
        <Sequence from={normalFrames + speedFrames} durationInFrames={freezeFrames} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={src} trimBefore={last - 1} muted style={VIDEO_STYLE} />
          </Freeze>
        </Sequence>
      ) : null}
    </>
  );
}

type FootageProps = { scene: Scene; tokens: Tokens; src: string; entry: TimelineEntry };

/** The whole demo: footage windows and explainer scenes end to end, each with its narration and captions. */
export function FastPilotDemo({ manifest, tokens }: DemoProps) {
  const timeline = sceneTimeline(manifest, FPS);
  return (
    <AbsoluteFill style={{ background: tokens.paper }}>
      {manifest.scenes.map((scene, i) => {
        const entry = timeline[i]!;
        const { from, frames } = entry;
        return (
          <Sequence key={scene.name} name={scene.name} from={from} durationInFrames={frames}>
            {scene.kind === "footage" ? (
              <Footage
                scene={scene}
                src={footageFile(`video/${manifest.video}`)}
                tokens={tokens}
                entry={entry}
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
