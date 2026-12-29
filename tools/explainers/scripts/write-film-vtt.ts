// Writes out/fastpilot-film.vtt, the film's captions, from public/film/film.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Film, LEAD, filmTimeline } from "../src/film/film.ts";
import { filmVtt } from "../src/film/words.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const film = JSON.parse(readFileSync(join(root, "public", "film", "film.json"), "utf8")) as Film;
const slots = filmTimeline(film, 30);
mkdirSync(join(root, "out"), { recursive: true });
writeFileSync(
  join(root, "out", "fastpilot-film.vtt"),
  filmVtt(film.scenes.map((s, i) => ({ start: slots[i]!.from / 30 + LEAD, sentences: s.sentences }))),
);
