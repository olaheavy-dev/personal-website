import { useMemo } from "react";
import * as THREE from "three";
import { paintLabel, slab } from "../art";
import { PALETTE } from "../palette";
import { SEND_CLICK, cueAt, takeTime, wordAt } from "../film";
import { type Vec3, pop, ramp, track, track3 } from "../motion";
import { Pilot } from "../Pilot";
import { Card, Stage, pose } from "../Stage";
import type { SceneProps } from "./types";

const W = 7.68;
const H = 4.8;
const AT: Vec3 = [0, 3.05, 0];
const FAST = paintLabel("Sped up", PALETTE.white, 24, "body");
/** A point of the 1600 by 1000 recording, on the screen in the 3D world. */
const on = (x: number, y: number): Vec3 => [AT[0] + (x / 1600 - 0.5) * W, AT[1] - (y / 1000 - 0.5) * H, 0.2];

function cursorShape() {
  const s = new THREE.Shape();
  const points = [
    [0, 0],
    [0, -0.5],
    [0.12, -0.39],
    [0.21, -0.58],
    [0.3, -0.54],
    [0.21, -0.35],
    [0.37, -0.35],
  ] as const;
  s.moveTo(0, 0);
  points.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
}

/** Scene 7: the real Playground, recorded on the live site, on a screen in the 3D world. */
export function Playground({ t, length, scene, film, frames }: SceneProps) {
  const change = cueAt(scene.sentences, 1);
  const marks = {
    send: SEND_CLICK,
    sent: 2.35,
    edited: change + 1.05,
    ran: wordAt(scene.sentences, "see") + 0.25,
  };
  const at = takeTime(t, film.take, marks);
  const image = frames[Math.min(frames.length - 1, Math.round((at - film.take.send) * 30))]!;
  const map = useMemo(() => {
    const x = new THREE.Texture(image);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 16;
    x.needsUpdate = true;
    return x;
  }, [image]);
  const art = useMemo(
    () => ({ frame: slab(W + 0.42, H + 0.42, 0.34, 0.26, 0.06), cursor: cursorShape() }),
    [],
  );
  const near = ramp(t, marks.sent - 0.25, change + 0.15);
  const cursor = track3(t, [
    [0.25, on(1010, 890)],
    [marks.send - 0.15, on(690, 795)],
    [marks.sent, on(690, 795)],
    [change + 0.1, on(735, 392)],
    [marks.edited - 0.05, on(735, 392)],
    [marks.edited + 0.22, on(628, 690)],
    [marks.ran + 0.3, on(628, 690)],
    [marks.ran + 0.9, on(1230, 930)],
  ]);
  const press = [marks.send, marks.edited + 0.3].reduce((a, x) => a + Math.exp(-((t - x) ** 2) / 0.006), 0);
  return (
    <Stage
      sky={PALETTE.lilac}
      floor={PALETTE.floor}
      shot={{
        position: track3(t, [
          [0, [-0.75, 2.3, 6.7]],
          [marks.send + 0.15, [-0.75, 2.15, 6.0]],
          [marks.sent - 0.25, [-0.35, 2.9, 7.6]],
          [change + 0.15, [on(945, 420)[0], on(945, 420)[1], 4.6]],
          [marks.ran - 0.35, [on(945, 500)[0], on(945, 500)[1], 4.7]],
          [marks.ran + 0.45, [on(945, 770)[0], on(945, 770)[1], 3.9]],
          [length, [on(945, 780)[0], on(945, 780)[1], 3.7]],
        ]),
        target: track3(t, [
          [0, [-0.75, 1.95, 0]],
          [marks.send + 0.15, [-0.75, 1.9, 0]],
          [marks.sent - 0.25, [-0.3, 2.85, 0]],
          [change + 0.15, [on(945, 440)[0], on(945, 440)[1], 0]],
          [marks.ran - 0.35, [on(945, 530)[0], on(945, 530)[1], 0]],
          [marks.ran + 0.45, [on(945, 800)[0], on(945, 800)[1], 0]],
        ]),
      }}
    >
      <mesh geometry={art.frame} position={[AT[0], AT[1], -0.12]} castShadow receiveShadow>
        <meshPhysicalMaterial color={PALETTE.ink} roughness={0.4} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 0.32, -0.3]} castShadow>
        <boxGeometry args={[1.5, 0.7, 0.24]} />
        <meshStandardMaterial color={PALETTE.inkSoft} roughness={0.6} />
      </mesh>
      <mesh position={[AT[0], AT[1], 0.09]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={map} toneMapped={false} fog={false} />
      </mesh>
      <Card
        w={1.15}
        h={0.36}
        d={0.08}
        r={0.16}
        colour={PALETTE.lilacDeep}
        draw={FAST}
        position={
          near < 0.5 ? [W / 2 - 0.75, AT[1] + H / 2 - 0.75, 0.2] : [on(1270, 0)[0], on(0, 170)[1], 0.2]
        }
        scale={(0.8 - 0.42 * near) * (1 - ramp(t, marks.ran, marks.ran + 0.2))}
      />
      <mesh
        geometry={art.cursor}
        position={[cursor[0], cursor[1], cursor[2] - press * 0.08]}
        scale={0.5 * pop(t, 0.2, 10, 8) * (1 - press * 0.2)}
        castShadow
      >
        <meshStandardMaterial
          color={PALETTE.paper}
          roughness={0.4}
          emissive={PALETTE.paper}
          emissiveIntensity={0.35}
        />
      </mesh>
      <Pilot
        pose={pose(t, {
          position: track3(t, [
            [0, [-2.95, 0.72, 1.3]],
            [marks.send, [-2.85, 0.95, 1.3]],
            [marks.send + 0.2, [-2.95, 0.72, 1.3]],
            [marks.sent + 0.2, [-5.4, 0.72, 1.6]],
          ]),
          yaw: track(t, [
            [0, 0.8],
            [0.8, 0.7],
            [marks.sent, 0.4],
          ]),
          look: [0.6, 0.7],
          wings: pop(t, 0.35, 10, 7) * (1 - ramp(t, 0.9, 1.3)),
        })}
      />
    </Stage>
  );
}
