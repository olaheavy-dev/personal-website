import { useMemo } from "react";
import * as THREE from "three";
import { paintLabel, paintPlace } from "../art";
import { PALETTE } from "../palette";
import { cueAt, landings } from "../film";
import { type Vec3, noise, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { ANSWER_PARTS } from "../sources";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const AT: readonly Vec3[] = [
  [-9.5, 0, 0],
  [0, 1.7, -4],
  [10, -0.4, 0.5],
];
const COLOUR = [PALETTE.lilacDeep, PALETTE.lilacDeep, PALETTE.teal];
const PAGES = ANSWER_PARTS.map((p, i) => paintPlace(p.from, p.title, p.name, COLOUR[i]!));
const PIECES = ANSWER_PARTS.map((p) => paintLabel(p.does, PALETTE.white, 23));
const WHERE = paintLabel("?", PALETTE.white, 74);

function Island({
  at,
  page,
  lit,
  t,
  seed,
}: {
  at: Vec3;
  page: number;
  lit: number;
  t: number;
  seed: number;
}) {
  const rock = useMemo(() => new THREE.ConeGeometry(1.95, 2.5, 9, 3), []);
  const top = useMemo(() => new THREE.CylinderGeometry(2.05, 1.95, 0.3, 40), []);
  const bob = Math.sin(t * 1.1 + seed * 2) * 0.08;
  return (
    <group position={[at[0], at[1] + bob, at[2]]}>
      <mesh geometry={top} position={[0, -0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.page} roughness={0.9} />
      </mesh>
      <mesh geometry={rock} position={[0, -1.5, 0]} rotation={[Math.PI, seed, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.rock} roughness={0.9} flatShading />
      </mesh>
      <Card
        w={2.5}
        h={2.6}
        draw={PAGES[page]}
        position={[0.35, 1.34, -0.35]}
        rotation={[0, -0.1, 0]}
        glow={lit * 0.8}
        glowColour={PALETTE.white}
      />
    </group>
  );
}

/** Scene 2: the answer's three parts are far apart, and the pilot flies to each one. */
export function Places({ t, length, scene }: SceneProps) {
  const [, b, search, c] = [0, 1, 2, 3].map((i) => cueAt(scene.sentences, i)) as [
    number,
    number,
    number,
    number,
  ];
  const land = landings(scene.sentences);
  const spot = AT.map(([x, y, z]): Vec3 => [x - 1.25, y + 0.72, z + 1.0]);
  const position = track3(t, [
    [0, [-14, 4.5, 4]],
    [land[0]!, spot[0]!],
    [b - 0.25, spot[0]!],
    [b + 0.25, [-5.5, 4.1, 1]],
    [land[1]!, spot[1]!],
    [search - 0.1, spot[1]!],
    [search + 0.7, [3.6, 4.4, 0.5]],
    [c - 0.1, [4.4, 4.1, 0.8]],
    [land[2]!, spot[2]!],
  ]);
  const flying = (from: number, to: number) =>
    ramp(t, from, from + 0.25) * (1 - ramp(t, to - 0.25, to + 0.05));
  const air = Math.max(flying(-1, land[0]!), flying(b - 0.25, land[1]!), flying(search - 0.1, land[2]!));
  const lost = ramp(t, search + 0.4, search + 0.7) * (1 - ramp(t, c - 0.1, c + 0.15));
  const rush = air * (1 - lost);
  const wide = ramp(t, length - 1.2, length);
  return (
    <Stage
      sky={PALETTE.sky}
      floor={null}
      focus={[position[0], 0, position[2]]}
      fog={[14, 48]}
      shot={{
        position: track3(t, [
          [0, [-8.6, 3.2, 10.5]],
          [land[0]!, [-8.8, 1.9, 8.2]],
          [b - 0.1, [-8.4, 1.9, 8]],
          [land[1]! + 0.1, [0.3, 3.5, 4.6]],
          [search, [0.6, 3.5, 4.6]],
          [search + 0.9, [4.0, 4.5, 8.4]],
          [c, [4.6, 4.3, 8.6]],
          [land[2]! + 0.15, [10.2, 1.5, 8.7]],
          [length, [9.4, 1.9, 9.8]],
        ]),
        target: track3(t, [
          [0, [-9.6, 1.2, 0]],
          [b - 0.1, [-9.5, 0.95, 0]],
          [land[1]! + 0.1, [0, 2.6, -4]],
          [search, [0, 2.6, -4]],
          [search + 0.9, [3.8, 3.6, 0]],
          [c, [4.5, 3.4, 0]],
          [land[2]! + 0.15, [10, 0.55, 0.5]],
          [length, [9.6 - wide * 0.3, 0.55, 0.5]],
        ]),
      }}
    >
      <ambientLight intensity={0.5} color={PALETTE.lampDusk} />
      {AT.map((at, i) => (
        <Island key={i} at={at} page={i} seed={i} t={t} lit={ramp(t, land[i]! - 0.1, land[i]! + 0.3)} />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <Card
          key={i}
          w={0.7}
          h={0.9}
          d={0.05}
          colour={noise(i, 3) > 0.6 ? PALETTE.lilac : PALETTE.page}
          position={[
            -18 + noise(i, 1) * 36,
            -3 + noise(i, 2) * 11 + Math.sin(t + i) * 0.15,
            -9 - noise(i, 5) * 12,
          ]}
          rotation={[noise(i, 6) - 0.5, t * 0.15 + i, noise(i, 7) - 0.5]}
        />
      ))}
      {PIECES.map((draw, i) => {
        const p = pop(t, land[i]! + 0.35, 11, 6.5);
        const follow = ramp(t, land[i]! + 1.0, land[i]! + 1.7);
        const from: Vec3 = [spot[i]![0] - 0.75, spot[i]![1] + 1.25 + i * 0.42, spot[i]![2] + 0.2];
        const to: Vec3 = [
          position[0] - 0.95,
          position[1] + 1.0 + i * 0.44 + Math.sin(t * 2 + i) * 0.05,
          position[2] - 0.2,
        ];
        return (
          <Card
            key={i}
            w={2.1}
            h={0.52}
            r={0.12}
            colour={COLOUR[i]}
            draw={draw}
            position={[0, 1, 2].map((n) => from[n]! + (to[n]! - from[n]!) * follow) as unknown as Vec3}
            rotation={[0, 0, (i - 1) * 0.07]}
            scale={p * (1 - follow * 0.3)}
          />
        );
      })}
      <Card
        w={0.95}
        h={0.95}
        r={0.4}
        colour={PALETTE.ink}
        draw={WHERE}
        position={[position[0] + 1.0, position[1] + 1.05, position[2]]}
        scale={pop(t, search + 0.55, 11, 7) * (1 - ramp(t, c, c + 0.2)) * 0.8}
      />
      <Pilot
        pose={pose(t, {
          position: [position[0], position[1] + lost * Math.sin(t * 3.4) * 0.08, position[2]],
          yaw: 0.25 + rush * 1.0 + lost * Math.sin((t - search) * 4.2) * 0.75,
          pitch: rush * 0.35,
          roll: -rush * 0.18,
          look: [lost * Math.sin((t - search) * 4.2) + (1 - air) * 0.6, 0.35],
          wings: Math.max(air, 0.25),
          wind: Math.max(rush, lost * 0.25),
          stretch: 1 - 0.13 * land.reduce((n, x) => n + (t > x ? Math.exp(-9 * (t - x)) : 0), 0),
        })}
      />
      {/* keeps the pilot readable against the sky */}
      <pointLight
        position={[position[0], position[1] + 1, position[2] + 3]}
        intensity={track(t, [[0, 9]])}
        distance={8}
        color={PALETTE.lampWarm}
      />
    </Stage>
  );
}
