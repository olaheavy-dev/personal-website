import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { type Tokens, px } from "../tokens";
import { FONT } from "../ui";
import type { Sentence } from "./film";
import { pop, ramp } from "./motion";
import { captionLines } from "./words";

/** How long a caption stays after its last word, when nothing follows at once. */
const HOLD = 0.35;

/** The words as they are spoken. `t` is seconds since the scene's voice started. */
export function Captions({
  sentences,
  t,
  tokens,
}: {
  sentences: readonly Sentence[];
  t: number;
  tokens: Tokens;
}) {
  const lines = useMemo(() => captionLines(sentences), [sentences]);
  const i = lines.findIndex((l, n) => {
    const next = lines[n + 1]?.from ?? Infinity;
    return t >= l.from - 0.08 && t < Math.min(l.to + HOLD, next - 0.08);
  });
  const line = lines[i];
  if (!line) return null;
  const joined = i > 0 && line.from - lines[i - 1]!.to < 0.1;
  const enter = joined ? 1 : Math.min(1, pop(t, line.from - 0.08, 9, 11));
  const next = lines[i + 1]?.from ?? Infinity;
  const leave = next - line.to < 0.1 ? 0 : ramp(t, line.to + HOLD - 0.15, line.to + HOLD);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 46 }}>
      <div
        style={{
          display: "flex",
          gap: "0.28em",
          padding: `${px(tokens.space[2])}px ${px(tokens.space[4])}px`,
          borderRadius: tokens.radius.full,
          background: tokens.ink,
          fontFamily: FONT.display,
          fontWeight: tokens.fontWeight.bold,
          fontSize: px(tokens.fontSize.xl),
          lineHeight: tokens.lineHeight.snug,
          opacity: enter * (1 - leave),
          transform: `translateY(${(1 - enter) * 24}px)`,
        }}
      >
        {line.words.map((w, n) => (
          <span
            key={n}
            style={{
              color: t >= w.from && t < w.to ? tokens.lilac : tokens.paper,
              opacity: t >= w.from ? 1 : 0.42,
            }}
          >
            {w.word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
}
