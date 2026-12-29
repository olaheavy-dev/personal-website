import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

let cached: Promise<HTMLImageElement[]> | null = null;

async function load(): Promise<HTMLImageElement[]> {
  const count = Number(await (await fetch(staticFile("film/take/count.txt"))).text());
  if (!(count > 0))
    throw new Error("the recording's frames are missing: run pnpm --filter explainers prepare-film");
  return Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const image = new Image();
      image.src = staticFile(`film/take/${String(i + 1).padStart(4, "0")}.jpg`);
      await image.decode();
      return image;
    }),
  );
}

/** Every frame of the Playground recording. All are loaded first, so any video frame can be drawn on its own. */
export function useTakeFrames(): HTMLImageElement[] | null {
  const [frames, setFrames] = useState<HTMLImageElement[] | null>(null);
  useEffect(() => {
    const handle = delayRender("the Playground recording");
    cached ??= load();
    cached.then((f) => {
      setFrames(f);
      continueRender(handle);
    }, cancelRender);
  }, []);
  return frames;
}
