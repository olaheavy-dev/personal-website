import { PALETTE, paintLabel, paintTab } from "../art";
import { cueAt } from "../film";
import { type Vec3, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const ASK = paintLabel("How do I handle large uploads?", "#fff", 38);

type Tab = { draw: ReturnType<typeof paintTab>; at: Vec3; turn: number; tilt: number };
const tab = (title: string, source: string, at: Vec3, turn: number, tilt: number): Tab => ({
  draw: paintTab(title, source),
  at,
  turn,
  tilt,
});
const TABS = [
  tab("Request Files", "Official docs", [1.5, 2.35, -0.9], -0.12, 0.03),
  tab("Issue 362", "GitHub", [4.1, 3.75, -2.0], -0.3, -0.05),
  tab("Request Body Limits", "Official docs", [4.1, 1.5, 0.1], -0.25, 0.04),
  tab("Discussion 8209", "GitHub", [1.1, 4.75, -2.6], 0.05, -0.04),
  tab("Issue 2578", "GitHub", [-5.3, 1.7, -2.6], 0.3, 0.06),
  tab("Discussion 16339", "GitHub", [-2.6, 4.9, -3.0], 0.2, -0.05),
];

/** Scene 1: one simple question, and tabs that pile up around the pilot. */
export function Question({ t, length, scene }: SceneProps) {
  const simple = cueAt(scene.sentences, 1);
  const scattered = cueAt(scene.sentences, 2);
  const at = [1.9, 3.0, simple + 0.35, scattered, scattered + 0.16, scattered + 0.32];
  const ask = pop(t, 0.5, 11, 7);
  const jolt = at.reduce((a, b) => a + (t > b ? Math.exp(-9 * (t - b)) : 0), 0);
  return (
    <Stage
      sky={PALETTE.lilac}
      floor="#c5aefb"
      shot={{
        position: track3(t, [
          [0, [-1.9, 1.9, 7.4]],
          [2, [-0.9, 2.2, 8.6]],
          [length, [0.1, 2.7, 10.6]],
        ]),
        target: track3(t, [
          [0, [-1.5, 1.5, 0]],
          [2, [-0.4, 1.9, 0]],
          [length, [0, 2.15, 0]],
        ]),
      }}
    >
      <Card
        w={6}
        h={0.92}
        r={0.38}
        colour={PALETTE.ink}
        draw={ASK}
        position={[-2.0, 2.42 + ramp(t, 0.5, 0.9) * 0.08, 1.7]}
        rotation={[0, 0.06, 0.015]}
        scale={ask * 0.62}
      />
      {TABS.map((x, i) => {
        const p = pop(t, at[i]!, 10, 6.5);
        const drift = Math.sin(t * 1.4 + i * 1.7) * 0.06;
        return (
          <Card
            key={i}
            w={2.9}
            h={1.95}
            draw={x.draw}
            position={[x.at[0], x.at[1] + drift - (1 - Math.min(1, p)) * 1.6, x.at[2]]}
            rotation={[0, x.turn, x.tilt + Math.sin(t * 1.1 + i) * 0.015]}
            scale={p * 1.08}
          />
        );
      })}
      <Pilot
        pose={pose(t, {
          position: [-3.0, 0.72 + jolt * 0.12, 1.5],
          yaw: track(t, [
            [0, 0.1],
            [1.6, 0.2],
            [2.1, 0.7],
            [scattered, 0.7],
            [scattered + 0.5, 0.25],
          ]),
          stretch: 1 + jolt * 0.09,
          eyes: 1 + 0.4 * ramp(t, scattered, scattered + 0.2),
          look: [
            track(t, [
              [1.8, 0],
              [2.1, 0.8],
              [scattered, 0.7],
              [scattered + 0.25, -0.9],
              [scattered + 0.6, 0.9],
            ]),
            track(t, [
              [1.8, 0],
              [2.1, 0.5],
              [3.2, 0.9],
              [scattered + 0.6, 0.8],
            ]),
          ],
          wings: 0.7 * ramp(t, scattered, scattered + 0.3),
        })}
      />
    </Stage>
  );
}
