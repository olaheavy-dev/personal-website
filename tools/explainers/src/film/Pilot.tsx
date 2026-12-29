import { useMemo } from "react";
import * as THREE from "three";
import { slab } from "./art";
import { PALETTE } from "./palette";
import type { Vec3 } from "./motion";

export type PilotPose = {
  position: Vec3;
  yaw: number;
  pitch: number;
  roll: number;
  /** 1 is normal; below is squashed, above is stretched. */
  stretch: number;
  /** 1 is open, 0 is shut, above 1 is surprised. */
  eyes: number;
  /** Where it looks inside the visor, -1 to 1. */
  look: readonly [number, number];
  /** 0 is folded, 1 is spread. */
  wings: number;
  /** 0 hangs down, 1 streams behind. */
  wind: number;
  time: number;
};

const SCARF = 9;

/** The FastPilot character: a small teal aviator with a visor, goggles, a scarf and two stub wings. */
export function Pilot({ pose }: { pose: PilotPose }) {
  const geo = useMemo(
    () => ({
      body: new THREE.CapsuleGeometry(0.5, 0.32, 24, 48),
      visor: slab(0.74, 0.46, 0.2, 0.18, 0.05),
      eye: new THREE.CapsuleGeometry(0.052, 0.08, 10, 20),
      cap: new THREE.SphereGeometry(0.535, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.36),
      band: new THREE.TorusGeometry(0.487, 0.035, 14, 60),
      rim: new THREE.TorusGeometry(0.13, 0.035, 16, 36),
      lens: new THREE.SphereGeometry(0.125, 24, 16),
      collar: new THREE.TorusGeometry(0.47, 0.095, 18, 48),
      scarf: slab(0.26, 0.22, 0.06, 0.05, 0.02),
      wing: slab(0.8, 0.34, 0.08, 0.14, 0.03),
      foot: new THREE.SphereGeometry(0.15, 24, 16),
    }),
    [],
  );
  const { position, yaw, pitch, roll, stretch, eyes, look, wings, wind, time } = pose;
  const wide = 1 / Math.sqrt(stretch);
  const teal = (
    <meshPhysicalMaterial color={PALETTE.teal} roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.3} />
  );
  const cloth = <meshStandardMaterial color={PALETTE.lilac} roughness={0.85} />;
  const leather = <meshStandardMaterial color={PALETTE.lilacDeep} roughness={0.6} />;
  const brass = <meshStandardMaterial color={PALETTE.brass} metalness={0.85} roughness={0.28} />;
  return (
    <group position={position} rotation={[pitch, yaw, roll, "YXZ"]}>
      <group scale={[wide, stretch, wide]}>
        <mesh geometry={geo.body} castShadow receiveShadow>
          {teal}
        </mesh>
        <mesh geometry={geo.cap} position={[0, 0.19, -0.015]} castShadow>
          {leather}
        </mesh>
        <mesh geometry={geo.band} position={[0, 0.42, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
          <meshStandardMaterial color={PALETTE.ink} roughness={0.5} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.15, 0.5, 0.4]} rotation={[-0.55, side * 0.2, 0]}>
            <mesh geometry={geo.rim} castShadow>
              {brass}
            </mesh>
            <mesh geometry={geo.lens} scale={[1, 1, 0.35]}>
              <meshPhysicalMaterial
                color={PALETTE.tealBright}
                roughness={0.05}
                clearcoat={1}
                envMapIntensity={1.6}
              />
            </mesh>
          </group>
        ))}
        <mesh geometry={geo.visor} position={[0, 0.13, 0.42]}>
          <meshPhysicalMaterial color={PALETTE.ink} roughness={0.12} clearcoat={1} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            geometry={geo.eye}
            position={[side * 0.145 + look[0] * 0.07, 0.13 + look[1] * 0.05, 0.525]}
            scale={[Math.max(1, eyes * 0.95), Math.max(0.12, eyes), 0.35]}
          >
            <meshBasicMaterial color={PALETTE.paper} toneMapped={false} />
          </mesh>
        ))}
        <mesh geometry={geo.collar} position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          {cloth}
        </mesh>
        {Array.from({ length: SCARF }, (_, i) => {
          const k = i / (SCARF - 1);
          const wave = Math.sin(time * 13 - i * 0.85) * (0.03 + wind * 0.09) * (0.3 + k);
          return (
            <mesh
              key={i}
              geometry={geo.scarf}
              castShadow
              position={[
                0.2 + wave * 0.7,
                -0.24 - (1 - wind) * k * 0.5 + wave,
                -0.5 - k * (0.12 + wind * 1.25),
              ]}
              rotation={[wind * (Math.PI / 2) + wave * 2, 0, wave]}
            >
              {cloth}
            </mesh>
          );
        })}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.47, -0.08, -0.1]}
            rotation={[
              0,
              side * (1 - wings) * 0.9,
              side * (-1.05 * (1 - wings) + Math.sin(time * 16) * 0.16 * wings),
            ]}
          >
            <mesh
              geometry={geo.wing}
              position={[side * 0.34, 0, 0]}
              rotation={[-1.2 * wings, 0, 0]}
              castShadow
            >
              {teal}
            </mesh>
          </group>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            geometry={geo.foot}
            position={[side * 0.2, -0.62, 0.06]}
            scale={[1, 0.7, 1.25]}
            castShadow
          >
            {leather}
          </mesh>
        ))}
      </group>
    </group>
  );
}
