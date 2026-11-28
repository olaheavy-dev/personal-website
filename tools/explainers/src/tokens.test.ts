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
    expect(readTokens(sample)).toEqual({
      paper: "#faf8f5",
      ink: "#141418",
      lilac: "#cdb8ff",
      teal: "#1fa59a",
      tealText: "#0b6a62",
    });
  });

  it("throws naming the variable when one is missing", () => {
    expect(() => readTokens(":root { --color-bg-primary: #fff; }")).toThrow(/--color-text-primary/);
  });

  it("reads the real site tokens", () => {
    const css = readFileSync(new URL("../../../src/styles/tokens.css", import.meta.url), "utf8");
    const t = readTokens(css);
    expect(t.paper).toBe("#faf8f5");
    for (const v of Object.values(t)) expect(v).toMatch(/^#[0-9a-f]{6}$/);
  });
});
