# Page 4 Design Review: Lab Case Study (`/lab/[slug]`)

- **Status:** Approved (v3, locked for implementation)
- **Epic:** [#184](https://github.com/olaheavy-dev/personal-website/issues/184)
- **Route:** `/lab/[slug]` (Specimen: `/lab/fastpilot`; reusable template for `/lab/vestagraph` and `/lab/layover`)
- **Feature flag:** `lab` (inherits Lab route flag; returns 404 when off or for unknown slugs)
- **Baseline note:** `/lab/[slug]` is a net-new route that does not exist yet on `main` (see [#161](https://github.com/olaheavy-dev/personal-website/issues/161) and [#175](https://github.com/olaheavy-dev/personal-website/issues/175)), so there is no live Before capture. Every FastPilot metric, stack item, and architecture detail is verified against the `olaheavy-dev/fastpilot` repository README.

## 1. Visual Elevation Summary (v3)

Upgraded into a publication-grade engineering case study with real product UI, visual storyboards, a three-plane architecture blueprint, a layered security boundary, and data-driven benchmark charts (v3 adds clear vertical spacing between the hero and workspace specimen, removes section and TOC numbering, and removes the Honest Limitations section per owner review):

1. **Asymmetric editorial hero + compact technical ledger:** Two-column desktop hero (`minmax(0, 1.45fr) minmax(280px, 0.75fr)` at `>= 1024px`) pairing the `Back to Lab` link, H1, concise summary, and three actions (`Try FastPilot`, `GitHub repository`, `Watch full demo (2 min)`) with a right-hand metadata ledger (`Role`, `Core stack`, `Learning loop`, `Quality gate`).
2. **High-craft FastPilot Workspace Specimen (hero stage):** Real split IDE + agent self-correction workspace preview (`Chat` / `Agent` / `Playground` chrome, live 3-step self-correction trace with `[1]` citation chip, syntax-highlighted `main.py` diff patch in dark editor contrast, and `3 passed in 0.14s · HTTP 422 on negative skip` sandbox terminal readout), paired with the 20.5 s silent walkthrough cut disclosure and 2 min narrated Loom demo link (per #161).
3. **Editorial metric ribbon + Problem / Solution / Verification strip (`TL;DR & measured results`):** Oversized typographic numerals (`0.900`, `7 -> 9/10`, `0 x 5xx`) set on a clean hairline rule instead of boxed cards, above a compact three-column `Problem`, `Solution`, and `Verification` summary.
4. **Visual Storyboard Customer Journey (`Descriptive customer journey`):** Connected three-stage flow (`Understand` -> `Watch` -> `Practise`) where each stage opens with a mini product UI artifact (cited chat reply with `[1]`, dark traceback-to-patch trace, interactive sandbox `Run` preview) above structured `User goal`, `Under the hood`, and `Verified output` rows.
5. **Three-plane Blueprint System Architecture (`System architecture`):** Dot-grid engineering blueprint containing a responsive inline SVG schematic (`>= 640px`) across three explicit planes: **Plane 01 Offline Indexing Pipeline** (`FastAPI Docs & Repos` -> `Tree-sitter AST Chunker` -> `Voyage-4-lite + BM25` -> `Hybrid index`), **Plane 02 Live Request & Retrieval Orchestration** (`Streamlit App` -> `HTTP/SSE` -> `FastAPI Backend` fanning out to `Qdrant + Voyage + Gemini 3.8`, `Redis 8`, and `Opik / Comet`), and **Plane 03 Isolated Security Zone** reached solely via dashed teal `Unix socket · no net`. Below `640px`, it switches cleanly to a connected vertical flow with directional protocol labels.
6. **Layered Trust Boundary & Defence-in-Depth (`Security boundary: the runner sidecar`):** Dashed teal trust-boundary shell tagged `unix:///var/run/runner.sock` with four sequential containment gates (`Gate 01 No network stack`, `Gate 02 Zero API keys`, `Gate 03 Read-only root FS`, `Gate 04 Dropped caps & cgroups`).
7. **Benchmark & Trade-Off Evidence Ledger (`Evidence-backed decisions (V1 to V2)`) + Continue in Lab:** Horizontal visual comparison bars backed by live `POST /query` eval numbers (`27.9%` truncated vs `0%` truncated for Tree-sitter AST; `30/36 wins (+21 pts)` for Hybrid T1b + `rerank-2.5` vs `+34 s` latency for the skipped two-stage LLM router), with `Shipped` stamps, followed by the bottom links to `/lab/vestagraph` and `/lab/layover`.

## 2. Reusable Case Study Template Contract (FastPilot, Vestagraph, Layover)

Every `/lab/[slug]` page shares the same structural rhythm and component architecture, populated from structured case-study entries:

| Section                    | FastPilot (`/lab/fastpilot`, real data)                                  | Vestagraph (`/lab/vestagraph`, stub until content lands)         | Layover (`/lab/layover`, stub until content lands)               |
| -------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| Hero + metadata ledger     | Role, Core stack, Learning loop, Quality gate                            | Role, Core stack, Product focus, Status                          | Role, Core stack, Product focus, Status                          |
| Product Workspace Specimen | Split Agent trace + syntax-highlighted `main.py` diff + sandbox terminal | Product workspace preview specimen (stub)                        | Product workspace preview specimen (stub)                        |
| TL;DR & metric ribbon      | `0.900`, `7 -> 9/10`, `0 x 5xx` + Problem / Solution / Verification      | Sourced KPIs (when measured) + Problem / Solution / Verification | Sourced KPIs (when measured) + Problem / Solution / Verification |
| Visual customer journey    | 3-stage connected storyboard with mini UI artifacts                      | 3-stage connected storyboard (stub)                              | 3-stage connected storyboard (stub)                              |
| System architecture        | 3-plane dot-grid SVG schematic (`>= 640px`) + mobile vertical flow       | Multi-plane SVG schematic + mobile vertical flow (stub)          | Multi-plane SVG schematic + mobile vertical flow (stub)          |
| Deep dive / trust boundary | 4-gate runner sidecar defence-in-depth shell                             | Domain-specific engineering deep dive (stub)                     | Domain-specific engineering deep dive (stub)                     |
| V1 to V2 benchmark ledger  | Horizontal comparison bars (AST chunking & rerank-2.5 vs LLM router)     | Key engineering trade-off comparisons (stub)                     | Key engineering trade-off comparisons (stub)                     |
| Continue in Lab strip      | Links to `Vestagraph` and `Layover`                                      | Links to `Layover` and `FastPilot`                               | Links to `Vestagraph` and `FastPilot`                            |

## 3. Motion & Reduced-Motion Contract (Aligned with #161)

- **Default motion:** Subtle IntersectionObserver tracking on the sticky desktop `On this page` index and gentle section reveals, keeping the workspace specimen and architecture blueprint immediately scannable without scroll-jacking.
- **`prefers-reduced-motion: reduce`:** All reveal transitions, smooth scrolling, and inline video autoplay disable cleanly; the media stage stays on its static poster frame with explicit user-initiated playback controls.

## 4. Playwright Geometry & Accessibility Verification (v3)

| Viewport & Theme | `scrollWidth` / `innerWidth` | Horizontal Overflow | Full Page Height | `h1` Left Offset | New Controls `< 44px` |
| ---------------- | ---------------------------- | ------------------- | ---------------- | ---------------- | --------------------- |
| 390 px (Light)   | `390 / 390`                  | None (`false`)      | `8,426 px`       | `17 px`          | `0`                   |
| 390 px (Dark)    | `390 / 390`                  | None (`false`)      | `8,426 px`       | `17 px`          | `0`                   |
| 768 px (Light)   | `768 / 768`                  | None (`false`)      | `5,743 px`       | `23 px`          | `0`                   |
| 768 px (Dark)    | `768 / 768`                  | None (`false`)      | `5,743 px`       | `23 px`          | `0`                   |
| 1440 px (Light)  | `1440 / 1440`                | None (`false`)      | `4,637 px`       | `152 px`         | `0`                   |
| 1440 px (Dark)   | `1440 / 1440`                | None (`false`)      | `4,637 px`       | `152 px`         | `0`                   |

_(Note: Existing shared header pill nav links at `>= 768px` remain at their `40 px` desktop height from `SiteHeader`; all new case-study controls, breadcrumb link, TOC links, buttons, and footer links meet `>= 44 px`.)_

## 5. Claims & Sources Audit

Every number in the FastPilot specimen is sourced directly from `olaheavy-dev/fastpilot` (`README.md`):

- `213 passing tests` and `>= 90%` coverage: FastPilot README CI badges and quality table.
- `0.900` production faithfulness (LLM judge, Gemini 3.8 Flash, 5 Dec 2026) and `0.935` deterministic answer coverage: FastPilot README live evaluation table.
- `7/10 -> 9/10` (`+20 pts`) agent pass rate lift with live sandbox self-correction: FastPilot README live evaluation table.
- `0 x 5xx` under concurrent load (`8` sessions, `2` agents, `24` live generations): FastPilot README load test section.
- `27.9%` silent code-chunk truncation eliminated by tree-sitter AST chunking and `30/36` pairwise wins (`+21 pts`) for `Hybrid T1b + rerank-2.5` vs `~34 s` skipped LLM router: FastPilot README V1-to-V2 decision log.
- `93%` cited API grounding in Agent mode and `3/3` AI-assisted playground fixes: FastPilot README evaluation results.
- Full 2 min narrated Loom demo URL (`https://www.loom.com/share/a1d6bf3ee7c54e5c93de4ac8c280992f`): FastPilot README & Issue #161.

## 6. Renders Index (v3)

- Desktop Above the Fold: [after-1440-atf-light.webp](./renders/after-1440-atf-light.webp) | [after-1440-atf-dark.webp](./renders/after-1440-atf-dark.webp)
- Desktop Full Page: [after-1440-light.webp](./renders/after-1440-light.webp) | [after-1440-dark.webp](./renders/after-1440-dark.webp)
- Tablet Full Page: [after-768-light.webp](./renders/after-768-light.webp) | [after-768-dark.webp](./renders/after-768-dark.webp)
- Mobile Full Page: [after-390-light.webp](./renders/after-390-light.webp) | [after-390-dark.webp](./renders/after-390-dark.webp)
