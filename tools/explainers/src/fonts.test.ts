import { describe, expect, it } from "vitest";
import { parseFontFaces } from "./fonts";

const css = `@font-face{font-family:Bricolage Grotesque;font-style:normal;font-weight:200 800;font-stretch:100%;font-display:swap;src:url(/_next/static/media/aa-s.p.x.woff2)format("woff2");unicode-range:U+??,U+131}@font-face{font-family:Geist Fallback;src:local(Arial);size-adjust:104%}@font-face{font-family:Geist Mono;font-style:normal;font-weight:100 900;font-display:swap;src:url(/_next/static/media/bb-s.woff2)format("woff2");unicode-range:U+460-52F}`;

describe("parseFontFaces", () => {
  it("keeps only faces with a file, with family, weight, range and file name", () => {
    expect(parseFontFaces(css)).toEqual([
      { family: "Bricolage Grotesque", weight: "200 800", file: "aa-s.p.x.woff2", range: "U+??,U+131" },
      { family: "Geist Mono", weight: "100 900", file: "bb-s.woff2", range: "U+460-52F" },
    ]);
  });
});
