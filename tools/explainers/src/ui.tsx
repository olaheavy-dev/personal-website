import type { CSSProperties, ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { type Tokens, px } from "./tokens";
import { stepStart } from "./timing";

export const FONT = {
  display: '"Bricolage Grotesque", "Bricolage Grotesque Fallback", Arial, sans-serif',
  body: "Geist, Arial, sans-serif",
  mono: '"Geist Mono", Menlo, monospace',
};

/** 0 to 1: how lit a thing is. It eases in once its step starts and stays on. */
export function useLit(step: number, total: number, weights: readonly number[]): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = stepStart(step, total, weights);
  return spring({ frame: frame - start, fps, config: { damping: 200 }, durationInFrames: 24 });
}

export function Stage({ tokens, children }: { tokens: Tokens; children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: tokens.paper,
        color: tokens.ink,
        fontFamily: FONT.body,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
}

/** The heading and the row of numbered steps. Only the step being narrated is filled. */
export function Header({
  tokens,
  title,
  steps,
  active,
}: {
  tokens: Tokens;
  title: string;
  steps: readonly string[];
  active: number;
}) {
  return (
    // The x, y and size numbers in this file place things on the canvas (layout geometry), so they stay numeric.
    <div style={{ position: "absolute", left: 160, top: 80, right: 160 }}>
      <div
        style={{
          fontFamily: FONT.display,
          fontWeight: tokens.fontWeight.bold,
          fontSize: px(tokens.fontSize.xl),
          letterSpacing: `${tokens.letterSpacing.tight}em`,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", gap: px(tokens.space[2]), marginTop: px(tokens.space[3]) }}>
        {steps.map((s, i) => (
          <div
            key={s}
            style={{
              fontFamily: FONT.mono,
              fontSize: px(tokens.fontSize.xs),
              padding: `${px(tokens.space[1])}px ${px(tokens.space[2])}px`,
              borderRadius: tokens.radius.full,
              border: `2px solid ${tokens.ink}`,
              background: i === active ? tokens.teal : "transparent",
              opacity: i === active ? 1 : 0.5,
            }}
          >
            {i + 1} {s}
          </div>
        ))}
      </div>
    </div>
  );
}

type NodeProps = {
  tokens: Tokens;
  x: number;
  y: number;
  w: number;
  h: number;
  lit: number;
  fill: string;
  title: string;
  sub?: string;
  children?: ReactNode;
  dashed?: boolean;
};

/** A box that fades from outline to a filled colour as it lights. Text is always ink. */
export function Node({ tokens, x, y, w, h, lit, fill, title, sub, children, dashed }: NodeProps) {
  const box: CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    width: w,
    height: h,
    borderRadius: px(tokens.radius.md),
    boxSizing: "border-box",
  };
  return (
    <div style={{ ...box, opacity: interpolate(lit, [0, 1], [0.35, 1]) }}>
      <div style={{ ...box, left: 0, top: 0, background: fill, opacity: lit }} />
      <div
        style={{
          ...box,
          left: 0,
          top: 0,
          border: `3px ${dashed ? "dashed" : "solid"} ${tokens.ink}`,
          padding: px(tokens.space[3]),
          display: "flex",
          flexDirection: "column",
          gap: px(tokens.space[2]),
        }}
      >
        <div
          style={{
            fontFamily: FONT.display,
            fontWeight: tokens.fontWeight.bold,
            fontSize: px(tokens.fontSize.md),
            lineHeight: tokens.lineHeight.snug,
          }}
        >
          {title}
        </div>
        {sub ? (
          <div style={{ fontSize: px(tokens.fontSize.sm), lineHeight: tokens.lineHeight.normal }}>{sub}</div>
        ) : null}
        {children}
      </div>
    </div>
  );
}

/** A small label inside a node. */
export function Chip({ tokens, text, show }: { tokens: Tokens; text: string; show: number }) {
  return (
    <div
      style={{
        fontFamily: FONT.mono,
        fontSize: px(tokens.fontSize.sm),
        padding: `${px(tokens.space[1])}px ${px(tokens.space[2])}px`,
        borderRadius: tokens.radius.full,
        border: `2px solid ${tokens.ink}`,
        background: tokens.paper,
        alignSelf: "flex-start",
        opacity: show,
        transform: `translateY(${interpolate(show, [0, 1], [px(tokens.space[2]), 0])}px)`,
      }}
    >
      {text}
    </div>
  );
}

/** A straight arrow that draws itself in as `lit` goes from 0 to 1. */
export function Arrow({
  tokens,
  from,
  to,
  lit,
  label,
}: {
  tokens: Tokens;
  from: [number, number];
  to: [number, number];
  lit: number;
  label?: string;
}) {
  if (lit < 0.1) return null;
  const [x1, y1] = from;
  const [x2, y2] = to;
  const x = x1 + (x2 - x1) * lit;
  const y = y1 + (y2 - y1) * lit;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 18;
  const hx = (a: number) => x - Math.cos(angle + a) * head;
  const hy = (a: number) => y - Math.sin(angle + a) * head;
  return (
    <>
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, opacity: 0.3 + 0.7 * lit }}
      >
        <line x1={x1} y1={y1} x2={x} y2={y} stroke={tokens.ink} strokeWidth={4} strokeLinecap="round" />
        {lit > 0.9 ? (
          <path
            d={`M${hx(0.5)} ${hy(0.5)} L${x} ${y} L${hx(-0.5)} ${hy(-0.5)}`}
            stroke={tokens.ink}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null}
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: Math.min(x1, x2),
            width: Math.abs(x2 - x1),
            top: Math.min(y1, y2) - 44,
            textAlign: "center",
            fontFamily: FONT.mono,
            fontSize: px(tokens.fontSize.xs),
            opacity: lit,
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
}
