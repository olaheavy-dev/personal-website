import { useMemo } from "react";
import * as THREE from "three";
import { CODE_CARD, paintCode, paintLabel, paintResult } from "../art";
import { PALETTE } from "../palette";
import { fitCode, printed, wordAt } from "../film";
import { type Vec3, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const SIZE: Vec3 = [5.3, 3.3, 2.6];
const AT: Vec3 = [-0.45, 1.72, 0];
const NETWORK = paintLabel("Network", PALETTE.ink, 33);
const KEYS = paintLabel("Keys", PALETTE.ink, 33);

/** Something outside that flies at the glass at `hit` and bounces off it. */
function Outsider({
  t,
  hit,
  y,
  draw,
  w,
}: {
  t: number;
  hit: number;
  y: number;
  draw: typeof NETWORK;
  w: number;
}) {
  const wall = AT[0] + SIZE[0] / 2 + w / 2 + 0.06;
  const after = Math.max(0, t - hit);
  const x = wall + (t < hit ? (hit - t) * 8 : 0.55 * (1 - Math.exp(-5 * after)));
  return (
    <Card
      w={w}
      h={0.74}
      r={0.26}
      colour={PALETTE.lilac}
      draw={draw}
      position={[x, y - ramp(t, hit, hit + 0.8) * 0.12, 0.9]}
      rotation={[0, 0, Math.exp(-4 * after) * (after > 0 ? 1 : 0) * Math.sin(after * 15) * 0.22]}
      opacity={1 - 0.45 * ramp(t, hit + 0.5, hit + 1.1)}
    />
  );
}

/** Scene 6: the code runs inside a sealed glass box, and the box is swept clean afterwards. */
export function Sealed({ t, length, scene, film }: SceneProps) {
  const at = (w: string) => wordAt(scene.sentences, w);
  const network = at("network") + 0.05;
  const keys = at("keys") + 0.05;
  const clean = at("clean-up") + 0.05;
  const art = useMemo(
    () => ({
      box: new THREE.BoxGeometry(...SIZE),
      edges: new THREE.EdgesGeometry(new THREE.BoxGeometry(...SIZE)),
      code: paintCode(fitCode(film.agent.code, 'if message["type"]', CODE_CARD.cols, 7)),
      result: paintResult(film.agent.exit_code, printed(film.agent.stdout)),
    }),
    [film],
  );
  const knock = [network, keys].reduce((a, x) => a + (t > x ? Math.exp(-5 * (t - x)) : 0), 0);
  const sweep = ramp(t, clean, clean + 0.75);
  const left = AT[0] - SIZE[0] / 2;
  const x = left + sweep * SIZE[0];
  const gone = ramp(t, clean + 0.1, clean + 0.6);
  return (
    <Stage
      sky={PALETTE.night}
      floor={PALETTE.dusk}
      dark={0.65}
      fog={[15, 42]}
      shot={{
        position: track3(t, [
          [0, [-3.0, 3.4, 10.6]],
          [length, [1.2, 3.0, 10.8]],
        ]),
        target: [0, 1.55, 0],
      }}
    >
      <ambientLight intensity={0.6} color={PALETTE.lampLilac} />
      <pointLight
        position={[AT[0], 4.2, 3.5]}
        color={PALETTE.tealBright}
        intensity={26 + knock * 30}
        distance={13}
        decay={1.7}
      />
      <Card
        w={CODE_CARD.w}
        h={CODE_CARD.h}
        d={0.2}
        r={0.2}
        colour={PALETTE.ink}
        draw={art.code}
        position={[AT[0], 2.12, -0.2]}
        scale={0.66 * (1 - gone)}
      />
      <Card
        w={6}
        h={0.72}
        d={0.18}
        r={0.2}
        colour={PALETTE.passed}
        draw={art.result}
        position={[AT[0], 0.72, 0.35]}
        scale={0.7 * pop(t, 0.9, 11, 7) * (1 - gone)}
      />
      {sweep > 0 && sweep < 1 && (
        <mesh position={[x, AT[1], 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[SIZE[2], SIZE[1]]} />
          <meshBasicMaterial
            color={PALETTE.tealBright}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
      <mesh geometry={art.box} position={AT}>
        <meshPhysicalMaterial
          color={PALETTE.glass}
          transparent
          opacity={0.13 + knock * 0.16}
          roughness={0.04}
          clearcoat={1}
          envMapIntensity={2.2}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={art.edges} position={AT}>
        <lineBasicMaterial color={PALETTE.tealBright} toneMapped={false} />
      </lineSegments>
      {/* thicker posts, because lines are always one pixel wide */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[AT[0] + (sx * SIZE[0]) / 2, AT[1], (sz * SIZE[2]) / 2]}>
            <boxGeometry args={[0.045, SIZE[1], 0.045]} />
            <meshBasicMaterial color={PALETTE.tealBright} toneMapped={false} />
          </mesh>
        )),
      )}
      {[-1, 1].flatMap((sy) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sy}${sz}`} position={[AT[0], AT[1] + (sy * SIZE[1]) / 2, (sz * SIZE[2]) / 2]}>
            <boxGeometry args={[SIZE[0], 0.045, 0.045]} />
            <meshBasicMaterial color={PALETTE.tealBright} toneMapped={false} />
          </mesh>
        )),
      )}
      <Outsider t={t} hit={network} y={2.75} draw={NETWORK} w={2.1} />
      <Outsider t={t} hit={keys} y={1.65} draw={KEYS} w={1.5} />
      <Pilot
        pose={pose(t, {
          position: [-4.0, 0.72, 1.7],
          yaw: track(t, [
            [0, 0.6],
            [network, 0.75],
            [clean, 0.6],
            [length, 0.25],
          ]),
          look: [
            track(t, [
              [clean, 0.8],
              [length, 0],
            ]),
            0.5,
          ],
          eyes: 1 + 0.25 * Math.min(1, knock),
          wings: 0.7 * ramp(t, clean + 0.6, clean + 0.8),
        })}
      />
    </Stage>
  );
}
