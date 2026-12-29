# explainers

Development only (issues #135 and #161, decision 0012). This package renders the FastPilot showcase video and the
FastPilot film with
[Remotion](https://www.remotion.dev/docs/). Nothing in `src/` of the site imports it, and it is never part of the
Next.js build or the Docker image.

## Commands

Run each from the repository root.

1. `pnpm --filter explainers prepare-assets` writes `public/tokens.json` from the site's design tokens.
2. `pnpm --filter explainers prepare-footage <fastpilot-out-dir>` copies the recording from FastPilot's
   `tools/demo/out` (the manifest, the narration `.wav` files and the `.webm`) into `public/footage/fastpilot/`.
3. `pnpm --filter explainers render:fastpilot-demo` renders the full demo with narration, and then writes its
   captions file.
4. `pnpm --filter explainers render:fastpilot-cut` renders the silent website cut.
5. `pnpm --filter explainers test` and `pnpm --filter explainers typecheck` need no footage. The root `make check`
   runs both (`make explainers`).

`pnpm --filter explainers write-vtt` writes only the captions file again.

### The FastPilot film

A 58 second 3D film with voice, music and effects (issue #161). Its code is in `src/film/`. It needs `ffmpeg`.

1. `pnpm --filter explainers prepare-assets`, as above.
2. `pnpm --filter explainers prepare-film <fastpilot-film-dir>` checks FastPilot's `tools/demo/out/film` (the voice,
   the Agent's run and the Playground recording), copies it into `public/film/`, and downloads the music. It stops if
   the voice files and `film.json` do not belong together, or if the music file is not the chosen one.
3. `pnpm --filter explainers make-effects` makes the sound effects from plain waves and noise.
4. `pnpm --filter explainers render:fastpilot-film` renders the film, sets its loudness, and writes all its files. It
   stops if the loudness, the peak or the MP4's size is outside the limits.

The scenes take their timing from the voice: `film.ts` gives the time of each sentence, and an estimate for each word
inside it. To change a word in the film, first record that line again in FastPilot
(`narrate`, then `film_take write`).

**The failed run in the Agent scene was made for the film.** The Agent's real run passed the first time. The error is
real: it comes from the Agent's own code with one line taken out. So do not describe the scene as a recording of the
Agent fixing its own mistake.

## Outputs (in `out/`)

- `fastpilot-demo.mp4`: the demo, with narration. The "Narration is AI-generated" label shows in the first and last
  5 seconds. Parts that wait are sped up and marked "Sped up".
- `fastpilot-demo.vtt`: the demo's captions (WebVTT), timed to the demo. They are not burned into the picture, so
  nothing covers the app.
- `fastpilot-cut.mp4`, `fastpilot-cut.webm` and `fastpilot-cut-poster.jpg`: the silent cut, with captions in a band
  under the picture. The picks are in `cuts/fastpilot.json`.

- `fastpilot-film.mp4`, `fastpilot-film.webm`, `fastpilot-film-poster.jpg` and `fastpilot-film.vtt`: the film. Its
  captions are also in the picture, except for the last scene, which shows its words as a title. **Any page that shows
  the film must show the music credit** in `src/film/music.ts` (CC BY 4.0). The voice is AI-generated; the owner
  chose on 29 Dec 2026 not to label it in this film.

## Git-ignored files

`public/footage/`, `public/film/`, `public/tokens.json` and `out/` are git-ignored. Never commit footage, audio or renders.

The three fonts in `public/fonts/` (Bricolage Grotesque, Geist and Geist Mono, SIL Open Font License) and their
`fonts.css` are committed, so a render does not depend on the network.

## Licence note

Remotion is free for an individual. A company needs a company licence above 3 staff (decision 0012, and
https://www.remotion.dev/docs/license). Recheck before this tool is used by a company.
