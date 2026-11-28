import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../manifest";
import { sceneFrames, stepAt } from "../timing";
import { type Tokens, px } from "../tokens";
import { Arrow, Chip, Header, Node, Stage, useLit } from "../ui";

// Every word on screen is here, so the owner can approve the copy in one place.
// Source: FastPilot wiki/component-architecture.md (Runner sidecar). No numbers on screen.
export const RUNNER_LABELS = {
  title: "Where your code runs",
  steps: ["Your code", "Locked in", "Kept apart", "Cleaned up"],
  code: "Your code",
  runner: "A separate runner",
  noNetwork: "No network",
  noKeys: "No keys",
  ownUser: "Runs use separate users",
  limits: "Time, memory and processes limited",
  cleaned: "Leftover files and processes removed",
  output: "Output",
};

/** Share of the scene for each step, in seconds of narration (11.69 s in total). */
export const RUNNER_WEIGHTS = [1, 2.5, 4.5, 3.69];

export function runnerFrames(scene: Pick<Scene, "seconds">, fps: number): number {
  return sceneFrames(scene, fps);
}

export function RunnerScene({ scene, tokens }: { scene: Scene; tokens: Tokens }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = runnerFrames(scene, fps);
  const L = RUNNER_LABELS;
  const active = stepAt(frame, total, RUNNER_WEIGHTS);
  const s0 = useLit(0, total, RUNNER_WEIGHTS);
  const s1 = useLit(1, total, RUNNER_WEIGHTS);
  const s2 = useLit(2, total, RUNNER_WEIGHTS);
  const s3 = useLit(3, total, RUNNER_WEIGHTS);
  return (
    <Stage tokens={tokens}>
      <Header tokens={tokens} title={L.title} steps={L.steps} active={active} />
      <Node tokens={tokens} x={160} y={440} w={400} h={200} lit={s0} fill={tokens.lilac} title={L.code} />
      <Arrow tokens={tokens} from={[570, 540]} to={[670, 540]} lit={s1} />
      <Node
        tokens={tokens}
        x={680}
        y={330}
        w={720}
        h={420}
        lit={s1}
        fill={tokens.teal}
        title={L.runner}
        dashed
      >
        <div style={{ display: "flex", gap: px(tokens.space[2]) }}>
          <Chip tokens={tokens} text={L.noNetwork} show={s1} />
          <Chip tokens={tokens} text={L.noKeys} show={s1} />
        </div>
        <Chip tokens={tokens} text={L.limits} show={s1} />
        <Chip tokens={tokens} text={L.ownUser} show={s2} />
        <Chip tokens={tokens} text={L.cleaned} show={s3} />
      </Node>
      <Arrow tokens={tokens} from={[1410, 540]} to={[1500, 540]} lit={s3} />
      <Node tokens={tokens} x={1510} y={460} w={250} h={160} lit={s3} fill={tokens.lilac} title={L.output} />
    </Stage>
  );
}
