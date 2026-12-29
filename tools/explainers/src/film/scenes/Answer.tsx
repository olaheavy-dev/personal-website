import { paintAnswer, paintPart, paintPassage, paintSources } from "../art";
import { PALETTE } from "../palette";
import { cueAt, wordAt } from "../film";
import { type Vec3, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { ANSWER_PARTS, SOURCES } from "../sources";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const colourOf = (from: string) => (from === "GitHub" ? PALETTE.teal : PALETTE.lilacDeep);
const PASSAGES = SOURCES.map((s) => paintPassage(s.n, s.title, colourOf(s.from)));
const PARTS = ANSWER_PARTS.map((p) => paintPart(p.does, p.name, p.n, colourOf(p.from)));
const CITED = ANSWER_PARTS.map((p) => ({ n: p.n, title: p.title.join(" "), colour: colourOf(p.from) }));
const SOURCE_LINE = [0, 1, 2, 3].map((ticks) => paintSources(CITED, ticks));

const PAGE: Vec3 = [0.95, 3.3, 0];
const row = (i: number): Vec3 => [PAGE[0], PAGE[1] + 0.25 - i * 0.62, 0.22];

/** Scene 4: ten passages come up, three pieces click into one answer, and its sources sit underneath. */
export function Answer({ t, length, scene }: SceneProps) {
  const page = wordAt(scene.sentences, "one") - 0.1;
  const land = ["brings", "the", "together"].map(
    (w, i) => wordAt(scene.sentences, w) + (i === 1 ? 0.12 : 0.05),
  );
  const sources = cueAt(scene.sentences, 1);
  const check = wordAt(scene.sentences, "check") - 0.35;
  const ticks = [0, 1, 2].filter((i) => t > check + i * 0.17).length;
  const away = ramp(t, page, page + 0.7);
  return (
    <Stage
      sky={PALETTE.night}
      floor={PALETTE.dusk}
      dark={0.7}
      fog={[14, 40]}
      shot={{
        position: track3(t, [
          [0, [0, 2.9, 11.4]],
          [page, [0, 2.9, 10.8]],
          [length, [0.3, 2.75, 9.6]],
        ]),
        target: track3(t, [
          [0, [0, 2.55, 0]],
          [length, [0.2, 2.3, 0]],
        ]),
      }}
    >
      <ambientLight intensity={0.6} color={PALETTE.lampLilac} />
      <pointLight
        position={[0.8, 4.6, 5]}
        color={PALETTE.lampWarm}
        intensity={34}
        distance={15}
        decay={1.7}
      />
      {SOURCES.map((s, i) => {
        const cited = ANSWER_PARTS.findIndex((p) => p.n === s.n);
        const col = i % 5;
        const line = Math.floor(i / 5);
        const up = pop(t, 0.25 + col * 0.09 + line * 0.14, 10, 7);
        const home: Vec3 = [(col - 2) * 2.12, 3.95 - line * 0.95 + Math.sin(t * 1.7 + i) * 0.05, 0.4];
        const go = cited < 0 ? 0 : ramp(t, land[cited]! - 0.5, land[cited]!);
        const to = cited < 0 ? home : row(cited);
        const back = cited < 0 ? away : 0;
        const wait = cited < 0 ? 0 : away * (1 - go);
        const p = [0, 1, 2].map((n) => home[n]! + (to[n]! - home[n]!) * go) as [number, number, number];
        // The three cited passages wait in front of the page; the others fall back into the dark.
        p[0] -= wait * (cited === 2 ? 1.1 : 0);
        p[1] += (1 - Math.min(1, up)) * -3 + back * 0.6 + wait * 0.25;
        p[2] += wait * 1.1 + Math.sin(go * Math.PI) * 1.0 - back * 7;
        return (
          <Card
            key={s.n}
            w={1.9}
            h={0.56}
            d={0.1}
            r={0.12}
            draw={PASSAGES[i]}
            position={p}
            rotation={[0, 0, Math.sin(go * Math.PI) * -0.12]}
            scale={up * (go >= 1 ? 0 : 1)}
            glow={cited < 0 ? 0 : ramp(t, page - 0.2, page + 0.1) * 0.75}
            opacity={1 - back}
          />
        );
      })}
      <Card
        w={5.7}
        h={2.86}
        r={0.22}
        draw={paintAnswer}
        position={[PAGE[0], PAGE[1] - (1 - ramp(t, page, page + 0.55)) * 5, 0]}
      />
      {PARTS.map((draw, i) => (
        <Card
          key={i}
          w={5.22}
          h={0.54}
          d={0.1}
          r={0.12}
          draw={draw}
          position={row(i)}
          scale={t < land[i]! ? 0 : 0.86 + 0.14 * pop(t, land[i]!, 14, 9)}
          glow={0.85 * Math.exp(-3.2 * Math.max(0, t - land[i]!))}
        />
      ))}
      <Card
        w={7.3}
        h={0.68}
        r={0.2}
        colour={PALETTE.lilacDeep}
        draw={SOURCE_LINE[ticks]}
        position={[
          PAGE[0],
          1.5 + (1 - Math.min(1, pop(t, sources, 9, 8))) * 0.9,
          0.5 - (1 - ramp(t, sources, sources + 0.3)) * 1.2,
        ]}
        scale={0.96 * ramp(t, sources - 0.02, sources + 0.2)}
      />
      <Pilot
        pose={pose(t, {
          position: [-3.45, 0.72 + Math.exp(-6 * Math.max(0, t - land[2]!)) * (t > land[2]! ? 0.25 : 0), 1.7],
          yaw: track(t, [
            [0, 0.1],
            [page, 0.15],
            [page + 0.5, 0.65],
            [sources, 0.65],
            [sources + 0.5, 0.45],
          ]),
          look: [
            track(t, [
              [page, 0],
              [page + 0.4, 0.8],
            ]),
            track(t, [
              [0, 0.9],
              [sources, 0.8],
              [sources + 0.3, 0.1],
            ]),
          ],
          eyes: 1 + 0.3 * ramp(t, land[2]!, land[2]! + 0.15) * (1 - ramp(t, land[2]! + 0.6, land[2]! + 0.8)),
          wings: 0.8 * ramp(t, land[2]! - 0.1, land[2]! + 0.1) * (1 - ramp(t, sources, sources + 0.4)),
        })}
      />
    </Stage>
  );
}
