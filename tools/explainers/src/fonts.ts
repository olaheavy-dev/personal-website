export type FontFace = { family: string; weight: string; file: string; range: string };

/**
 * Reads the @font-face rules in the site's built CSS (next/font writes them into .next) and keeps
 * the ones that point at a file. Fallback faces (local fonts) are dropped.
 */
export function parseFontFaces(css: string): FontFace[] {
  const faces: FontFace[] = [];
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const body = m[1]!;
    const family = /font-family:\s*([^;]+);/.exec(body)?.[1]?.trim();
    const file = /url\(([^)]+)\)/
      .exec(body)?.[1]
      ?.replace(/^["']|["']$/g, "")
      .split("/")
      .pop();
    if (!family || !file) continue;
    faces.push({
      family,
      weight: /font-weight:\s*([^;]+);/.exec(body)?.[1]?.trim() ?? "400",
      file,
      range: /unicode-range:\s*([^;}]+)/.exec(body)?.[1]?.trim() ?? "",
    });
  }
  return faces;
}

/** The CSS written next to the copied font files. File names are relative to this CSS file. */
export function fontCss(faces: FontFace[]): string {
  return faces
    .map(
      (f) =>
        `@font-face{font-family:"${f.family}";font-style:normal;font-weight:${f.weight};font-display:block;src:url(${f.file}) format("woff2");${f.range ? `unicode-range:${f.range};` : ""}}`,
    )
    .join("\n");
}
