// Shapes and painted textures for the film. Cards are drawn at 100 pixels for each unit of the 3D world.
import * as THREE from "three";
import { FONT } from "../ui";

export const PALETTE = {
  paper: "#fdfcfa",
  page: "#f3efe8",
  ink: "#141418",
  inkSoft: "#24222b",
  lilac: "#cdb8ff",
  lilacDeep: "#6a4fc9",
  teal: "#1fa59a",
  tealBright: "#5fd3c7",
  red: "#e5484d",
  night: "#15122b",
} as const;

/** A slab with rounded corners and soft edges, centred on the origin, facing +z. */
export function slab(w: number, h: number, d: number, corner: number, bevel = 0.04) {
  const x = w / 2 - bevel;
  const y = h / 2 - bevel;
  // A corner bigger than half the card would fold the shape over itself.
  const r = Math.min(corner, x, y);
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  const depth = Math.max(0.001, d - bevel * 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** Draws on a canvas of `w` by `h`; `scale` makes the same drawing sharper. */
export function paint(w: number, h: number, draw: Draw, scale = 1) {
  const el = document.createElement("canvas");
  el.width = Math.round(w * scale);
  el.height = Math.round(h * scale);
  const c = el.getContext("2d")!;
  c.scale(scale, scale);
  draw(c, w, h);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

export const bar = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  r = h / 2,
) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

/** The writing on an ordinary page in the library: abstract lines, never invented text. */
export const paintLines: Draw = (c, w, h) => {
  bar(c, 40, 50, w * 0.55, 26, "#6a4fc9");
  for (let y = 120, i = 0; y < h - 60; y += 44, i += 1)
    if (i % 6 !== 5) bar(c, 40, y, (w - 80) * [0.95, 0.8, 1, 0.65, 0.9, 0][i % 6]!, 14, "#b3afbd");
};

export const paintGlow: Draw = (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
};

type TextStyle = {
  size: number;
  fill?: string;
  font?: "display" | "body" | "mono";
  weight?: number;
  align?: CanvasTextAlign;
  max?: number;
};

export function write(c: CanvasRenderingContext2D, text: string, x: number, y: number, s: TextStyle) {
  c.font = `${s.weight ?? (s.font === "body" ? 400 : s.font === "mono" ? 500 : 700)} ${s.size}px ${FONT[s.font ?? "display"]}`;
  c.fillStyle = s.fill ?? PALETTE.ink;
  c.textAlign = s.align ?? "left";
  c.textBaseline = "alphabetic";
  c.fillText(text, x, y, s.max);
}

const grey = "#cfc8da";

/** A browser tab with a page in it. */
export const paintTab =
  (title: string, source: string): Draw =>
  (c, w, h) => {
    bar(c, 0, 0, w, 52, PALETTE.lilacDeep, 14);
    c.fillRect(0, 26, w, 26);
    write(c, title, 18, 36, { size: 26, fill: "#fff", max: w - 56 });
    write(c, "×", w - 32, 36, { size: 28, fill: "#fff", font: "body" });
    write(c, source, 18, 86, { size: 19, fill: "#5b5470", font: "body" });
    [0.9, 1, 0.7, 0.85].forEach((k, i) => {
      if (112 + i * 26 < h - 14) bar(c, 18, 104 + i * 26, (w - 36) * k, 11, grey);
    });
  };

/** A page on an island: where it is, its title, and the one name it adds to the answer. */
export const paintPlace =
  (source: string, title: readonly string[], name: string, colour: string): Draw =>
  (c, w) => {
    bar(c, 20, 20, source.length * 12 + 34, 36, colour, 18);
    write(c, source, 37, 45, { size: 21, fill: "#fff", font: "body", weight: 500 });
    title.forEach((l, i) => write(c, l, 20, 98 + i * 36, { size: 35 }));
    const y = 98 + title.length * 36;
    bar(c, 20, y - 8, w - 40, 10, grey);
    bar(c, 20, y + 12, (w - 40) * 0.7, 10, grey);
    bar(c, 20, y + 38, w - 40, 50, PALETTE.ink, 10);
    write(c, name, 34, y + 71, { size: 26, fill: PALETTE.tealBright, font: "mono", max: w - 68 });
  };

/** One or two words on a coloured plate. */
export const paintLabel =
  (text: string, fill: string = "#fff", size = 34, font: TextStyle["font"] = "display"): Draw =>
  (c, w, h) =>
    write(c, text, w / 2, h / 2 + size * 0.35, { size, fill, font, align: "center", max: w - 16 });

/** A passage that the search found: its number and where it comes from. */
export const paintPassage =
  (n: number, title: string, colour: string): Draw =>
  (c, w, h) => {
    bar(c, 10, 10, 56, h - 20, colour, 10);
    write(c, `[${n}]`, 38, h / 2 + 8, { size: 22, fill: "#fff", font: "mono", align: "center" });
    write(c, title, 76, h / 2 + 7, { size: title.length > 14 ? 16 : 19, max: w - 84 });
  };

export const paintAnswer: Draw = (c, w) => {
  write(c, "One answer", 30, 62, { size: 42 });
  [0, 1, 2].forEach((i) => bar(c, 24, 88 + i * 62, w - 48, 54, "#ece6f7", 12));
};

/** One part of the answer, with the source it cites. */
export const paintPart =
  (does: string, name: string, n: number, colour: string): Draw =>
  (c, w, h) => {
    write(c, does, 20, h / 2 + 9, { size: 26 });
    write(c, name, 262, h / 2 + 8, { size: 22, fill: PALETTE.lilacDeep, font: "mono" });
    bar(c, w - 72, 9, 58, h - 18, colour, 10);
    write(c, `[${n}]`, w - 43, h / 2 + 8, { size: 22, fill: "#fff", font: "mono", align: "center" });
  };

export const paintSources =
  (items: readonly { n: number; title: string; colour: string }[], ticks: number): Draw =>
  (c, w, h) => {
    write(c, "Sources", 24, h / 2 + 8, { size: 22, fill: "#fff" });
    items.forEach((s, i) => {
      // The middle title is the longest, so it gets the most room.
      const x = [128, 298, 536][i]!;
      bar(c, x, 16, 44, h - 32, s.colour, 9);
      write(c, i < ticks ? "✓" : `[${s.n}]`, x + 22, h / 2 + 7, {
        size: 19,
        fill: "#fff",
        font: "mono",
        align: "center",
      });
      write(c, s.title, x + 54, h / 2 + 7, {
        size: 19,
        fill: "#fff",
        font: "body",
        max: [110, 180, w - 598][i],
      });
    });
  };

/** The size of a code card, and how many characters fit on one of its lines. */
export const CODE_CARD = { w: 6.9, h: 3.2, cols: 47 } as const;

const KEYWORDS = /^(async|def|await|if|raise|return|nonlocal|for|in|class)$/;

/** Real code from the Agent's run. `mark` colours one line. */
export const paintCode =
  (lines: readonly string[], mark?: { row: number; colour: string }): Draw =>
  (c, w) => {
    [PALETTE.red, "#ffd48a", PALETTE.tealBright].forEach((f, i) => bar(c, 24 + i * 24, 20, 14, 14, f));
    write(c, "main.py", w - 24, 34, { size: 17, fill: "#8e8999", font: "mono", align: "right" });
    lines.forEach((line, i) => {
      const y = 82 + i * 35;
      if (mark?.row === i) {
        c.globalAlpha = 0.3;
        bar(c, 14, y - 25, w - 28, 34, mark.colour, 8);
        c.globalAlpha = 1;
      }
      let x = 28;
      for (const part of line.split(/("[^"]*"|\w+)/)) {
        const fill = part.startsWith('"') ? "#ffd48a" : KEYWORDS.test(part) ? PALETTE.lilac : "#edeaf2";
        write(c, part, x, y, { size: 22, fill, font: "mono" });
        x += c.measureText(part).width;
      }
    });
  };

/** The end of a run: its exit code first, then what it printed. */
export const paintResult =
  (exit: number, text: string): Draw =>
  (c, w, h) => {
    write(c, `exit ${exit}`, 26, h / 2 + 10, { size: 29, fill: "#fff", font: "mono", weight: 600 });
    write(c, text, 160, h / 2 + 9, { size: 25, fill: "#fff", font: "mono", max: w - 184 });
  };
