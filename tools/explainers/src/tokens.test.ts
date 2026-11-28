import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readTokens } from "./tokens";

const sample = `
:root {
  --paper-100: #faf8f5;
  --ink-900: #141418;
  --lilac-200: #cdb8ff;
  --teal-500: #1fa59a;
  --teal-700: #0b6a62;
  --color-bg-primary: var(--paper-100);
  --color-text-primary: var(--ink-900);
  --color-accent-lilac: var(--lilac-200);
  --color-accent-teal: var(--teal-500);
  --color-accent-teal-text: var(--teal-700);
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1.0625rem;
  --font-size-md: 1.1875rem;
  --font-size-lg: 1.5rem;
  --font-size-xl: clamp(1.75rem, 1.5rem + 1vw, 2.25rem);
  --font-size-2xl: clamp(2.25rem, 1.8rem + 2vw, 3.5rem);
  --font-size-3xl: clamp(2.75rem, 2rem + 3.5vw, 4.75rem);
  --font-size-4xl: clamp(3.25rem, 2.2rem + 5vw, 6.5rem);
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --font-weight-black: 800;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-7: 3rem;
  --space-8: 4rem;
  --space-9: 6rem;
  --border-radius-sm: 0.375rem;
  --border-radius-md: 0.75rem;
  --border-radius-lg: 1.25rem;
  --border-radius-xl: 2rem;
  --border-radius-full: 9999px;
  --letter-spacing-display: -0.045em;
  --letter-spacing-tight: -0.025em;
  --letter-spacing-normal: 0;
  --letter-spacing-wide: 0.08em;
  --line-height-tight: 0.95;
  --line-height-snug: 1.15;
  --line-height-normal: 1.55;
  --line-height-relaxed: 1.7;
}
[data-theme="dark"] {
  --color-bg-primary: #000000;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --color-bg-primary: #111111;
    --color-accent-teal-text: #222222;
  }
}
`;

describe("readTokens", () => {
  it("reads the light values from :root and ignores dark blocks", () => {
    const t = readTokens(sample);
    expect({ paper: t.paper, ink: t.ink, lilac: t.lilac, teal: t.teal, tealText: t.tealText }).toEqual({
      paper: "#faf8f5",
      ink: "#141418",
      lilac: "#cdb8ff",
      teal: "#1fa59a",
      tealText: "#0b6a62",
    });
  });

  it("reads sizes: rem at 16 px, and the largest value of a clamp()", () => {
    const t = readTokens(sample);
    expect(t.fontSize.xs).toBe(12);
    expect(t.fontSize.base).toBe(17);
    expect(t.fontSize.xl).toBe(36);
    expect(t.fontSize["4xl"]).toBe(104);
    expect(t.fontWeight.bold).toBe(700);
    expect(t.space[2]).toBe(8);
    expect(t.space[9]).toBe(96);
    expect(t.radius.md).toBe(12);
    expect(t.radius.full).toBe(9999);
    expect(t.letterSpacing.tight).toBe(-0.025);
    expect(t.lineHeight.snug).toBe(1.15);
  });

  it("throws naming the variable when one is missing", () => {
    expect(() => readTokens(":root { --color-bg-primary: #fff; }")).toThrow(/--color-text-primary/);
  });

  it("throws naming a size variable that is missing", () => {
    const noSpace = sample.replace("--space-3: 0.75rem;", "");
    expect(() => readTokens(noSpace)).toThrow(/--space-3/);
  });

  it("reads the real site tokens", () => {
    const css = readFileSync(new URL("../../../src/styles/tokens.css", import.meta.url), "utf8");
    const t = readTokens(css);
    expect(t.paper).toBe("#faf8f5");
    for (const v of [t.paper, t.ink, t.lilac, t.teal, t.tealText]) expect(v).toMatch(/^#[0-9a-f]{6}$/);
    expect(t.fontSize.xl).toBe(36);
    expect(t.space[4]).toBe(16);
    expect(t.radius.md).toBe(12);
    expect(t.fontWeight.medium).toBe(500);
  });
});
