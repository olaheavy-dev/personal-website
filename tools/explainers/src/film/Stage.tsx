import { useThree } from "@react-three/fiber";
import { type ReactNode, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { type Draw, paint, paintGlow, slab } from "./art";
import { PALETTE } from "./palette";
import { type Vec3, clamp01 } from "./motion";
import type { PilotPose } from "./Pilot";

// three is untyped here (see three.d.ts), so these name the few members the film changes by hand.
type Root = {
  gl: unknown;
  camera: {
    fov: number;
    near: number;
    far: number;
    position: { set(x: number, y: number, z: number): void };
    lookAt(x: number, y: number, z: number): void;
    updateProjectionMatrix(): void;
  };
  scene: { background: unknown; fog: unknown; environment: unknown; environmentIntensity: number };
};
type Light = {
  target: { position: { set(x: number, y: number, z: number): void }; updateMatrixWorld(): void };
};

export type Shot = { position: Vec3; target: Vec3; fov?: number };

type StageProps = {
  shot: Shot;
  sky: string;
  /** null for a scene in the air. */
  floor: string | null;
  /** 0 is a bright desk, 1 is the dark library. */
  dark?: number;
  /** Where the light and the shadows are centred. */
  focus?: Vec3;
  fog?: readonly [near: number, far: number];
  children: ReactNode;
};

/** The camera, light, sky and floor that every scene stands on. */
export function Stage({
  shot,
  sky,
  floor,
  dark = 0,
  focus = [0, 0, 0],
  fog = [18, 60],
  children,
}: StageProps) {
  const get = useThree((s: { get: () => unknown }) => s.get) as () => Root;
  const sun = useRef<Light | null>(null);
  useLayoutEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }, [get]);
  useLayoutEffect(() => {
    const { camera, scene } = get();
    camera.position.set(...shot.position);
    camera.fov = shot.fov ?? 36;
    camera.near = 0.1;
    camera.far = 140;
    camera.lookAt(...shot.target);
    camera.updateProjectionMatrix();
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, fog[0], fog[1]);
    scene.environmentIntensity = 0.6 - dark * 0.32;
    sun.current?.target.position.set(focus[0], 0, focus[2] - 2);
    sun.current?.target.updateMatrixWorld();
  });
  return (
    <>
      <directionalLight
        ref={sun}
        position={[focus[0] - 6, 12, focus[2] + 7]}
        intensity={2.4 - dark * 1.2}
        color={dark > 0.5 ? PALETTE.sunNight : PALETTE.sunDay}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={16}
        shadow-camera-bottom={-13}
        shadow-camera-far={48}
      />
      {floor && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[260, 260]} />
          <meshStandardMaterial color={floor} roughness={0.85} />
        </mesh>
      )}
      {children}
    </>
  );
}

type CardProps = {
  w: number;
  h: number;
  d?: number;
  r?: number;
  colour?: string;
  /** Must keep its identity between frames (a module constant or useMemo), or it is redrawn every frame. */
  draw?: Draw;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  /** 0 to 1: a halo of light around the card. */
  glow?: number;
  glowColour?: string;
  opacity?: number;
  children?: ReactNode;
};

/** A slab with something painted on its face. */
export function Card({
  w,
  h,
  d = 0.14,
  r = 0.14,
  colour = PALETTE.paper,
  draw,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  glow = 0,
  glowColour = PALETTE.tealBright,
  opacity = 1,
  children,
}: CardProps) {
  const body = useMemo(() => slab(w, h, d, r, Math.min(0.04, d / 3)), [w, h, d, r]);
  const halo = useMemo(() => slab(w + 0.14, h + 0.14, d * 0.5, r + 0.04, 0.02), [w, h, d, r]);
  const face = useMemo(() => (draw ? paint(w * 100, h * 100, draw, 3) : null), [draw, w, h]);
  const light = useMemo(() => paint(256, 256, paintGlow), []);
  if (scale <= 0.001 || opacity <= 0.001) return null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {glow > 0.01 && (
        <>
          <mesh position={[0, 0, -0.4]}>
            <planeGeometry args={[w * 2.3, h * 2.3]} />
            <meshBasicMaterial
              map={light}
              color={glowColour}
              transparent
              opacity={0.55 * clamp01(glow)}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              fog={false}
            />
          </mesh>
          <mesh geometry={halo} position={[0, 0, -0.04]}>
            <meshBasicMaterial color={glowColour} toneMapped={false} transparent opacity={clamp01(glow)} />
          </mesh>
        </>
      )}
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color={colour} roughness={0.6} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      {face && (
        <mesh position={[0, 0, d / 2 + 0.006]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={face} transparent toneMapped={false} opacity={opacity} />
        </mesh>
      )}
      {children}
    </group>
  );
}

const BLINKS = [0.9, 3.1, 5.6, 7.9, 10.2];

/** A calm standing pilot. Scenes change only what they need. */
export function pose(t: number, p: Partial<PilotPose> & { position: Vec3 }): PilotPose {
  const blink = BLINKS.reduce((a, b) => a * (1 - Math.exp(-(((t - b) / 0.045) ** 2))), 1);
  return {
    yaw: 0,
    pitch: 0,
    roll: 0,
    stretch: 1 + Math.sin(t * 2.6) * 0.012,
    look: [0, 0],
    wings: 0,
    wind: 0,
    time: t,
    ...p,
    eyes: blink * (p.eyes ?? 1),
  };
}
