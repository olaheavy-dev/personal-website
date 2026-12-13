# Page 1 Design Review: Home (`/`)

> Version: **v7 (Approved)** · Status: **Approved by owner (2026-12-13)** · Epic: [#184](https://github.com/olaheavy-dev/personal-website/issues/184) · IA Alignment: [#175 (Option 1)](https://github.com/olaheavy-dev/personal-website/issues/175)
> Design Direction: [`docs/design-review/DESIGN_DIRECTION.md`](../DESIGN_DIRECTION.md)

---

## 1. Critique of the Live Baseline (`main`, post-#172)

The post-#172 baseline already has a strong hero, clear 5-second positioning, and well-tuned light and dark tokens. Three structural issues remain:

1. **Duplicate employer cards & back-to-back 3-column grids:** `SelectedStops` (Mukuru, Optty, Access Bank) repeats content verbatim from `/work` and sits directly above `HomeTwoUp`, creating two consecutive 3-column card grids.
2. **Tablet orphan-card stretch (`768 px`):** Forcing 3 cards into 2 columns makes one card stretch awkwardly across 2 columns on tablet.
3. **Misaligned with #175 (Option 1) and current Lab roster:** With deep engineering case studies moving to `/lab/[slug]` and `/work` owning the career timeline and toolkit, Home should showcase the active Lab products (**Vestagraph**, **Layover**, **FastPilot**) as products rather than "AI builds", and bridge cleanly to `/work` without repeating employer cards.

---

## 2. Proposed Changes (Home v7, revised after owner feedback)

**What changed from v6 to v7:**

- Removed the redundant company trail (`Galooli` through `HBK`) from the Career Route bridge since the Logo Rail already displays all companies above.
- Removed the redundant `Availability` block from the Footer boarding-pass stub (already shown in the Hero availability chip), leaving `Based in United Kingdom` and the social profile links cleanly anchored in the stub.
- Desktop page height drops further to **2,895 px** (~3.21 viewports, down 314 px from the live baseline).

**Previous changes retained:**

- Career Route CTA set to **`Explore career →`**.
- Home Lab cards (**Vestagraph**, **Layover**, **FastPilot**) carry product-first framing and a single **`Try it ↗`** link to each deployed product (no `Demo video` or `0.992` proof stub on Home).
- Professional, number-free Career Route bridge copy with the three verified employer proof figures (`17M+`, `90+`, `1M+`).

**Section-by-section layout:**

1. **Hero & Logo Rail (`Hero`, `HeroTickets`, `LogoRail`):**
   - Preserve the real `SiteHeader`, brand avatar pill (`/images/sunkanmi-256.jpg`), lilac name sweep, inline portrait, stacked Advantage Insights / Galooli boarding pass, dot-grid atmosphere, and monochrome logo rail.
   - Tighten Hero top padding (`2rem` mobile, `2.5rem` tablet+) and point the secondary Hero CTA to `#lab-showcase` ("See what I'm building ↓").
2. **Numbered Journey Stations (`JourneyStations`):**
   - Add Geist Mono station indices (`01` to `05`) beside `Idea`, `Design`, `Build`, `Ship`, and `Scale`.
3. **Promoted Lab Showcase (`#lab-showcase`):**
   - Eyebrow `In the lab`, heading `Products I'm building, open to inspect`, and top-aligned `See the whole lab →` pill.
   - **Desktop (`lg`):** **Vestagraph** (`In progress`, `Try it ↗`), **Layover** (`In progress`, `Try it ↗`), and **FastPilot** (`Try it ↗`) sit in one balanced 3-column editorial workbench row (`--color-bg-secondary`, subtle hairline border, zero ticket notches, aligned bottom link pills).
   - **Tablet (`768 px`):** Vestagraph and Layover sit 2-up on top; FastPilot spans full width as a compact horizontal row with its pills aligned right.
4. **Architectural Career Route Bridge (`#career-bridge`):**
   - Replaces the three duplicated `SelectedStops` employer cards with one bordered ledger band (`--color-bg-elevated` header + `--color-bg-secondary` 3-column hairline-divided proof strip).
   - Top half: eyebrow `Career route`, headline `Production engineering across banking, payments, edtech, IoT and analytics`, subtitle `Full career history, project notes, public sources and engineering toolkit.`, and primary CTA **`Explore career →`** (`/work`).
   - Bottom half: preserves the three real, sourced employer proof figures (`17M+ customers served (Mukuru)`, `90+ BNPL and local payment methods across 120+ countries (Optty)`, `1M+ downloads of the QuickBucks app (Google Play)`), each with its monochrome company mark and verified external source link.
5. **Footer / What's Next Pass (`NextStopBand`, `Footer`):**
   - Preserves the signature notched boarding pass while removing the redundant `Availability` block from the right-hand tear-off stub (keeping `Based in United Kingdom` and the social profile links).

---

## 3. Matched Before & After Renders

All renders use the real compiled self-hosted fonts (Bricolage Grotesque, Geist, Geist Mono), real CSS tokens from `src/styles/tokens.css`, real SVG marks from `public/logos/`, and real records from `e2e/fixtures/fake-content.mjs` plus verified GitHub repository metadata for Vestagraph and Layover.

| Viewport                  | Theme | Live Before (`main`)                                               | Proposed After (v7)                                              |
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

- **Geometry (Playwright verified on all 8 After v7 renders):**
  - Zero horizontal overflow (`scrollWidth === innerWidth`) at 390, 768, and 1440 px in both light and dark themes.
  - Exact container left gutter parity (`heroLeft === labLeft`: 17 px at 390 px, 23 px at 768 px, 152 px at 1440 px).
  - Zero orphan external-link arrows (last word + arrow wrapped in `white-space: nowrap`).
  - Every new interactive link and button meets `>= 44 px` height. _(Noted for implementation: existing desktop `PillNav` items measure 40 px tall and can be raised to `min-h-11` / 44 px in the implementation pass.)_
- **Data & seed alignment (for implementation):**
  - Update `supabase/seed.sql` and `e2e/fixtures/fake-content.mjs` `lab_projects` rows to include **Vestagraph** (`vestagraph-platform`), **Layover** (`layover`), and **FastPilot** (`fastpilot`) in Home display order.
- **Brand mark & motion invariants:**
  - Preserve production `SiteHeader` and `NextStopBand` boarding pass untouched.
  - Hover lifts (`translateY(-2px)`, 250 ms expo-out) disable cleanly under `prefers-reduced-motion: reduce`.
