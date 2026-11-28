import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../manifest";
import { sceneFrames, stepAt } from "../timing";
import type { Tokens } from "../tokens";
import { Arrow, Header, Node, Stage, useLit } from "../ui";

// Every word on screen is here, so the owner can approve the copy in one place.
// Numbers: FastPilot docs/scoping.md (4 sources, 514 documents into 4,232 chunks). The narration says
// "about 4,200", so the screen does too. The four sources are the ones the narration names.
export const CORPUS_LABELS = {
  title: "Where the answers come from",
  steps: ["Four sources", "Chunks", "Searchable"],
  sources: ["FastAPI docs", "Full-stack template", "GitHub issues", "GitHub discussions"],
  documents: "514 documents",
  chunks: "Split into about 4,200 chunks",
  qdrant: "Qdrant",
  qdrantSub: "Searchable",
};

/** Share of the scene for each step: the first sentence, then the numbers, then the search store. */
export const CORPUS_WEIGHTS = [6, 3, 2];

export function corpusFrames(scene: Pick<Scene, "seconds">, fps: number): number {
  return sceneFrames(scene, fps);
}

export function CorpusScene({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = corpusFrames(scene, fps);
  const L = CORPUS_LABELS;
  const active = stepAt(frame, total, CORPUS_WEIGHTS);
  const s0 = useLit(0, total, CORPUS_WEIGHTS);
  const s1 = useLit(1, total, CORPUS_WEIGHTS);
  const s2 = useLit(2, total, CORPUS_WEIGHTS);
  return (
    <Stage tokens={tokens}>
      <Header tokens={tokens} title={L.title} steps={L.steps} active={active} />
      {L.sources.map((name, i) => (
        <Node
          key={name}
          tokens={tokens}
          x={160}
          y={290 + i * 120}
          w={520}
          h={96}
          lit={s0}
          fill={tokens.lilac}
          title={name}
        />
      ))}
      <Arrow tokens={tokens} from={[700, 530]} to={[820, 530]} lit={s1} />
      <Node
        tokens={tokens}
        x={830}
        y={390}
        w={500}
        h={280}
        lit={s1}
        fill={tokens.lilac}
        title={L.documents}
        sub={L.chunks}
      />
      <Arrow tokens={tokens} from={[1350, 530]} to={[1450, 530]} lit={s2} />
      <Node
        tokens={tokens}
        x={1460}
        y={430}
        w={300}
        h={200}
        lit={s2}
        fill={tokens.teal}
        title={L.qdrant}
        sub={L.qdrantSub}
      />
    </Stage>
  );
}
