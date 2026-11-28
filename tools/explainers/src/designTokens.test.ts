import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Design rule: type sizes, spacing and radii come from the design tokens (AGENTS.md rule 5).
// A component may not hold a raw number for them. Layout geometry (x, y, width, height, offsets) may.
const root = new URL(".", import.meta.url).pathname;
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? files(join(dir, e.name))
      : e.name.endsWith(".tsx") && !e.name.includes(".test.")
        ? [join(dir, e.name)]
        : [],
  );
}

const bad: Record<string, RegExp> = {
  "a raw fontSize": /fontSize:\s*-?\d/,
  "a raw borderRadius": /borderRadius:\s*-?\d/,
  "a raw padding": /padding:\s*(-?\d|["'`]\d)/,
  "a raw gap": /\bgap:\s*\d/,
  "a raw letterSpacing": /letterSpacing:\s*-?\d/,
  "a raw lineHeight": /lineHeight:\s*\d/,
  "a raw margin": /\bmargin[A-Za-z]*:\s*-?\d/,
};

describe("components use design tokens", () => {
  const list = files(root);
  it("finds the component files", () => {
    expect(list.length).toBeGreaterThan(5);
  });
  for (const file of list) {
    const source = readFileSync(file, "utf8");
    for (const [what, re] of Object.entries(bad)) {
      it(`${file.slice(root.length)} has no ${what}`, () => {
        expect(source).not.toMatch(re);
      });
    }
  }
});
