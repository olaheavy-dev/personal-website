export type Tokens = { paper: string; ink: string; lilac: string; teal: string; tealText: string };

// The semantic variables in src/styles/tokens.css that the video uses.
const wanted: Record<keyof Tokens, string> = {
  paper: "--color-bg-primary",
  ink: "--color-text-primary",
  lilac: "--color-accent-lilac",
  teal: "--color-accent-teal",
  tealText: "--color-accent-teal-text",
};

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

/** Reads the light-theme colours from the `:root` blocks of the site's tokens.css. */
export function readTokens(css: string): Tokens {
  const vars = rootVariables(css);
  const out = {} as Tokens;
  for (const key of Object.keys(wanted) as (keyof Tokens)[]) {
    out[key] = resolve(wanted[key], vars);
  }
  return out;
}
