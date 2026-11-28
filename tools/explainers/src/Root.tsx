import { useEffect, useState } from "react";
import { Composition, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { Scene } from "./manifest";
import { previewRetrieval, previewRunner } from "./previewScenes";
import { RetrievalScene, retrievalFrames } from "./scenes/RetrievalScene";
import { RunnerScene, runnerFrames } from "./scenes/RunnerScene";
import type { Tokens } from "./tokens";

const FPS = 30;

/** Loads the site colours and fonts that `pnpm --filter explainers prepare-assets` copied into public/. */
function useAssets(): Tokens | null {
  const [tokens, setTokens] = useState<Tokens | null>(null);
  useEffect(() => {
    const handle = delayRender("tokens and fonts");
    (async () => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = staticFile("fonts/fonts.css");
      document.head.appendChild(link);
      await new Promise((ok, fail) => {
        link.onload = ok;
        link.onerror = () =>
          fail(new Error("fonts.css is missing: run pnpm --filter explainers prepare-assets"));
      });
      await Promise.all(
        ['700 40px "Bricolage Grotesque"', "400 28px Geist", '500 26px "Geist Mono"'].map((f) =>
          document.fonts.load(f, "Aa'"),
        ),
      );
      const res = await fetch(staticFile("tokens.json"));
      if (!res.ok) throw new Error("tokens.json is missing: run pnpm --filter explainers prepare-assets");
      setTokens((await res.json()) as Tokens);
      continueRender(handle);
    })().catch((e) => cancelRender(e));
  }, []);
  return tokens;
}

type Props = { scene: Scene };

function Retrieval({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <RetrievalScene scene={scene} tokens={tokens} /> : null;
}

function Runner({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <RunnerScene scene={scene} tokens={tokens} /> : null;
}

export function Root() {
  return (
    <>
      <Composition
        id="retrieval"
        component={Retrieval}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={retrievalFrames(previewRetrieval, FPS)}
        defaultProps={{ scene: previewRetrieval }}
        calculateMetadata={({ props }) => ({ durationInFrames: retrievalFrames(props.scene, FPS) })}
      />
      <Composition
        id="runner"
        component={Runner}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={runnerFrames(previewRunner, FPS)}
        defaultProps={{ scene: previewRunner }}
        calculateMetadata={({ props }) => ({ durationInFrames: runnerFrames(props.scene, FPS) })}
      />
    </>
  );
}
