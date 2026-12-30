// Every colour in the film. No other film file holds one (palette.test.ts).

/** The colours that are the site's own. The test compares each with src/styles/tokens.css, so they cannot drift. */
export const SITE_TOKEN = {
  paper: "--paper-50",
  page: "--paper-200",
  ink: "--ink-900",
  inkSoft: "--ink-700",
  inkFaint: "--ink-300",
  line: "--ink-200",
  codeText: "--ink-100",
  lilac: "--lilac-200",
  lilacDeep: "--lilac-500",
  teal: "--teal-500",
  tealBright: "--teal-300",
} as const;

export const PALETTE = {
  paper: "#fdfcfa",
  page: "#f3efe8",
  ink: "#141418",
  inkSoft: "#24222b",
  inkFaint: "#8e8999",
  line: "#b3afbd",
  codeText: "#edeaf2",
  lilac: "#cdb8ff",
  lilacDeep: "#6a4fc9",
  teal: "#1fa59a",
  tealBright: "#5fd3c7",

  // The rest exist only in the 3D world, and the site has no token for them: the night, the lamps, and surfaces that
  // the lamps change. A site colour under a coloured lamp does not look like that site colour.
  white: "#ffffff",
  red: "#e5484d",
  passed: "#12776e",
  string: "#ffd48a",
  brass: "#e8c27a",
  night: "#15122b",
  dusk: "#2b2450",
  duskFloor: "#3b3170",
  pill: "#4a3f82",
  pillText: "#b7abd9",
  floor: "#c5aefb",
  sky: "#bfa8f7",
  rock: "#8f78d6",
  tabLine: "#cfc8da",
  tabText: "#5b5470",
  slot: "#ece6f7",
  exampleCode: "#fff0cf",
  github: "#a9e6de",
  glass: "#bff3ec",
  sunDay: "#fff4e6",
  sunNight: "#d5caff",
  lampWarm: "#fff1dc",
  lampLilac: "#c9bcff",
  lampDusk: "#d9ccff",
  lampLibrary: "#b9a8ff",
} as const;
