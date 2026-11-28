import { AbsoluteFill, OffthreadVideo, Sequence } from "remotion";
import type { Manifest } from "../manifest";
import { type Cut, cutTimeline } from "../timeline";
import type { Tokens } from "../tokens";
import { Captions, ExplainerBody, FPS, VIDEO_STYLE, footageFile } from "./parts";

export type CutProps = { manifest: Manifest; cut: Cut; tokens: Tokens };

/** The footage sits in a paper frame at the top, 16:9. The caption band below it is clear of the picture. */
export const CUT_FRAME = { left: 249, top: 40, width: 1422, height: 800 } as const;
const SCALE = CUT_FRAME.width / 1920;
/** The caption strip is centred in the band under the frame, which ends at 1040. */
const CAPTION_BOTTOM = 130;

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
            <div
              style={{
                position: "absolute",
                ...CUT_FRAME,
                overflow: "hidden",
                border: `2px solid ${tokens.ink}`,
                borderRadius: 16,
                boxSizing: "content-box",
                marginLeft: -2,
                marginTop: -2,
              }}
            >
              {/* The picture is drawn at 1920x1080 and scaled down to fit the frame. */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 1920,
                  height: 1080,
                  transform: `scale(${SCALE})`,
                  transformOrigin: "0 0",
                }}
              >
                {scene.kind === "footage" ? (
                  <OffthreadVideo
                    src={footageFile(`video/${manifest.video}`)}
                    trimBefore={Math.round(pick.from * FPS)}
                    trimAfter={Math.round(pick.to * FPS)}
                    muted
                    style={VIDEO_STYLE}
                  />
                ) : (
                  // A negative `from` starts the explainer part way in, at the picked second.
                  <Sequence from={-Math.round(pick.from * FPS)} layout="none">
                    <div style={{ position: "absolute", inset: 0 }}>
                      <ExplainerBody scene={scene} tokens={tokens} />
                    </div>
                  </Sequence>
                )}
              </div>
            </div>
            <Captions text={pick.caption} seconds={seconds} tokens={tokens} bottom={CAPTION_BOTTOM} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}
