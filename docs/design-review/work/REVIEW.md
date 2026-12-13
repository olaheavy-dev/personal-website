# Page 2 Design Review: Work (`/work`)

> Version: **v6 (Approved, Career Dossier + Engineering Illustration)** · Status: **Approved by owner (2026-12-13)** · Epic: [#184](https://github.com/olaheavy-dev/personal-website/issues/184) · IA Alignment: [#175 (Option 1)](https://github.com/olaheavy-dev/personal-website/issues/175)
> Design Direction: [`docs/design-review/DESIGN_DIRECTION.md`](../DESIGN_DIRECTION.md)

---

## 1. Critique of the Live Baseline (`main`, post-#172)

Stacking all 7 career stops as full-width vertical tickets plus a 6-row single-column Toolkit stretched `/work` to **4,226 px** on desktop. Older roles occupied the same vertical real estate as the current flagship role at HBK, the signature Lagos danfo, paper plane, and London bus sat tucked in a narrow left rail, and the mixed-logo Toolkit chip cloud felt busy.

---

## 2. Proposed Redesign: Work v6 ("Career Dossier", revised after owner feedback)

**What changed from v5 to v6:**

- Replaced the travel-themed notebook illustration with a bespoke, true-alpha transparent **software-engineering spot illustration** (`docs/design-review/work/assets/work-engineering-vignette.webp`, 43 KB WebP, zero embedded text): an angled warm-paper laptop with lilac and teal code bars, a sensor-data signal wave card, connected modular service blocks, database cylinder, and verified check badge. Floating directly on the header surface with zero inner box and zero edge halos in both light (`#FAF8F5`) and dark (`#131217`) themes.

**Previous v5/v4 changes retained:**

- Clean `Toolkit` heading (removed `Languages, AI, data & delivery`) with a **3x2 Structured Stack Directory** (6 balanced cards with lilac/teal category icons and uniform monospace tags).
- Two-line year and role eyebrows on Stanbic IBTC, Access Bank, and Galooli; heading set to **`Banking & IoT`**; `3 client engagements` removed from Deimos.
- Desktop height is **2,952 px** (1,274 px / 30% shorter than the 4,226 px live baseline).

**Section-by-section layout:**

1. **Horizontal Lagos-to-London Transit Strip (Above the Fold):**
   - Replaces the 2,800 px vertical rail with a single horizontal journey strip directly beneath the `Work` header: the **Lagos danfo** (`Lagos & Remote · 2016 to 2024`), a dotted flight leg with the **paper plane**, and the **London bus** (`United Kingdom · 2024 to now · HBK`), paired with a **`Jump to toolkit ↓`** pill.
2. **Tier 1: Current Role Spotlight (HBK):**
   - **HBK (`2024 to now · Backend Software Engineer`)** gets the sole full-width landmark boarding-pass card (strong ink border, offset shadow, `Current` badge, `Read more ⌄`, and a right-hand `2025 R4 Aiana public launch (HBK) ↗` milestone stub).
3. **Tier 2: Deimos Consultancy Bento (`2022 to 2024`):**
   - One grouped warm container holding **Mukuru**, **uLesson**, and **Optty** side-by-side in a 3-column desktop grid (2+1 on tablet, stacked on mobile), each with its monochrome logo, summary, sourced proof, and `Read more ⌄` expander.
4. **Tier 3: Banking & IoT (`2016 to 2022`):**
   - **Stanbic IBTC**, **Access Bank**, and **Galooli** sit side-by-side in a clean 3-column desktop row with two-line year/role eyebrows, monochrome logos, sourced proof, and `Read more ⌄` expanders.
5. **3x2 Structured Stack Directory (`Toolkit`):**
   - Six evenly proportioned cards (`rounded-[16px] border border-border-primary bg-bg-elevated`) in a 3-column desktop grid (2-column tablet, 1-column mobile), each with a tinted category icon, hairline divider, and uniform monospace tags (`--color-bg-secondary`).
6. **Footer Parity:**
   - Inherits the approved Home v7 Footer boarding-pass stub (`Based in United Kingdom` + social icons, without the redundant `Availability` block).

---

## 3. Matched Before & After Renders

All renders use the real compiled self-hosted fonts (Bricolage Grotesque, Geist, Geist Mono), real CSS tokens from `src/styles/tokens.css`, real SVG vehicles and marks, and real records from `e2e/fixtures/fake-content.mjs`.

| Viewport                  | Theme | Live Before (`main`)                                               | Proposed After (v6)                                              |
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

- **Geometry (Playwright verified on all 8 After v6 renders):**
  - Zero horizontal overflow (`scrollWidth === innerWidth`) at 390, 768, and 1440 px in both light and dark themes.
  - Exact container left gutter parity (`h1Left === toolkitLeft`: 17 px at 390 px, 23 px at 768 px, 152 px at 1440 px).
  - Desktop height reduced from 4,226 px to **2,952 px** (1,274 px shorter); tablet reduced from 4,538 px to **3,856 px** (682 px shorter); mobile reduced from 5,580 px to **5,498 px**.
  - Every new interactive control (`Jump to toolkit`, `Read more`, proof source links) meets `>= 44 px` height.
- **Invariants to keep green:**
  - Preserve `SiteHeader`, `VehicleSprites`, `#slug` anchor auto-expansion, noscript disclosure fallback, claims policy, and feature flags.
