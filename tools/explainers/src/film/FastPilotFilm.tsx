import { ThreeCanvas } from "@remotion/three";
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Tokens } from "../tokens";
import { Captions } from "./Captions";
import { PALETTE } from "./palette";
import { type Film, LEAD, filmTimeline } from "./film";
import { AgentRun } from "./scenes/AgentRun";
import { Answer } from "./scenes/Answer";
import { Close, Title } from "./scenes/Close";
import { LibraryScene } from "./scenes/LibraryScene";
import { Places } from "./scenes/Places";
import { Playground } from "./scenes/Playground";
import { Question } from "./scenes/Question";
import { Sealed } from "./scenes/Sealed";
import type { SceneProps } from "./scenes/types";
import { effectCues, filmSpeech, musicVolume } from "./sound";
import { useTakeFrames } from "./take";

const SCENES: Record<string, ComponentType<SceneProps>> = {
  "01-question": Question,
  "02-places": Places,
  "03-library": LibraryScene,
  "04-answer": Answer,
  "05-agent": AgentRun,
  "06-sealed": Sealed,
  "07-playground": Playground,
  "08-close": Close,
};

/** Seconds that the coloured panels take to cross the picture. The scene changes behind them, half way. */
const WIPE = 0.62;

/** Coloured panels that cross the picture between two scenes. `x` runs from 0 to 1. */
function Wipe({ x }: { x: number }) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[PALETTE.tealBright, PALETTE.lilacDeep, PALETTE.ink].map((colour, i) => {
        const wide = [190, 170, 150][i]!;
        const k = x * x * (3 - 2 * x);
        const centre = -170 + k * 440;
        return (
          <div
            key={colour}
            style={{
              position: "absolute",
              top: "-10%",
              height: "120%",
              width: `${wide}%`,
              left: `${centre - wide / 2}%`,
              background: colour,
              transform: "skewX(-14deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

export function FastPilotFilm({ film, tokens, music }: { film: Film; tokens: Tokens; music: string }) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const frames = useTakeFrames();
  const slots = filmTimeline(film, fps);
  const now = Math.max(
    0,
    slots.findLastIndex((s) => frame >= s.from),
  );
  const slot = slots[now]!;
  const scene = film.scenes[now]!;
  const t = (frame - slot.from) / fps;
  const Scene = SCENES[scene.name];
  const end = (slots.at(-1)!.from + slots.at(-1)!.frames) / fps;
  const speech = filmSpeech(film, fps);
  const cut = slots.slice(1).find((s) => Math.abs(frame - s.from) / fps < WIPE / 2);
  if (!frames) return null;
  return (
    <AbsoluteFill style={{ background: PALETTE.lilac }}>
      <ThreeCanvas width={width} height={height} shadows="percentage" dpr={1} gl={{ antialias: true }}>
        {Scene && (
          <Scene
            key={scene.name}
            t={t}
            length={slot.frames / fps}
            scene={scene}
            film={film}
            frames={frames}
          />
        )}
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, transparent 60%, ${PALETTE.ink}4d 100%)`,
        }}
      />
      {now === slots.length - 1 && <Title t={t} scene={scene} tokens={tokens} />}
      {cut && <Wipe x={0.5 + (frame - cut.from) / fps / WIPE} />}
      {/* The last scene shows its words as a title. */}
      {now < slots.length - 1 && <Captions sentences={scene.sentences} t={t - LEAD} tokens={tokens} />}
      {film.scenes.map((s, i) => (
        <Sequence key={s.name} from={slots[i]!.from + Math.round(LEAD * fps)} name={s.name}>
          <Audio src={staticFile(`film/audio/${s.audio}`)} />
        </Sequence>
      ))}
      {effectCues(film, fps).map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * fps)} name={c.name}>
          <Audio src={staticFile(`film/effects/${c.name}.wav`)} volume={c.volume} />
        </Sequence>
      ))}
      {music && (
        <Audio
          src={staticFile(`film/${music}`)}
          loop
          loopVolumeCurveBehavior="extend"
          volume={(f) => musicVolume(f / fps, speech, end)}
        />
      )}
    </AbsoluteFill>
  );
}
