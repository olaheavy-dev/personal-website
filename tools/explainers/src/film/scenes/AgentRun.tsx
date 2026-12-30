import { useMemo } from "react";
import { CODE_CARD, paintCode, paintLabel, paintResult } from "../art";
import { PALETTE } from "../palette";
import { fitCode, printed, wordAt } from "../film";
import { pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const STEPS = ["Plan", "Retrieve", "Write", "Run", "Fix"].map((s) => ({
  off: paintLabel(s, PALETTE.pillText, 27),
  on: paintLabel(s, PALETTE.ink, 27),
}));
const FOCUS = 'if message["type"]';
const COUNT = "received_bytes +=";

/** Scene 5: the Agent writes, runs, fixes and runs again. The code is from a real run, which passed the first
 * time. The error is a real one too, from the same code with one line taken out. */
export function AgentRun({ t, length, scene, film }: SceneProps) {
  const at = (w: string) => wordAt(scene.sentences, w);
  const run = at("runs");
  const breaks = at("breaks") - 0.1;
  const reads = at("reads");
  const fix = at("error") + 0.15;
  const again = at("tries");
  const done = at("again") + 0.1;
  const starts = [0.3, 0.75, 1.2, run, reads];
  const now = t >= again ? 3 : t >= reads ? 4 : t >= breaks ? 3 : starts.findLastIndex((x) => t >= x);

  const art = useMemo(() => {
    const { agent } = film;
    const bad = fitCode(agent.failed.code, FOCUS, CODE_CARD.cols, 6);
    const good = fitCode(agent.code, FOCUS, CODE_CARD.cols, 7);
    const added = good.findIndex((l) => !bad.includes(l));
    const error = agent.failed.stderr.trim().split("\n").at(-1)!.split(":")[0]!;
    return {
      bad: paintCode(bad),
      stopped: paintCode(bad, {
        row: bad.findIndex((l) => l.startsWith(COUNT) || l.includes(COUNT)),
        colour: PALETTE.red,
      }),
      good: paintCode(good, { row: added, colour: PALETTE.tealBright }),
      error: paintResult(agent.failed.exit_code, error),
      passed: paintResult(agent.exit_code, printed(agent.stdout)),
    };
  }, [film]);

  const shake = t > breaks ? Math.exp(-7 * (t - breaks)) * Math.sin((t - breaks) * 42) * 0.09 : 0;
  const running = (t >= run && t < breaks) || (t >= again && t < done);
  return (
    <Stage
      sky={PALETTE.dusk}
      floor={PALETTE.duskFloor}
      dark={0.55}
      fog={[15, 42]}
      shot={{
        position: track3(t, [
          [0, [-0.6, 2.9, 11.2]],
          [breaks, [0, 2.8, 10.6]],
          [fix, [0.35, 2.85, 10.0]],
          [length, [0, 2.75, 10.5]],
        ]),
        target: track3(t, [
          [0, [-0.1, 2.35, 0]],
          [breaks, [0.1, 2.3, 0]],
          [fix, [0.2, 2.3, 0]],
          [length, [0, 2.25, 0]],
        ]),
      }}
    >
      <ambientLight intensity={0.6} color={PALETTE.lampDusk} />
      <pointLight position={[1, 5, 5]} color={PALETTE.lampWarm} intensity={30} distance={15} decay={1.7} />
      {STEPS.map((s, i) => {
        const on = i === now;
        const p = pop(t, 0.05 + i * 0.07, 10, 8);
        return (
          <Card
            key={i}
            w={1.75}
            h={0.52}
            r={0.22}
            colour={on ? (i === 4 ? PALETTE.lilac : PALETTE.tealBright) : PALETTE.pill}
            draw={on ? s.on : s.off}
            position={[-4.15 + (on ? 0.16 : 0), 4.6 - i * 0.63, 0.2]}
            rotation={[0, 0.16, 0]}
            scale={p * (on ? 1.1 : 1)}
          />
        );
      })}
      <Card
        w={CODE_CARD.w}
        h={CODE_CARD.h}
        d={0.26}
        r={0.22}
        colour={PALETTE.ink}
        draw={t >= fix ? art.good : t >= breaks ? art.stopped : art.bad}
        position={[1.4 + shake, 3.2, 0]}
        rotation={[0, -0.07, shake * 0.3]}
        scale={pop(t, starts[2]!, 9, 8) * (1 + 0.04 * (t > fix ? Math.exp(-6 * (t - fix)) : 0))}
        glow={running ? 0.35 + 0.25 * Math.sin(t * 14) : t >= done ? 0.5 : 0}
      />
      <Card
        w={6.6}
        h={0.72}
        d={0.2}
        r={0.2}
        colour={PALETTE.red}
        draw={art.error}
        position={[1.4 + shake * 1.5, 1.24, 0.5]}
        scale={pop(t, breaks, 13, 7) * (1 - ramp(t, again - 0.15, again + 0.1))}
      />
      <Card
        w={6.6}
        h={0.72}
        d={0.2}
        r={0.2}
        colour={PALETTE.passed}
        draw={art.passed}
        position={[1.4, 1.24, 0.5]}
        scale={pop(t, done, 12, 7)}
        glow={0.6 * ramp(t, done, done + 0.2)}
      />
      <Pilot
        pose={pose(t, {
          position: [
            -3.35,
            0.72 + (t > done ? Math.abs(Math.sin((t - done) * 7)) * 0.4 * Math.exp(-2.2 * (t - done)) : 0),
            1.9,
          ],
          yaw: track(t, [
            [0, 0.2],
            [0.8, 0.7],
            [done, 0.75],
            [done + 0.4, 0.2],
          ]),
          stretch: 1 - 0.1 * (t > breaks ? Math.exp(-6 * (t - breaks)) : 0),
          eyes: 1 + 0.45 * ramp(t, breaks, breaks + 0.1) * (1 - ramp(t, reads, reads + 0.3)),
          look: [0.8 * (1 - ramp(t, done, done + 0.4)), t < breaks ? 0.7 : t < fix ? 0.1 : 0.6],
          wings: Math.max(
            ramp(t, breaks, breaks + 0.1) * (1 - ramp(t, reads, reads + 0.3)) * 0.6,
            ramp(t, done, done + 0.2),
          ),
        })}
      />
    </Stage>
  );
}
