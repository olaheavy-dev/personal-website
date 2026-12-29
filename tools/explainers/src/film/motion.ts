// Pure motion helpers for the film. Every value is a function of time in seconds, so any frame can be
// rendered on its own and the frame rate can change without retiming the scene.
export type Vec3 = readonly [number, number, number];
type Key<V> = readonly [time: number, value: V];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 before `from`, 1 after `to`, smooth in between. */
export function ramp(t: number, from: number, to: number): number {
  const x = clamp01((t - from) / (to - from));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** A damped spring from 0 to 1 that starts at `at` and overshoots a little. */
export function pop(t: number, at: number, speed = 11, damping = 6): number {
  const x = t - at;
  return x <= 0 ? 0 : 1 - Math.exp(-damping * x) * Math.cos(speed * x);
}

/** A smooth curve through the keys. It rests at the first and last key and never stops in between. */
export function track(t: number, keys: readonly Key<number>[]): number {
  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  if (t <= first[0]) return first[1];
  if (t >= last[0]) return last[1];
  const i = keys.findIndex((k) => k[0] > t) - 1;
  const [t0, v0] = keys[i]!;
  const [t1, v1] = keys[i + 1]!;
  const span = t1 - t0;
  // Flat at a turning point, so the curve does not swing past a key (monotone cubic).
  const slope = (j: number) => {
    const a = keys[j - 1];
    const b = keys[j]!;
    const c = keys[j + 1];
    if (!a || !c) return 0;
    const before = (b[1] - a[1]) / (b[0] - a[0]);
    const after = (c[1] - b[1]) / (c[0] - b[0]);
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  const s = (t - t0) / span;
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * v0 +
    (s3 - 2 * s2 + s) * span * slope(i) +
    (-2 * s3 + 3 * s2) * v1 +
    (s3 - s2) * span * slope(i + 1)
  );
}

export function track3(t: number, keys: readonly Key<Vec3>[]): Vec3 {
  const axis = (n: 0 | 1 | 2) =>
    track(
      t,
      keys.map(([time, v]) => [time, v[n]] as const),
    );
  return [axis(0), axis(1), axis(2)];
}

/** A repeatable value from 0 to 1 for a pair of whole numbers. */
export function noise(a: number, b: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
