# 0012: Dependencies and pre-approved packages

**Status:** Accepted  
**Date:** 2026-10-24  
**Decided by:** the owner, in the design-flow grill session

## Context

Packages add risk, weight and licence obligations; agents need to know what they may add without asking.

## Options

- Ask for every package
- Pre-approved list

## Decision

Pre-approved (add without asking, exact versions): `next`, `react`, `react-dom`, `typescript`, `tailwindcss` and `@tailwindcss/*`, `eslint` and `eslint-config-next`, `prettier` and `prettier-plugin-tailwindcss`, `vitest` and `@vitest/*`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/*`, `@playwright/test`, `@axe-core/playwright`, `@supabase/supabase-js`, `@supabase/ssr`, `supabase` (the CLI, a dev dependency; added 2026-10-25 by the owner with issue #5), `zod`, `server-only` (approved 2026-10-25 by the owner with issue #5), `@anthropic-ai/sdk`, `langchain`, `@langchain/core`, `@langchain/community`, `langsmith`, `@langchain/textsplitters`, `@langchain/openai` (decision 0016), `three`, `@react-three/fiber`, `@react-three/drei`, `shiki`, `remotion`, `@remotion/cli` and `@remotion/media-utils` (development only, in `tools/explainers/` only; added 2026-11-28 by the owner with issue #135), `@remotion/three` (MIT; same limits; added 2026-12-29 by the owner with issue #161, for the 3D film), and `@types/*` for these. Anything else needs the owner.

## Consequences

- The `supabase` CLI is pinned to an exact version in `devDependencies` and needs Docker for the local database. It is a JavaScript shim plus a prebuilt binary per platform, installed as optional dependencies, with no postinstall script, so pnpm has no build script to allow. It changes the local and CI workflow only, not the site bundle.
- Dependency review fails a PR on any vulnerability or a non-permissive licence.
- Adding a package updates `docs/references/third-party.md` in the same PR.
- Recorded licence exception (2026-10-24): `sharp`'s prebuilt libvips packages (`@img/sharp-libvips-*`, `@img/sharp-wasm32`, `@img/sharp-win32-*`) are LGPL-3.0-or-later. Next.js installs them for image optimisation; they are used unmodified and dynamically linked, which the LGPL permits. They are listed by name in `dependency-review.yml`; any other LGPL package still fails review.
- Recorded licence exception (2026-11-28, issue #135): Remotion's own packages use the Remotion License, not an open source licence. It is free for an individual, including commercial use; a company licence is needed only for a for profit organisation with more than 3 employees (headcount counts all personnel). Checked on 2026-11-28 at https://www.remotion.dev/docs/license and the repository's `LICENSE.md`. The owner uses it as an individual. Remotion is a development tool: it lives only in the `tools/explainers/` workspace package, is never imported by `src/`, never enters the Next.js build and never ships to visitors; only the rendered MP4 and WebM files do. Rendering on the owner's machine sends no telemetry unless a licence key is set; `renderMediaOnWeb` (browser rendering) always sends telemetry, so it is not used. The packages under that licence are listed by name in `dependency-review.yml`; the other Remotion packages this install pulls in are MIT. Revisit at Remotion 5.0 or if the licence changes, or if the owner's work is ever done through a company.
- Added by the owner on 2026-12-30: `gsap`, for the scroll story on FastPilot's case study only ("Approve for this page (Recommended)"). Any other use needs the owner's approval. Only `src/components/case-study/story-timeline.ts` imports it, and the browser downloads it only on large windows, near the story, when the visitor has not asked for less motion. Recorded licence exception: GSAP's [standard "no charge" licence](https://gsap.com/standard-license) is not an open source licence. It is free on any website, commercial use included. It does not allow GSAP in a no-code animation builder that competes with Webflow, its notices must stay (the build drops them, so the site serves `public/third-party-notices.txt`), and Webflow can end it. Checked on 2026-12-30. `pkg:npm/gsap` is listed by name in `dependency-review.yml`.
- Held back on purpose (2026-10-24, `.github/dependabot.yml`): major updates of the `node` base image and `@types/node` (the site runs Node 24, the LTS line), and TypeScript 7 (not yet supported by `typescript-eslint`). Revisit when Node 26 becomes LTS and when `typescript-eslint` supports TypeScript 7.
- Held back on purpose (2026-10-25, owner): ESLint 10. `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import` (bundled by `eslint-config-next`) do not yet declare ESLint 10 support; `.github/dependabot.yml` ignores the major. Revisit when they do.
