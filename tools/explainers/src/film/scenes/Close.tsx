import { AbsoluteFill } from "remotion";
import { type Tokens, px } from "../../tokens";
import { FONT } from "../../ui";
import { paintTab } from "../art";
import { PALETTE } from "../palette";
import { cueAt } from "../film";
import { type Vec3, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const STACK = [
  { draw: paintTab("GitHub threads", "Issues and discussions"), from: [7, 6.5, -4] },
  { draw: paintTab("Example code", "Project template"), from: [-2, 7.5, -5] },
  { draw: paintTab("Official docs", "Tutorial and reference"), from: [8, 1.5, 2] },
] as const;

/** Scene 8: the scattered tabs settle into one neat stack beside the pilot. */
export function Close({ t, length }: SceneProps) {
  const salute = pop(t, 1.5, 10, 6);
  return (
    <Stage
      sky={PALETTE.lilac}
      floor={PALETTE.floor}
      shot={{
        position: track3(t, [
          [0, [0.4, 2.5, 10.4]],
          [length, [0, 2.4, 9.6]],
        ]),
        target: [0, 2.05, 0],
      }}
    >
      {STACK.map((s, i) => {
        const go = ramp(t, 0.1 + i * 0.22, 0.95 + i * 0.22);
        const land = t > 0.95 + i * 0.22 ? Math.exp(-8 * (t - 0.95 - i * 0.22)) * 0.05 : 0;
        const to: Vec3 = [3.55 - i * 0.34, 3.45 - i * 0.56, -0.9 + i * 0.35];
        return (
          <Card
            key={i}
            w={2.9}
            h={1.95}
            draw={s.draw}
            position={[0, 1, 2].map((n) => s.from[n]! + (to[n]! - s.from[n]!) * go) as unknown as Vec3}
            rotation={[(1 - go) * 0.8, -0.16 + (1 - go) * 2.2, (1 - go) * (i - 1) * 0.9]}
            scale={1.08 - land}
          />
        );
      })}
      <Pilot
        pose={pose(t, {
          position: [
            1.15,
            0.72 + (t > 1.5 ? Math.abs(Math.sin((t - 1.5) * 5.5)) * 0.45 * Math.exp(-1.9 * (t - 1.5)) : 0),
            2.3,
          ],
          yaw: track(t, [
            [0, 0.6],
            [1.3, 0.6],
            [1.8, -0.12],
          ]),
          look: [
            track(t, [
              [0, 0.7],
              [1.3, 0.7],
              [1.8, 0],
            ]),
            track(t, [
              [0, 0.8],
              [1.3, 0.8],
              [1.8, 0.1],
            ]),
          ],
          wings: salute,
          eyes: 1 + 0.15 * salute,
        })}
      />
    </Stage>
  );
}

/** The name, the promise and the address, in step with the voice. */
export function Title({ t, scene, tokens }: Pick<SceneProps, "t" | "scene"> & { tokens: Tokens }) {
  const [name, promise] = [cueAt(scene.sentences, 0), cueAt(scene.sentences, 1)];
  const line = (at: number) => ({
    opacity: ramp(t, at - 0.1, at + 0.2),
    transform: `translateY(${(1 - Math.min(1, pop(t, at - 0.1, 8, 9))) * 40}px)`,
  });
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", paddingLeft: 150, color: tokens.ink, fontFamily: FONT.display }}
    >
      <div
        style={{
          ...line(name),
          fontSize: px(tokens.fontSize["3xl"]),
          fontWeight: tokens.fontWeight.black,
          letterSpacing: `${tokens.letterSpacing.display}em`,
          lineHeight: tokens.lineHeight.snug,
        }}
      >
        FastPilot
      </div>
      <div
        style={{ ...line(promise), fontSize: px(tokens.fontSize.xl), fontWeight: tokens.fontWeight.semibold }}
      >
        Learn FastAPI, fast.
      </div>
      <div
        style={{
          ...line(promise + 1.2),
          fontFamily: FONT.mono,
          fontSize: px(tokens.fontSize.md),
          fontWeight: tokens.fontWeight.medium,
          marginTop: px(tokens.space[3]),
        }}
      >
        fastpilot.olaheavy.dev
      </div>
    </AbsoluteFill>
  );
}
