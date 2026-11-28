/** Sizes in px, as numbers. */
type Scale<K extends string> = Record<K, number>;

export type Tokens = {
  paper: string;
  ink: string;
  lilac: string;
  teal: string;
  tealText: string;
  /** --font-size-*, in px (rem at 16 px; a clamp() takes its largest, desktop value). */
  fontSize: Scale<"xs" | "sm" | "base" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl">;
  /** --font-weight-* */
  fontWeight: Scale<"normal" | "medium" | "semibold" | "bold" | "black">;
  /** --space-1 to --space-9, in px. */
  space: Scale<"1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9">;
  /** --border-radius-*, in px. `full` is for pills. */
  radius: Scale<"sm" | "md" | "lg" | "xl" | "full">;
  /** --letter-spacing-*, in em. */
  letterSpacing: Scale<"display" | "tight" | "normal" | "wide">;
  /** --line-height-*, unitless. */
  lineHeight: Scale<"tight" | "snug" | "normal" | "relaxed">;
};

/**
 * One conversion from the site's sizes to the video's. The site's desktop sizes are made for a page about 960 CSS
 * pixels wide in a window; the video is a 1920 px wide canvas that is watched full screen, so type, spacing and
 * radii are doubled. Components use `tokens x VIDEO_SCALE` (see `px`), never a raw number.
 * Layout geometry (the x, y, width and height of boxes and arrows on the canvas, edge offsets, stroke and border
 * widths) stays numeric: the design rule covers type, spacing, radii, shadows and easing, and no scene uses shadows.
 */
export const VIDEO_SCALE = 2;

/** A token size in px, converted for the 1920 px canvas. */
export function px(tokenSize: number): number {
  return tokenSize * VIDEO_SCALE;
}

const colours = {
  paper: "--color-bg-primary",
  ink: "--color-text-primary",
  lilac: "--color-accent-lilac",
  teal: "--color-accent-teal",
  tealText: "--color-accent-teal-text",
} as const;

const sizes = {
  fontSize: ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "4xl"],
  fontWeight: ["normal", "medium", "semibold", "bold", "black"],
  space: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
  radius: ["sm", "md", "lg", "xl", "full"],
  letterSpacing: ["display", "tight", "normal", "wide"],
  lineHeight: ["tight", "snug", "normal", "relaxed"],
} as const;

const prefix = {
  fontSize: "--font-size-",
  fontWeight: "--font-weight-",
  space: "--space-",
  radius: "--border-radius-",
  letterSpacing: "--letter-spacing-",
  lineHeight: "--line-height-",
} as const;

/** Collects the declarations of every rule whose selector is exactly `:root` (not dark or media blocks). */
function rootVariables(css: string): Map<string, string> {
  const vars = new Map<string, string>();
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let selector = "";
  let body = "";
  for (const ch of clean) {
    if (ch === "{") {
      if (depth === 0) selector = body.trim();
      else if (depth === 1) selector = "";
      depth += 1;
      body = "";
    } else if (ch === "}") {
      if (depth === 1 && selector === ":root") {
        for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars.set(m[1]!, m[2]!.trim());
      }
      depth = Math.max(0, depth - 1);
      body = "";
    } else if (depth <= 1) {
      body += ch;
    }
  }
  return vars;
}

function resolve(name: string, vars: Map<string, string>, seen = new Set<string>()): string {
  const value = vars.get(name);
  if (value === undefined) throw new Error(`tokens: ${name} is not defined in :root`);
  const ref = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value);
  if (!ref) return value;
  if (seen.has(name)) throw new Error(`tokens: ${name} refers to itself`);
  return resolve(ref[1]!, vars, new Set(seen).add(name));
}

/** A CSS length or number as a plain number: rem at 16 px, em kept as is, a clamp() as its largest value. */
function toNumber(name: string, raw: string): number {
  let v = raw.trim();
  const clamp = /^clamp\((.*)\)$/.exec(v);
  if (clamp) {
    // The last argument of clamp(min, preferred, max) is the maximum, which is the desktop size.
    const parts = clamp[1]!.split(",").map((x) => x.trim());
    v = parts[parts.length - 1]!;
  }
  const m = /^(-?[\d.]+)(rem|px|em)?$/.exec(v);
  if (!m) throw new Error(`tokens: ${name} has a value that is not a size: ${raw}`);
  const n = Number(m[1]);
  return m[2] === "rem" ? n * 16 : n;
}

/** Reads the light-theme colours and the sizes from the `:root` blocks of the site's tokens.css. */
export function readTokens(css: string): Tokens {
  const vars = rootVariables(css);
  const out = {} as Record<string, unknown>;
  for (const key of Object.keys(colours) as (keyof typeof colours)[]) {
    out[key] = resolve(colours[key], vars);
  }
  for (const group of Object.keys(sizes) as (keyof typeof sizes)[]) {
    const g: Record<string, number> = {};
    for (const name of sizes[group]) {
      const variable = `${prefix[group]}${name}`;
      g[name] = toNumber(variable, resolve(variable, vars));
    }
    out[group] = g;
  }
  return out as Tokens;
}
