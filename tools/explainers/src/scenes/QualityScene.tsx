import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../manifest";
import { sceneFrames, stepAt } from "../timing";
import type { Tokens } from "../tokens";
import { Arrow, Header, Node, Stage, useLit } from "../ui";

// Every word on screen is here, so the owner can approve the copy in one place.
// Source: FastPilot docs/evaluation-strategy.md: golden dataset of 12 questions, v3 faithfulness 0.952 (a mean),
// said as "about 95 percent" in the narration. No claim about how often it runs.
export const QUALITY_LABELS = {
  title: "How we check the answers",
  steps: ["Questions", "Answers", "Claims checked", "Result"],
  questions: "A fixed set of FastAPI questions",
  answers: "Answers",
  checked: "Claims checked against sources",
  result: "About 95%",
  resultSub: "of claims backed by sources",
};

/** Share of the scene for each step: the first sentence, then the second one in three parts. */
export const QUALITY_WEIGHTS = [3, 1.5, 2, 2.5];

export function qualityFrames(scene: Pick<Scene, "seconds">, fps: number): number {
  return sceneFrames(scene, fps);
}

export function QualityScene({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = qualityFrames(scene, fps);
  const L = QUALITY_LABELS;
  const active = stepAt(frame, total, QUALITY_WEIGHTS);
  const s0 = useLit(0, total, QUALITY_WEIGHTS);
  const s1 = useLit(1, total, QUALITY_WEIGHTS);
  const s2 = useLit(2, total, QUALITY_WEIGHTS);
  const s3 = useLit(3, total, QUALITY_WEIGHTS);
  return (
    <Stage tokens={tokens}>
      <Header tokens={tokens} title={L.title} steps={L.steps} active={active} />
      <Node
        tokens={tokens}
        x={160}
        y={420}
        w={340}
        h={240}
        lit={s0}
        fill={tokens.lilac}
        title={L.questions}
      />
      <Arrow tokens={tokens} from={[510, 540]} to={[590, 540]} lit={s1} />
      <Node tokens={tokens} x={600} y={420} w={300} h={240} lit={s1} fill={tokens.lilac} title={L.answers} />
      <Arrow tokens={tokens} from={[910, 540]} to={[990, 540]} lit={s2} />
      <Node tokens={tokens} x={1000} y={420} w={400} h={240} lit={s2} fill={tokens.lilac} title={L.checked} />
      <Arrow tokens={tokens} from={[1410, 540]} to={[1480, 540]} lit={s3} />
      <Node
        tokens={tokens}
        x={1490}
        y={420}
        w={270}
        h={290}
        lit={s3}
        fill={tokens.teal}
        title={L.result}
        sub={L.resultSub}
      />
    </Stage>
  );
}
