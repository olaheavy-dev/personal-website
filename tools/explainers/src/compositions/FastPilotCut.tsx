import { AbsoluteFill, OffthreadVideo, Sequence } from "remotion";
import type { Manifest } from "../manifest";
import { type Cut, cutTimeline } from "../timeline";
import type { Tokens } from "../tokens";
import { Captions, Explainer, FPS, VIDEO_BOX, footageFile } from "./parts";

export type CutProps = { manifest: Manifest; cut: Cut; tokens: Tokens };

const videoStyle = { ...VIDEO_BOX, position: "absolute", objectFit: "contain" } as const;

/** The website cut: a few picks from the demo, silent, with captions only. */
export function FastPilotCut({ manifest, cut, tokens }: CutProps) {
  return (
    <AbsoluteFill style={{ background: tokens.paper }}>
      {cutTimeline(cut, FPS).map((pick) => {
        const scene = manifest.scenes.find((s) => s.name === pick.scene);
        if (!scene) throw new Error(`cut: scene "${pick.scene}" is not in the manifest`);
        const seconds = pick.frames / FPS;
        return (
          <Sequence key={pick.scene} name={pick.scene} from={pick.at} durationInFrames={pick.frames}>
            {scene.kind === "footage" ? (
              <OffthreadVideo
                src={footageFile(`video/${manifest.video}`)}
                trimBefore={Math.round(pick.from * FPS)}
                trimAfter={Math.round(pick.to * FPS)}
                muted
                style={videoStyle}
              />
            ) : (
              // A negative `from` starts the explainer part way in, at the picked second.
              <Sequence from={-Math.round(pick.from * FPS)} layout="none">
                <Explainer scene={scene} tokens={tokens} />
              </Sequence>
            )}
            <Captions text={pick.caption} seconds={seconds} tokens={tokens} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}
