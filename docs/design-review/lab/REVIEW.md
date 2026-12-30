# Page 3 Design Review: Lab (`/lab`)

> Version: **v2 (Approved)** · Status: **Approved by owner (2026-12-13)** · Epic: [#184](https://github.com/olaheavy-dev/personal-website/issues/184) · IA Alignment: [#175 (Option 1)](https://github.com/olaheavy-dev/personal-website/issues/175) and [#161](https://github.com/olaheavy-dev/personal-website/issues/161)
> Design Direction: [`docs/design-review/DESIGN_DIRECTION.md`](../DESIGN_DIRECTION.md)

---

## 1. Critique of the Live Baseline (`main`)

`/lab` currently renders a `<ComingSoon />` placeholder referencing older project names (`Foresight`, `HomeScout`). Per **#175 (Option 1)** and owner guidance, **Vestagraph**, **Layover**, and **FastPilot** will all be live before olaheavy.dev launches, so `/lab` presents all three as shipped products with equal stature, live links, GitHub repositories, preview media, and deep case studies (`/lab/[slug]`).

---

## 2. Proposed Design: Lab v2 (revised after owner feedback)

**What changed from v1 to v2:**

- Removed all `In progress` badges and the `On the workbench` sub-section so **Vestagraph**, **Layover**, and **FastPilot** all appear as live, shipped products in that order.
- Gave each product a full-width alternating 2-column showcase band (`--color-bg-elevated` copy panel + `--color-bg-secondary` preview stage) with **`Read case study →`** (`/lab/vestagraph`, `/lab/layover`, `/lab/fastpilot`), **`Try it ↗`**, and **`GitHub ↗`**.
- _(Note for Home implementation #186: set `in_progress = false` for Vestagraph and Layover in `lab_projects` so Home also shows them without `In progress` tags once live.)_

**Section-by-section layout:**

1. **Editorial Header & Bespoke Workshop Illustration:**
   - Two-column header from `md`: `Products & case studies` eyebrow, **`Lab`** H1, product-first intro, quick-jump pills (`Vestagraph`, `Layover`, `FastPilot`), and our bespoke true-alpha transparent illustration (`docs/design-review/lab/assets/lab-workshop-vignette.webp`, 69 KB WebP, zero embedded text, zero edge halos in light and dark).
2. **Product 1: Vestagraph (`#vestagraph`):**
   - Left copy (`Home decisions · England`, summary, 3 product bullets, `Read case study →`, `Try it ↗`, `GitHub ↗`) + Right preview stage (`vestagraph.olaheavy.dev`, `Check · Real Cost · Compare`, `Open Vestagraph ↗`).
3. **Product 2: Layover (`#layover`, alternating split):**
   - Left preview stage (`layover.olaheavy.dev`, `Routes · Stays · Itinerary`, `Open Layover ↗`) + Right copy (`Travel planning · UK`, summary, 3 product bullets, `Read case study →`, `Try it ↗`, `GitHub ↗`).
4. **Product 3: FastPilot (`#fastpilot`):**
   - Left copy (`FastAPI learning workspace`, summary, 3 product bullets, `Read case study →`, `Try it ↗`, `GitHub ↗`, AI-narration disclosure per #161, for the 2 minute demo only: the owner chose no label for the 3D film, 29 Dec 2026) + Right preview stage (`fastpilot.olaheavy.dev`, `Understand · Watch · Practise`, `Watch 2 min demo ↗`, poster-first and reduced-motion safe).
5. **Footer Parity:**
   - Inherits the approved Home v7 and Work v6 Footer boarding-pass stub (`Based in United Kingdom` + social icons, without the redundant `Availability` block).

---

## 3. Matched Before & After Renders

All renders use the real compiled self-hosted fonts (Bricolage Grotesque, Geist, Geist Mono), real CSS tokens from `src/styles/tokens.css`, and verified product copy from `e2e/fixtures/fake-content.mjs` plus `olaheavy-dev/vestagraph-platform` and `olaheavy-dev/layover`.

| Viewport                  | Theme | Live Before (`main`)                                               | Proposed After (v2)                                              |
| ------------------------- | ----- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 1440x900 (Above the fold) | Light | [before-1440-atf-light.webp](./renders/before-1440-atf-light.webp) | [after-1440-atf-light.webp](./renders/after-1440-atf-light.webp) |
| 1440x900 (Above the fold) | Dark  | [before-1440-atf-dark.webp](./renders/before-1440-atf-dark.webp)   | [after-1440-atf-dark.webp](./renders/after-1440-atf-dark.webp)   |
| 1440 px (Full page)       | Light | [before-1440-light.webp](./renders/before-1440-light.webp)         | [after-1440-light.webp](./renders/after-1440-light.webp)         |
| 1440 px (Full page)       | Dark  | [before-1440-dark.webp](./renders/before-1440-dark.webp)           | [after-1440-dark.webp](./renders/after-1440-dark.webp)           |
| 768 px (Tablet)           | Light | [before-768-light.webp](./renders/before-768-light.webp)           | [after-768-light.webp](./renders/after-768-light.webp)           |
| 768 px (Tablet)           | Dark  | [before-768-dark.webp](./renders/before-768-dark.webp)             | [after-768-dark.webp](./renders/after-768-dark.webp)             |
| 390 px (Mobile)           | Light | [before-390-light.webp](./renders/before-390-light.webp)           | [after-390-light.webp](./renders/after-390-light.webp)           |
| 390 px (Mobile)           | Dark  | [before-390-dark.webp](./renders/before-390-dark.webp)             | [after-390-dark.webp](./renders/after-390-dark.webp)             |

---

## 4. Verification & Implementation Guardrails

- **Geometry (Playwright verified on all 8 After v2 renders):**
  - Zero horizontal overflow (`scrollWidth === innerWidth`) at 390, 768, and 1440 px in both light and dark themes.
  - Exact container left gutter parity (`h1Left`: 17 px at 390 px, 23 px at 768 px, 152 px at 1440 px).
  - Page height: **2,394 px** on desktop (~2.66 viewports), **3,728 px** on tablet, **3,948 px** on mobile.
  - Every new interactive control meets `>= 44 px` height.
- **Invariants to keep green:**
  - Feature-flagged behind `page.lab` (returns 404 when off); `Read case study` links to `/lab/[slug]` when its case-study flag is enabled; `Try it` renders only while `live_url` is set.
  - Live product screenshots and FastPilot's film (it replaces the 20.5 s inline cut: owner, 29 Dec 2026) lazy-load with zero CLS and respect `prefers-reduced-motion: reduce`.
