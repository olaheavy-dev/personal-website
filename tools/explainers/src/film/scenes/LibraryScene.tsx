import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { paint, paintLabel, paintLines, slab } from "../art";
import { PALETTE } from "../palette";
import { wordAt } from "../film";
import { type Vec3, noise, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

type Instances = {
  setMatrixAt(i: number, m: unknown): void;
  setColorAt(i: number, c: unknown): void;
  instanceMatrix: { needsUpdate: boolean };
  instanceColor: { needsUpdate: boolean } | null;
  frustumCulled: boolean;
};

// 0 is the official docs, 1 the example code, 2 the GitHub threads.
type Page = { x: number; z: number; h: number; lean: number; kind: 0 | 1 | 2 };
const COLOUR = [PALETTE.lilac, PALETTE.exampleCode, PALETTE.github] as const;
const PAGES: Page[] = [];
for (let row = 0; row < 15; row += 1)
  for (let col = 0; col < 5; col += 1)
    for (const side of [-1, 1])
      PAGES.push({
        x: side * (2.7 + col * 1.95 + noise(row, col * side) * 0.35),
        z: 2.5 - row * 1.9,
        h: 1.5 + noise(row + 40, col * side + 9) * 1.5 + col * 0.34,
        lean: (noise(row, col + side * 20) - 0.5) * 0.16 - side * 0.2,
        kind: row > 8 ? 1 : side < 0 ? 0 : 2,
      });
/** How far each kind of page stands from the others before they join. */
const APART: readonly Vec3[] = [
  [-5.5, 0, 0],
  [0, 0, -7],
  [5.5, 0, 0],
];
const LABELS = ["Official docs", "Example code", "GitHub threads"].map((x) => paintLabel(x, PALETTE.ink, 40));
const LABEL_AT: readonly Vec3[] = [
  [-9.0, 5.7, -3],
  [0, 7.2, -21],
  [9.0, 5.7, -3],
];
const MEANING = paintLabel("By meaning", PALETTE.ink, 38);
const KEYWORD = paintLabel("By keyword", PALETTE.ink, 38);

type Beam = {
  /** 0 is off, 1 is fully lit. */
  on: number;
  at: number;
  axis: "x" | "z";
  colour: string;
};

function Pages({
  t,
  rise,
  join,
  beams,
}: {
  t: number;
  rise: readonly number[];
  join: number;
  beams: Beam[];
}) {
  const body = useRef<Instances | null>(null);
  const face = useRef<Instances | null>(null);
  const art = useMemo(
    () => ({
      page: slab(1.5, 1, 0.16, 0.05, 0.03),
      plane: new THREE.PlaneGeometry(1.4, 0.92),
      lines: paint(420, 700, paintLines),
    }),
    [],
  );
  useLayoutEffect(() => {
    const b = body.current;
    const f = face.current;
    if (!b || !f) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    PAGES.forEach((p, i) => {
      const from = APART[p.kind]!;
      const x = p.x + from[0] * (1 - join);
      const z = p.z + from[2] * (1 - join);
      const up = pop(t, rise[p.kind]! + noise(i, 2) * 0.35, 10, 7);
      let light = 0;
      c.set(COLOUR[p.kind]);
      for (const beam of beams) {
        const d = (beam.axis === "x" ? x : z) - beam.at;
        const hit = beam.on * Math.exp(-(d * d) / 1.6);
        c.lerp(new THREE.Color(beam.colour), hit * 0.9);
        light += hit;
      }
      const h = Math.max(0.01, up * p.h * (1 + light * 0.28));
      o.position.set(x, up > 0 ? h / 2 : -9, z);
      o.rotation.set(0, p.lean, 0);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      b.setMatrixAt(i, o.matrix);
      b.setColorAt(i, c);
      o.translateZ(0.09);
      o.updateMatrix();
      f.setMatrixAt(i, o.matrix);
    });
    for (const m of [b, f]) {
      m.instanceMatrix.needsUpdate = true;
      m.frustumCulled = false;
    }
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={body} args={[art.page, undefined, PAGES.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.75} />
      </instancedMesh>
      <instancedMesh ref={face} args={[art.plane, undefined, PAGES.length]}>
        <meshStandardMaterial map={art.lines} transparent roughness={0.9} />
      </instancedMesh>
    </>
  );
}

/** Scene 3: three kinds of page join into one library, then two beams search it. */
export function LibraryScene({ t, length, scene }: SceneProps) {
  const at = (w: string) => wordAt(scene.sentences, w);
  const rise = [at("docs") - 0.35, at("example") - 0.25, at("GitHub") - 0.25];
  const join = ramp(t, at("into") - 0.2, at("library") + 0.35);
  const meaning = at("meaning");
  const keyword = at("keyword");
  const x = track(t, [
    [meaning - 0.45, -15],
    [meaning + 0.75, 15],
  ]);
  const z = track(t, [
    [keyword - 0.2, 1.5],
    [keyword + 1.05, -30],
  ]);
  const shine = (from: number, to: number) => ramp(t, from, from + 0.2) * (1 - ramp(t, to - 0.25, to));
  const beams: Beam[] = [
    { on: shine(meaning - 0.45, meaning + 0.75), at: x, axis: "x", colour: PALETTE.lilacDeep },
    { on: shine(keyword - 0.2, keyword + 1.05), at: z, axis: "z", colour: PALETTE.teal },
  ];
  return (
    <Stage
      sky={PALETTE.night}
      floor={PALETTE.dusk}
      dark={0.75}
      fog={[27, 80]}
      focus={[0, 0, -3]}
      shot={{
        position: track3(t, [
          [0, [0, 8.4, 19]],
          [at("into"), [0, 8.0, 17.4]],
          [at("library") + 0.4, [0, 5.6, 12.6]],
          [length, [0, 5.0, 11.2]],
        ]),
        target: track3(t, [
          [0, [0, 1.9, -5]],
          [at("library") + 0.4, [0, 2.0, -2]],
          [length, [0, 2.0, -1]],
        ]),
        fov: 42,
      }}
    >
      <ambientLight intensity={0.55} color={PALETTE.lampLibrary} />
      <Pages t={t} rise={rise} join={join} beams={beams} />
      {beams.map((b, i) => {
        const on = b.on;
        if (on <= 0) return null;
        const bright = i ? PALETTE.tealBright : PALETTE.lilac;
        return (
          <group
            key={b.axis}
            position={i ? [0, 0, b.at] : [b.at, 0, -10]}
            rotation={[0, i ? 0 : Math.PI / 2, 0]}
          >
            <mesh position={[0, 2.2, 0]}>
              <planeGeometry args={[34, 4.4]} />
              <meshBasicMaterial
                color={bright}
                transparent
                opacity={on * 0.15}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[34, 0.05, 0.14]} />
              <meshBasicMaterial color={bright} transparent opacity={on} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {LABELS.map((draw, i) => (
        <Card
          key={i}
          w={3.5}
          h={0.86}
          r={0.3}
          colour={COLOUR[i]}
          draw={draw}
          position={[LABEL_AT[i]![0] * (1 - join * 0.45), LABEL_AT[i]![1], LABEL_AT[i]![2]]}
          scale={
            pop(t, rise[i]! + 0.15, 10, 7) *
            (1 - ramp(t, at("library") + 0.2, at("library") + 0.5)) *
            (i === 1 ? 2.1 : 1.45)
          }
        />
      ))}
      {[MEANING, KEYWORD].map((draw, i) => (
        <Card
          key={i}
          w={2.9}
          h={0.78}
          r={0.3}
          colour={i ? PALETTE.tealBright : PALETTE.lilac}
          draw={draw}
          position={[i ? 2.35 : -2.35, 4.15, 4.2]}
          rotation={[-0.12, i ? -0.1 : 0.1, 0]}
          scale={pop(t, (i ? keyword : meaning) - 0.15, 11, 7) * 0.92}
        />
      ))}
      <pointLight
        position={[0, 3.4, 6.5]}
        color={PALETTE.tealBright}
        intensity={20}
        distance={11}
        decay={1.7}
      />
      <Pilot
        pose={pose(t, {
          position: [0, 2.0 + Math.sin(t * 3) * 0.08, 4],
          yaw: track(t, [
            [0, Math.PI],
            [at("library"), Math.PI],
            [at("two"), Math.PI * 2],
          ]),
          wings: 0.9,
          wind: 0.25,
          look: [
            track(t, [
              [meaning - 0.4, 0],
              [meaning, -1],
              [keyword - 0.1, -0.6],
              [keyword + 0.2, 1],
            ]),
            0.3,
          ],
        })}
      />
    </Stage>
  );
}
