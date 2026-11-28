# explainers

Development only (issue #135, decision 0012). This package renders the FastPilot showcase video with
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

## Outputs (in `out/`)

- `fastpilot-demo.mp4`: the demo, with narration. The "Narration is AI-generated" label shows in the first and last
  5 seconds. Parts that wait are sped up and marked "Sped up".
- `fastpilot-demo.vtt`: the demo's captions (WebVTT), timed to the demo. They are not burned into the picture, so
  nothing covers the app.
- `fastpilot-cut.mp4`, `fastpilot-cut.webm` and `fastpilot-cut-poster.jpg`: the silent cut, with captions in a band
  under the picture. The picks are in `cuts/fastpilot.json`.

## Git-ignored files

`public/footage/`, `public/tokens.json` and `out/` are git-ignored. Never commit footage, audio or renders.

The three fonts in `public/fonts/` (Bricolage Grotesque, Geist and Geist Mono, SIL Open Font License) and their
`fonts.css` are committed, so a render does not depend on the network.

## Licence note

Remotion is free for an individual. A company needs a company licence above 3 staff (decision 0012, and
https://www.remotion.dev/docs/license). Recheck before this tool is used by a company.
