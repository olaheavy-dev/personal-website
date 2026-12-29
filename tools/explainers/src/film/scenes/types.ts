import type { Film, FilmScene } from "../film";

/** `t` is seconds since the scene started and `length` is how long the scene lasts. */
export type SceneProps = {
  t: number;
  length: number;
  scene: FilmScene;
  film: Film;
  /** The Playground recording, one image for each thirtieth of a second. */
  frames: HTMLImageElement[];
};
