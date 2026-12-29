import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { PALETTE, SITE_TOKEN } from "./palette";

const here = new URL(".", import.meta.url).pathname;
const css = readFileSync(join(here, "../../../../src/styles/tokens.css"), "utf8");
const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  );

it.each(Object.entries(SITE_TOKEN))("%s is the site's token %s", (name, token) => {
  const value = new RegExp(`^\\s*${token}:\\s*(#[0-9a-f]{6})`, "im").exec(css)?.[1];
  expect(PALETTE[name as keyof typeof SITE_TOKEN]).toBe(value?.toLowerCase());
});

it("keeps every colour in palette.ts", () => {
  const loose = sources(here)
    .filter((f) => !/palette(\.test)?\.ts$/.test(f))
    .filter((f) => /["'`]#[0-9a-f]{3,8}["'`]|rgba?\(/i.test(readFileSync(f, "utf8")));
  expect(loose.map((f) => f.slice(here.length))).toEqual([]);
});
