# FastPilot case study: build plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development or superpowers:executing-plans, task by task. Tick the boxes as you go.

**Goal:** build `/lab/fastpilot` as approved in [`REVIEW.md`](./REVIEW.md).

**Architecture:** a prerendered page with its words in one typed file and its two links from Supabase. The server sends the complete still page. Two small client parts add to it: the film's play button, and the scroll story, which fetches GSAP only on a large screen, with motion allowed, when the story is near.

**Tech stack:** Next.js 16.4.6, React 19, Tailwind CSS v4, Supabase, Vitest, Playwright, `gsap` 3.15.1.

**Spec:** [`REVIEW.md`](./REVIEW.md); exact words in [`mockup.html`](./mockup.html).

```mermaid
flowchart LR
  A["PR 1: the page, still<br/>Tasks 1 to 4"] --> B["PR 2: the scroll story<br/>Task 5, GSAP"] --> C["Owner turns on<br/>case.fastpilot"]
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
- `gsap` 3.15.1 exactly. Not `@gsap/react`: it imports GSAP itself, so every visitor would download it. Clean up with `gsap.matchMedia().revert()`.

## Review focus

1. A visitor who opens the page part way down, or jumps past the story: the text must not move under them. (Task 5)
2. GSAP fails to load: the still version stays. (Task 5)
3. The window is resized or the phone is turned during the story: it changes version without hidden text. (Task 5)
4. Safari asks for the film in parts and plays nothing if the server ignores that. (Task 2)
5. Supabase cannot be read: the page still shows, without "Try FastPilot". (Task 3)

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

**Files:** `src/lib/flags/registry.ts`, `src/app/sitemap.ts`, one migration, `supabase/seed.sql`, `docs/flags.md`, and their tests.

**Produces:** `CaseStudyEntry` gains `base: "/work" | "/lab"`; `caseStudyHref(entry, flags, viewer): string | null` returns `` `${base}/${slug}` ``; `visibleCaseStudies(flags, viewer): string[]`.

- [ ] **Step 1:** Failing tests: with `case.fastpilot` on, `caseStudyHref` gives `/lab/fastpilot`; with it off, preview or missing, `null`. The other four entries keep `/work/...` and stay `planned`. The sitemap has `/lab/fastpilot` only when `page.lab` and `case.fastpilot` are both on.
- [ ] **Step 2:** Run `pnpm vitest run src/lib/flags src/app/sitemap.test.ts src/lib/home`. Expect the new tests to fail.
- [ ] **Step 3:** Add `{ slug: "fastpilot", flag: "case.fastpilot", stopSlug: null, base: "/lab", status: "planned" }` and the functions. Task 3 changes it to `live`.
- [ ] **Step 4:** `pnpm exec supabase migration new fastpilot_case_study`: insert `('case.fastpilot', 'off')` with `on conflict do nothing`; set FastPilot's `live_url` to `https://fastpilot.olaheavy.dev` and `links_checked_on` to the day it is checked. It must be safe to run twice. Same values in the seed. Add the replay test that `docs/database.md` asks for.
- [ ] **Step 5:** `make db-reset && make db-test && make migration-order`, then the tests of step 2. All pass. Commit.

## Task 2: the film

**Files:** `public/media/fastpilot/fastpilot-film.mp4`, `public/media/fastpilot/poster.jpg` (1280 px wide, under 60 KB), `FilmPlayer.tsx`, its test, `e2e/case-study.spec.ts`.

**Produces:** `<FilmPlayer src poster title />`.

- [ ] **Step 1:** Failing tests: the first render has the poster and a button named "Play the film, 58 seconds, with sound", and **no** `<video>` and no `.mp4` in the HTML. After a click there is a `<video controls playsInline>` with the source, it starts, and it has the focus.
- [ ] **Step 2:** Failing browser test: a request for the film with `Range: bytes=0-1` answers `206` and `content-type: video/mp4`.
- [ ] **Step 3:** Build it. If playing is refused, the controls stay and nothing throws.
- [ ] **Step 4:** Both tests pass. Commit.

The film stays out of the HTML on purpose: `scripts/check-budget.mjs` counts every file a `<video>` names.

## Task 3: the page, still

**Files:** `src/lib/lab/fastpilot.ts`, the five section components, `src/app/lab/fastpilot/page.tsx`, their tests.

**Consumes:** `gatePage`, `getLabProjects`, `FilmPlayer`, `MetricSource`.

**Produces:** `QuestionStory` renders `<div data-story>` holding five `[data-step]`, five `[data-bar]`, and an SVG whose parts carry `data-n` and lines `data-s` (0 to 4), as in the mockup.

- [ ] **Step 1:** Failing test on the words file: every figure has a `source.url` that starts with `https://github.com/olaheavy-dev/fastpilot`; no text contains "Gemini", "GPT", "Claude", "pytest" or "passed in".
- [ ] **Step 2:** Failing test on the page: one `h1`; the seven parts in the order of `REVIEW.md`; the music credit with both links; the film's words inside `<details>`; "Try FastPilot" only when `liveUrl` is set; with a failed read, everything else still shows.
- [ ] **Step 3:** Build the words file, the sections and the page. The diagram has a text alternative and is hidden up to 600 px, where the steps sit on the dotted route.
- [ ] **Step 4:** Change the registry entry to `live`. Unit tests pass. Commit.

## Task 4: checks, then PR 1

**Files:** `e2e/case-study.spec.ts`, `e2e/visual.spec.ts`, `e2e/flags.spec.ts`, `e2e/fixtures/fake-content.mjs`, `scripts/check-budget.mjs`, `docs/decisions/README.md`.

- [ ] **Step 1:** Browser tests: axe clean in light and dark at 390 and 1440; no sideways scroll at 375; every control reachable by keyboard; 404 with either flag off, and back after a revalidation; the whole page readable with JavaScript off.
- [ ] **Step 2:** Add `/lab/fastpilot` to the budget (600 KB), to the prerendered list and to the visual comparison (reduced motion).
- [ ] **Step 3:** `make check`, `make e2e`, `make e2e-flags`, `make e2e-cold`, `make build && make shots`. Compare every screenshot with the renders.
- [ ] **Step 4:** Fresh review, pull request, Codex. Merging also applies Task 1's migration to the hosted database. The flag is off, so visitors see no change on this page; Home's FastPilot card gains "Try it".

## Task 5: the scroll story, PR 2

**Files:** `StoryMotion.tsx`, `story-timeline.ts`, their tests, `e2e/case-study.spec.ts`, `package.json`, `.github/workflows/dependency-review.yml`, `docs/decisions/0012-dependencies-and-pre-approved-packages.md`, `docs/references/third-party.md`.

**Produces:** `startStory(root: HTMLElement): () => void` (starts it, returns the clean up).

- [ ] **Step 1:** Read GSAP's pages on [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [matchMedia](<https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/>) for 3.15, and list them in the pull request.
- [ ] **Step 2:** Failing unit tests for `StoryMotion`, with the import mocked: it loads nothing below 861 px, below 600 px high, or with reduced motion; it loads nothing if the story's top is already above the bottom of the window (review focus 1); it loads once when the story comes within 800 px; a failed load changes nothing (focus 2); unmounting calls the clean up.
- [ ] **Step 3:** Failing browser tests at 1440: at each of five scroll positions exactly one step is visible, in order, forward and back; at 390 and with reduced motion no request contains GSAP and all five steps are visible; resizing from 1440 to 700 in the middle of the story shows all five steps (focus 3).
- [ ] **Step 4:** Add `gsap` 3.15.1 and build both files. Port the timeline from `mockup.html`: pin for 3,200 px, `scrub: 0.6`.
- [ ] **Step 5:** Record the package: decision 0012 (this page only; free, GSAP's own "no charge" licence), the licence exception `pkg:npm/gsap`, and the third party list.
- [ ] **Step 6:** All commands of Task 4, step 3. GSAP is not in the page's first load. Fresh review, pull request, Codex. **The owner merges it** (new package and a workflow change).

## After both

- The owner turns on `page.lab` and `case.fastpilot` when the website launches.
- **Noticed, not in this plan:** Home shows FastPilot's June figure, 0.992, and "~210 tests"; both are out of date. Foresight's case study still has a `/work/` address, although #175 moves case studies to Lab.
