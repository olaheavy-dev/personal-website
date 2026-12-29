import { Composition, staticFile } from "remotion";
import cut from "../cuts/fastpilot.json";
import { FastPilotCut } from "./compositions/FastPilotCut";
import { FastPilotDemo, demoFrames } from "./compositions/FastPilotDemo";
import { FPS as DEMO_FPS } from "./compositions/parts";
import { FastPilotFilm } from "./film/FastPilotFilm";
import { type Film, filmTimeline } from "./film/film";
import { type Manifest, type Scene, loadManifest } from "./manifest";
import { cutFrames } from "./timeline";
import { previewCorpus, previewQuality, previewRetrieval, previewRunner } from "./previewScenes";
import { CorpusScene, corpusFrames } from "./scenes/CorpusScene";
import { QualityScene, qualityFrames } from "./scenes/QualityScene";
import { RetrievalScene, retrievalFrames } from "./scenes/RetrievalScene";
import { RunnerScene, runnerFrames } from "./scenes/RunnerScene";
import { useAssets } from "./useAssets";

const FPS = DEMO_FPS;

type Props = { scene: Scene };

function Retrieval({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <RetrievalScene scene={scene} tokens={tokens} /> : null;
}

function Runner({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <RunnerScene scene={scene} tokens={tokens} /> : null;
}

type DemoInput = { manifest: Manifest | null };

/** Reads the manifest that `pnpm --filter explainers prepare-footage` copied into public/footage/fastpilot. */
async function fetchManifest(): Promise<Manifest> {
  const res = await fetch(staticFile("footage/fastpilot/manifest.json"));
  if (!res.ok) throw new Error("manifest.json is missing: run pnpm --filter explainers prepare-footage");
  const json = (await res.json()) as { scenes?: { audio: string }[] };
  // prepare-footage has already checked that every audio file exists on disk.
  return loadManifest(json, new Set((json.scenes ?? []).map((s) => s.audio)));
}

function Demo({ manifest }: DemoInput) {
  const tokens = useAssets();
  return tokens && manifest ? <FastPilotDemo manifest={manifest} tokens={tokens} /> : null;
}

function Cut({ manifest }: DemoInput) {
  const tokens = useAssets();
  return tokens && manifest ? <FastPilotCut manifest={manifest} cut={cut} tokens={tokens} /> : null;
}

function Corpus({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <CorpusScene scene={scene} tokens={tokens} /> : null;
}

function Quality({ scene }: Props) {
  const tokens = useAssets();
  return tokens ? <QualityScene scene={scene} tokens={tokens} /> : null;
}

type FilmInput = { film: Film | null; music: string };

function FilmVideo({ film, music }: FilmInput) {
  const tokens = useAssets();
  return tokens && film ? <FastPilotFilm film={film} tokens={tokens} music={music} /> : null;
}

/** Reads what `pnpm --filter explainers prepare-film` checked and copied into public/film. */
async function filmMetadata({ props }: { props: FilmInput }) {
  const res = await fetch(staticFile("film/film.json"));
  if (!res.ok) throw new Error("film.json is missing: run pnpm --filter explainers prepare-film");
  const film = (await res.json()) as Film;
  const last = filmTimeline(film, FPS).at(-1)!;
  return { durationInFrames: last.from + last.frames, props: { ...props, film } };
}

export function Root() {
  return (
    <>
      <Composition
        id="FastPilotFilm"
        component={FilmVideo}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={1}
        defaultProps={{ film: null, music: "music.mp3" } as FilmInput}
        calculateMetadata={filmMetadata}
      />
      <Composition
        id="FastPilotDemo"
        component={Demo}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={1}
        defaultProps={{ manifest: null } as DemoInput}
        calculateMetadata={async () => {
          const manifest = await fetchManifest();
          return { durationInFrames: demoFrames(manifest), props: { manifest } };
        }}
      />
      <Composition
        id="FastPilotCut"
        component={Cut}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={cutFrames(cut, FPS)}
        defaultProps={{ manifest: null } as DemoInput}
        calculateMetadata={async () => ({ props: { manifest: await fetchManifest() } })}
      />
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
      <Composition
        id="corpus"
        component={Corpus}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={corpusFrames(previewCorpus, FPS)}
        defaultProps={{ scene: previewCorpus }}
        calculateMetadata={({ props }) => ({ durationInFrames: corpusFrames(props.scene, FPS) })}
      />
      <Composition
        id="quality"
        component={Quality}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={qualityFrames(previewQuality, FPS)}
        defaultProps={{ scene: previewQuality }}
        calculateMetadata={({ props }) => ({ durationInFrames: qualityFrames(props.scene, FPS) })}
      />
    </>
  );
}
