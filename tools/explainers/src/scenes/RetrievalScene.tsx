import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../manifest";
import { sceneFrames, stepAt } from "../timing";
import type { Tokens } from "../tokens";
import { Arrow, Chip, Header, Node, Stage, useLit } from "../ui";

// Every word on screen is here, so the owner can approve the copy in one place.
// Source: FastPilot wiki/component-architecture.md (RAG pipeline). The only number is "ten":
// wiki/component-architecture.md:32 (rerank top 50 to top 10) and app/config.py rerank_top_k=10.
// The Gemini box claims no more than the narration: app/prompts/templates.py tells the model to use only the given
// context, but nothing enforces it, so the label only says it generates answers from the retrieved chunks.
export const RETRIEVAL_LABELS = {
  title: "How an answer is built",
  steps: ["The stack", "Two searches", "Rerank", "Answer"],
  backend: "FastAPI backend",
  app: "Streamlit app",
  streams: "streams each answer",
  question: "Your question",
  qdrant: "Qdrant",
  qdrantSub: "Searches the docs two ways at once",
  byMeaning: "By meaning",
  byWords: "By exact words",
  rerank: "Voyage reranker",
  rerankSub: "Keeps the ten best passages",
  gemini: "Gemini",
  geminiSub: "Generates answers from the retrieved chunks",
  answer: "Answer with citations",
};

/** Share of the scene for each step, in seconds of narration (23.19 s in total; the last step starts at the pause before "The Gemini model", about 20.1 s). */
export const RETRIEVAL_WEIGHTS = [6, 6.7, 7.4, 3.1];

export function retrievalFrames(scene: Pick<Scene, "seconds">, fps: number): number {
  return sceneFrames(scene, fps);
}

export function RetrievalScene({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = retrievalFrames(scene, fps);
  const L = RETRIEVAL_LABELS;
  const active = stepAt(frame, total, RETRIEVAL_WEIGHTS);
  const s0 = useLit(0, total, RETRIEVAL_WEIGHTS);
  const s1 = useLit(1, total, RETRIEVAL_WEIGHTS);
  const s2 = useLit(2, total, RETRIEVAL_WEIGHTS);
  const s3 = useLit(3, total, RETRIEVAL_WEIGHTS);
  const ty = 450;
  const hh = 340;
  const cy = ty + hh / 2;
  return (
    <Stage tokens={tokens}>
      <Header tokens={tokens} title={L.title} steps={L.steps} active={active} />
      <Node tokens={tokens} x={160} y={250} w={560} h={110} lit={s0} fill={tokens.lilac} title={L.backend} />
      <Node tokens={tokens} x={1200} y={250} w={560} h={110} lit={s0} fill={tokens.lilac} title={L.app} />
      <Arrow tokens={tokens} from={[740, 305]} to={[1180, 305]} lit={s0} label={L.streams} />

      <Node
        tokens={tokens}
        x={160}
        y={cy - 55}
        w={340}
        h={110}
        lit={s1}
        fill={tokens.lilac}
        title={L.question}
      />
      <Arrow tokens={tokens} from={[510, cy]} to={[570, cy]} lit={s1} />
      <Node
        tokens={tokens}
        x={580}
        y={ty}
        w={420}
        h={hh}
        lit={s1}
        fill={tokens.lilac}
        title={L.qdrant}
        sub={L.qdrantSub}
      >
        <Chip tokens={tokens} text={L.byMeaning} show={s1} />
        <Chip tokens={tokens} text={L.byWords} show={s1} />
      </Node>
      <Arrow tokens={tokens} from={[1010, cy]} to={[1070, cy]} lit={s2} />
      <Node
        tokens={tokens}
        x={1080}
        y={ty}
        w={340}
        h={hh}
        lit={s2}
        fill={tokens.teal}
        title={L.rerank}
        sub={L.rerankSub}
      />
      <Arrow tokens={tokens} from={[1430, cy]} to={[1490, cy]} lit={s3} />
      <Node
        tokens={tokens}
        x={1500}
        y={ty}
        w={260}
        h={hh}
        lit={s3}
        fill={tokens.teal}
        title={L.gemini}
        sub={L.geminiSub}
      />

      <Node tokens={tokens} x={1000} y={890} w={760} h={110} lit={s3} fill={tokens.lilac} title={L.answer} />
      <Arrow tokens={tokens} from={[1630, ty + hh + 10]} to={[1630, 880]} lit={s3} />
    </Stage>
  );
}
