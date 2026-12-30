# FastPilot case study: build plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development or superpowers:executing-plans, task by task. Tick the boxes as you go.

**Goal:** build `/lab/fastpilot` as approved in [`REVIEW.md`](./REVIEW.md).

**Architecture:** a prerendered page with its words in one typed file and its two links from Supabase. The server sends the complete still page. Two small client parts add to it: the film's play button, and the scroll story, which fetches GSAP only on a large screen, with motion allowed, when the story is near.

**Tech stack:** Next.js 16.4.6, React 19, Tailwind CSS v4, Supabase, Vitest, Playwright, `gsap` 3.15.1.

**Spec:** [`REVIEW.md`](./REVIEW.md); exact words in [`mockup.html`](./mockup.html).

```mermaid
flowchart LR
  A["PR 1: the page, still<br/>Tasks 1 to 4"] --> B["PR 2: the scroll story<br/>Task 5, GSAP"] --> F["Described version<br/>of the film"] --> C["Owner turns on<br/>case.fastpilot"]
  A -. "agent merges" .-> A
  B -. "owner merges: new package" .-> B
```

## Global constraints

- Words come from `mockup.html` as they are. No dashes between words (decision 0014).
- Tokens only: no hex values or one off sizes in components.
- WCAG 2.2 AA, targets of at least 44 px, no sideways scroll at 375 px, page budget 600 KB.
- Every figure renders with its source link (`MetricSource`, decision 0005).
- The page answers 404 unless both `page.lab` and `case.fastpilot` are visible. Call `gatePage` twice (metadata and body) and before any other read (`docs/flags.md`).
- The film: `fastpilot-film.mp4`, 1080p, 9.6 MB, from FastPilot's `tools/demo/out/readme/`. MP4 only: H.264 plays in every current browser, and a second format would double the size in the image.
- `gsap` 3.15.1 exactly. Not `@gsap/react`: it imports GSAP itself, so every visitor would download it. CSS `position: sticky` holds the stage, not ScrollTrigger's `pin`, which would move an element that React owns into a new wrapper. A plain `matchMedia` listener starts and stops the story, because the visitor's step must be kept at that moment (both changed while building, 2026-12-30).
- The words change over faster than in `mockup.html`, so they are nearly blank for about 50 px of scrolling and not 100. The owner's choice on 2026-12-30: "Halve it (Recommended)".
- Known limit: the steps share one place, so finding a later step's words with the browser's search stops the page at the story, not at that step.

## Review focus

1. A visitor who opens the page part way down, or scrolls into the story while GSAP is still downloading: the text must not move under them. (Task 5)
2. GSAP fails to load, or the film fails to load. (Tasks 5 and 2)
3. Something above the story changes height, for example the film's words are opened: the story must still stop in the right place. (Task 5)
4. The window is resized in the middle of the story: the visitor stays at the same step. (Task 5)
5. The visitor plays the film, then follows a link: the sound must stop. Next.js keeps the hidden page alive (`cacheComponents`). (Task 2)

## Files

| File                                                                                           | Job                                              |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `src/lib/lab/fastpilot.ts`                                                                     | All words, figures and sources                   |
| `src/lib/flags/registry.ts` (change)                                                           | FastPilot's entry; case studies can live in Lab  |
| `src/components/case-study/FilmPlayer.tsx`                                                     | Poster, play button, film (client)               |
| `src/components/case-study/{MeasuredFigures,AgentRun,QuestionStory,RunnerGates,Decisions}.tsx` | One section each (server)                        |
| `src/components/case-study/StoryMotion.tsx`                                                    | Decides whether to load the motion (client)      |
| `src/components/case-study/story-timeline.ts`                                                  | The GSAP timeline; the only file that imports it |
| `src/app/lab/fastpilot/page.tsx`                                                               | Gate, data, order of sections                    |

## Task 1: flag, address and data

**Files:** `src/lib/flags/registry.ts`, `src/app/sitemap.ts`, one migration, `supabase/seed.sql` (and its comment "no live demo link"), `supabase/tests/seed_claims.test.sql` (it says FastPilot has no live URL), `e2e/fixtures/fake-content.mjs` (compared with the seed by `scripts/check-fake-content.test.ts`), `e2e/home-two-up.spec.ts` (FastPilot's exact links), `docs/flags.md`, and the unit tests beside them.

**Produces:** `CaseStudyEntry` gains `base: "/work" | "/lab"`. `caseStudyHref(entry, flags, viewer)` returns `` `${base}/${slug}` `` or `null`; for `base: "/lab"` it also needs `page.lab` to be visible. `visibleCaseStudies(flags, viewer, registry = caseStudyRegistry): string[]` gives the addresses for the sitemap.

- [ ] **Step 1:** Failing tests with a `live` test entry passed in: all four combinations of `page.lab` and `case.fastpilot`; only on and on gives `/lab/fastpilot`. Preview and missing give `null`. The other four entries keep `/work/...`. The real registry gives an empty list.
- [ ] **Step 2:** Run `pnpm vitest run src/lib/flags src/app src/lib/home scripts`. Expect the new tests to fail.
- [ ] **Step 3:** Add `{ slug: "fastpilot", flag: "case.fastpilot", stopSlug: null, base: "/lab", status: "planned" }` and the functions.
- [ ] **Step 4:** `pnpm exec supabase migration new fastpilot_case_study`: insert `('case.fastpilot', 'off')` with `on conflict do nothing`; set FastPilot's `live_url` to `https://fastpilot.olaheavy.dev` and `links_checked_on` to the day it is checked. It must be safe to run twice. Put the same values in the seed and the fake content. Add the replay test and the check in `scripts/check-seed.test.ts` that `docs/database.md` asks for. In `docs/flags.md`, add the flag, the `/lab/` address, and that a migration can add the hosted row.
- [ ] **Step 5:** `make db-reset && make db-test && make migration-order`, then the tests of step 2. All pass. Commit.

## Task 2: the film

**Files:** `public/media/fastpilot/fastpilot-film.mp4`, `public/media/fastpilot/poster.jpg` (1280 px wide, under 60 KB), `FilmPlayer.tsx`, its test, `e2e/case-study.spec.ts`.

**Produces:** `<FilmPlayer src poster title />`.

- [ ] **Step 1:** Failing tests: the first render has the poster and `<a href="/media/fastpilot/fastpilot-film.mp4">` named "Play the film, 58 seconds, with sound", and no `<video>` or `<source>` in the HTML. Without JavaScript the link opens the film. With it, a plain click shows a `<video controls playsInline>` that starts and has the focus; a click with Cmd, Ctrl or the middle button keeps the link's normal behaviour.
- [ ] **Step 2:** Failing tests: if the film cannot load, the visitor reads "The film did not load." with a link to FastPilot's viewer notes. Hiding or leaving the page pauses the film (a `useLayoutEffect` clean up).
- [ ] **Step 3:** Failing browser tests: a request with `Range: bytes=0-1` answers `206` and `video/mp4` (Safari needs this); the film is paused after the visitor follows a link to another page.
- [ ] **Step 4:** Build it. If the browser refuses to start the film, the controls stay and nothing throws.
- [ ] **Step 5:** All tests pass. Commit.

The film stays out of `<video>` in the HTML on purpose: `scripts/check-budget.mjs` counts every file a `<video>` names, but not links.

## Task 3: the page, still

**Files:** `src/lib/lab/fastpilot.ts`, the five section components, `src/app/lab/fastpilot/page.tsx`, their tests.

**Consumes:** `gatePage`, `getLabProjects`, `FilmPlayer`, and the `MetricSource` type from `MetricChip.tsx`. `MeasuredFigures` and `Decisions` show each source as a text link after the sentence, as in the mockup.

**Produces:** `QuestionStory` renders `<div data-story>` holding five `[data-step]`, five `[data-bar]`, and an SVG whose parts carry `data-n` and lines `data-s` (0 to 4), as in the mockup.

- [ ] **Step 1:** Failing test on the words file: every figure has a `source.url` that starts with `https://github.com/olaheavy-dev/fastpilot`; no text contains "Gemini", "GPT", "Claude", "pytest" or "passed in".
- [ ] **Step 2:** Failing test on the page: one `h1`; the seven parts in the order of `REVIEW.md`; the music credit with both links; "Read the film" (what it says and shows) inside `<details>`, word for word as in the mockup; no "Skip the story" link in the still page; "Try FastPilot" only when `liveUrl` is set; with a failed read, everything else still shows.
- [ ] **Step 3:** Build the words file, the sections and the page. The diagram has a text alternative and is hidden up to 600 px, where the steps sit on the dotted route.
- [ ] **Step 4:** Change the registry entry to `live`. Failing first, then passing: the sitemap lists `/lab/fastpilot` only when both flags are on. Commit.

## Task 4: checks, then PR 1

**Files:** `e2e/fixtures/fake-constants.mjs` (`case.fastpilot` on, or the fake build answers 404), `e2e/case-study.spec.ts`, `e2e/visual.spec.ts`, `e2e/flags.spec.ts` (the exact sitemap lists), `e2e/cold-start.spec.ts`, `scripts/e2e-cold.sh` (its flag list), `scripts/check-budget.mjs`, and `.design/portfolio/TASKS.md`.

- [ ] **Step 1:** Browser tests: axe clean in light and dark at 390 and 1440; no sideways scroll at 375; every control reachable by keyboard; 404 with either flag off, and back after a revalidation; the whole page readable, and the film reachable, with JavaScript off.
- [ ] **Step 2:** Add `/lab/fastpilot` to the budget (600 KB), to the prerendered list and to the visual comparison (reduced motion).
- [ ] **Step 3:** `make check`, `make e2e`, `make e2e-flags`, `make e2e-cold`, `make build && make shots`. Compare every screenshot with the renders.
- [ ] **Step 4:** Fresh review, pull request, Codex. The new page and Home's "Try it" change the Linux pictures: look at every difference, then `make visual-accept RUN=<run id>`.
- [ ] **Step 5:** After the merge, check that the migration ran on the hosted database. The flag is off, so this page stays hidden; Home's FastPilot card gains "Try it".

## Task 5: the scroll story, PR 2

**Files:** `StoryMotion.tsx`, `story-timeline.ts`, their tests, `e2e/case-study.spec.ts`, `package.json`, `.github/workflows/dependency-review.yml`, `docs/decisions/0012-dependencies-and-pre-approved-packages.md`, `docs/references/third-party.md`.

**Produces:** `startStory(root: HTMLElement): () => void` (starts it, returns the clean up).

- [ ] **Step 1:** Read GSAP's pages on [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [matchMedia](<https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/>) for 3.15, and list them in the pull request.
- [ ] **Step 2:** Failing unit tests for `StoryMotion`, with the import mocked:
  - it loads nothing below 861 px wide, below 700 px high, or with reduced motion, and loads if the window later becomes large enough;
  - it loads once, when the story comes within 800 px;
  - before the import **and again after it**, it stops if the story's top is above the bottom of the window or the page has gone (focus 1; test with a slow import);
  - a failed import changes nothing (focus 2); leaving the page calls the clean up. If the story was running, coming back starts it again in a layout effect from the module already loaded, without the position check, so the page has its full height before the scroll position returns.
- [ ] **Step 3:** Failing browser tests:
  - at 1440, at each of five scroll positions, one step has opacity 1 and the others 0, forward and back, and all five headings stay in the accessibility tree;
  - opening the film's words does not move where the story stops (focus 3);
  - a resize from 1440 to 700 in the middle of step 3 leaves step 3 in the window (focus 4);
  - at 1280 by 720 nothing is cut off or under the header; at 1280 by 640, at 390, and with reduced motion, no request contains GSAP and all five steps show;
  - "Skip the story" shows only while the story is pinned, and moves the focus to the next heading;
  - scroll past the story, follow a link, then go back: the same heading is in view.
- [ ] **Step 4:** Add `gsap` 3.15.1 and build both files. Port the timeline from `mockup.html` (3,200 px, `scrub: 0.6`) with these rules: change `opacity`, never `visibility`; waiting boxes at 0.22 and their labels at 0.85 (4.5:1 needs it in light mode); start the pin below the header and take the header off the stage's height; call [`ScrollTrigger.refresh(true)`](<https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()/>) when a `ResizeObserver` sees the content above change; remember the current step and scroll to it after a revert. No other animation on the page.
- [ ] **Step 5:** Record the package: decision 0012 (this page only; free, GSAP's own "no charge" licence), the licence exception `pkg:npm/gsap`, and the third party list.
- [ ] **Step 6:** All commands of Task 4, step 3. GSAP is not in the page's first load. Fresh review, pull request, Codex. **The owner merges it** (new package and a workflow change).

## After both

- **Before the flag is turned on:** a described version of the film (WCAG 2.2 AA, 1.2.5), with the same voice, that pauses the picture to say what it shows. The page then offers both versions. It needs its own short plan.
- The owner turns on `page.lab` and `case.fastpilot` when the website launches.
- **Noticed, not in this plan:** Home shows FastPilot's June figure, 0.992, and "~210 tests"; both are out of date. Foresight's case study still has a `/work/` address, although #175 moves case studies to Lab.
