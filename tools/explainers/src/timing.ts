/** How many frames a scene lasts: its narration length, rounded up to a whole frame. */
export function sceneFrames(scene: { seconds: number }, fps: number): number {
  return Math.ceil(scene.seconds * fps);
}

/** Which step is lit at a frame. Each step gets a share of the scene in proportion to its weight. */
export function stepAt(frame: number, total: number, weights: readonly number[]): number {
  const sum = weights.reduce((a, b) => a + b, 0);
  let edge = 0;
  for (let i = 0; i < weights.length; i++) {
    edge += (weights[i]! / sum) * total;
    if (frame < edge) return i;
  }
  return weights.length - 1;
}

/** The frame a step starts lighting up. */
export function stepStart(step: number, total: number, weights: readonly number[]): number {
  const sum = weights.reduce((a, b) => a + b, 0);
  let edge = 0;
  for (let i = 0; i < step; i++) edge += (weights[i]! / sum) * total;
  return edge;
}
