# Shared Design Direction: olaheavy.dev

> Tracking epic: [#184](https://github.com/olaheavy-dev/personal-website/issues/184) · IA alignment: [#175 (Option 1)](https://github.com/olaheavy-dev/personal-website/issues/175) · Source tokens: [`src/styles/tokens.css`](../../src/styles/tokens.css)
> Status: Living document (updated as each page review is approved)

This document accumulates every locked visual, layout, motion, and craft rule established across the page-by-page design review of **olaheavy.dev**. Every subsequent page review inherits these rules and must explicitly justify any intentional deviation.

---

## 1. Whole-Product Architecture & Route Roles

Aligned with **#175 (Option 1)** and **#161**:

| Route                          | Role                                       | Key Job                                                                                                                                                                                                       |
| ------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` (Home)                     | Entry & 60-second pitch                    | Answer who Sunkanmi is, prove production AI and regulated systems depth, bridge to `/work` without duplicating its cards, and showcase Lab builds.                                                            |
| `/work`                        | Complete 10-year career timeline & toolkit | All seven career stops (HBK, Deimos group: Mukuru, uLesson, Optty, Stanbic IBTC, Access Bank, Galooli) with expandable details, public sources, and the grouped Toolkit. No standalone employer case studies. |
| `/lab`                         | Products & case studies index              | Media-led showcase for Vestagraph, Layover, and FastPilot as live shipped products.                                                                                                                           |
| `/lab/[slug]`                  | Deep engineering case studies              | Full architecture diagrams, V1 to V2 trade-offs, evaluation runs, code links, and motion explainers (Vestagraph, Layover, and FastPilot #161).                                                                |
| `/writing` & `/writing/[slug]` | Native Hashnode writing                    | Technical writing on evaluations, RAG, and production AI.                                                                                                                                                     |
| `/travel` & nested routes      | Interactive journey & galleries            | 3D globe (lazy) + accessible 2D map and country/trip galleries.                                                                                                                                               |
| `/about`                       | Longer story & colophon                    | Portrait, story, principles, skills by layer, education, certifications, and colophon.                                                                                                                        |
| Recovery & loading states      | First-class brand moments                  | `404` ("Wrong turn"), `error`, `global-error`, and a unified zero-CLS `loading` skeleton system.                                                                                                              |

---

## 2. Locked Visual System (Inherited from Tokens)

- **Philosophy:** _Journey / transit editorial_: warm paper and ink, one dotted route spine, pill UI, tight Bricolage display, Geist body, and Geist Mono station labels.
- **Surfaces (light / dark "night route"):**
  - Page canvas: `--color-bg-primary` (`#FAF8F5` / `#131217`)
  - Secondary surface: `--color-bg-secondary` (`#F3EFE8` / `#1C1B22`)
  - Tertiary / stub well: `--color-bg-tertiary` (`#EAE4DA` / `#24222B`)
  - Elevated surface (nav pill, hero ticket, footer pass): `--color-bg-elevated` (`#FDFCFA` / `#1F1D26`)
- **Accents & contrast rule:**
  - Brand lilac (`#CDB8FF`) and brand teal (`#1FA59A`) are **fills** with `--color-text-on-accent` (`#141418` light / `#131217` dark) on top, never text on light paper.
  - Inline links and text accents use `--color-text-link` (`#5B3FB8` light / `#CDB8FF` dark) and `--color-accent-teal-text` (`#0B6A62` light / `#5FD3C7` dark).
- **Typography:**
  - Display: **Bricolage Grotesque** (700 to 800, tight negative tracking)
  - Body: **Geist** (`>= 17 px` base)
  - Station labels, dates, indices, metadata: **Geist Mono** (uppercase, wide tracking)
- **Container & gutter math:**
  - Max content width: `max-w-wide` (`1200 px`)
  - Responsive horizontal gutter: `px-(--gutter)` (`--gutter: clamp(1rem, 0.6rem + 1.8vw, 2rem)` in `src/styles/tokens.css`)
  - Never override horizontal container padding with shorthand `padding: top 0 bottom`; always use `padding-block`.
- **Interactive targets:** Every button, link, and control maintains at least `44 px` height (`min-h-11` or `size-11`/`size-12`).
- **Brand mark guardrail:** Production `SiteHeader` keeps the real `/images/sunkanmi-256.jpg` avatar pill, sliding lilac `PillNav`, `ThemeToggle`, and `EmailButton` untouched unless a page spec explicitly modifies the shell.

---

## 3. Section Differentiation Rules (Locked in Page 1: Home)

To prevent the site from feeling like repeated identical card grids, every container shape has one clear job:

1. **Notched boarding-pass tickets** (`Ticket` with strong ink border and offset shadow): reserved for **landmark moments** (the Hero stacked stop pass and the Footer "What's next / Yours?" boarding pass) and the **career stops on `/work`**.
2. **Editorial workbench cards** (warm tinted surface `--color-bg-secondary`, subtle hairline border, no ticket notches): reserved for **Lab products** (**Vestagraph**, **Layover**, **FastPilot**), presented with product-first framing rather than "AI builds" labels. On Home, each Lab card carries a single **`Try it ↗`** link to the deployed product (demo videos and deeper walkthroughs live on `/lab` and `/lab/[slug]`).
3. **Architectural ledger / bridge bands** (full-width bordered band with crisp internal hairline dividers, no card shadows): reserved for **summary bridges and proof ledgers** (such as Home's Career Route bridge to `/work`), keeping copy professional and number-free while preserving sourced employer proof figures (`17M+`, `90+`, `1M+`).
4. **Zero cross-section repetition:** Never repeat the company list below the Logo Rail, and never repeat the `Availability` block in the Footer boarding-pass stub when the Hero availability chip already displays it.
5. **Inline link-icon discipline:** Always bind the last word and external-link arrow (`↗`) together with `white-space: nowrap` so an arrow never wraps onto a line by itself.
6. **Structured Stack Directory (locked in Page 2: Work):** Grouped skill and tool reference lists (`Toolkit`) use a balanced 3x2 card grid on desktop (`2x3` tablet, stacked mobile) with tinted category icons, hairline header dividers, and uniform monospace tags (`--color-bg-secondary`), avoiding mixed-colour third-party logo clouds.
7. **Bespoke editorial spot illustrations (locked in Page 2: Work):** Flat ink-line (`#141418`) editorial illustrations in the site's lilac (`#CDB8FF`), teal (`#1FA59A`), warm paper (`#FAF8F5`), and ochre palette, with zero embedded text, cut out cleanly to true-alpha transparent WebPs and floated directly on the header surface without inner boxes. Subject matter must match the page's job (software engineering and systems craft on `/work`; product workshop on `/lab`; reserve the open route-notebook, folded paper plane, compass rose, and boarding-pass stub vignette for Page 6: Travel `/travel`).
8. **Alternating product showcase bands (locked in Page 3: Lab):** Live shipped Lab products (**Vestagraph**, **Layover**, **FastPilot**) are presented in alternating 2-column editorial bands (`--color-bg-elevated` copy panel + `--color-bg-secondary` preview stage) with equal stature, product-first framing, `Read case study →`, `Try it ↗`, and `GitHub ↗` links, and zero `In progress` badges once live.
9. **Engineering case study system (locked in Page 4: Lab Case Study `/lab/[slug]`):** Asymmetric hero + right-hand metadata ledger above a split IDE and agent workspace specimen, sticky unnumbered `On this page` index (`>= 1280px`) and `<details>` drawer below, oversized hairline metric ribbon, visual 3-stage customer journey storyboard with mini UI artifacts, 3-plane dot-grid SVG architecture blueprint (`>= 640px`, swapping to a connected vertical flow on mobile), dashed teal 4-gate trust boundary, and horizontal V1-to-V2 benchmark bar charts.

---

## 4. Motion & Accessibility Norms

- **Curves:** expo-out `cubic-bezier(0.22, 1, 0.36, 1)` (250 to 600 ms) for reveals and hover lifts; spring `cubic-bezier(0.34, 1.56, 0.64, 1)` for small pops; 150 ms for colour transitions.
- **Reduced motion:** All non-essential transforms, route-draw animations, and hover translations turn off cleanly under `prefers-reduced-motion: reduce`.
- **Accessibility:** WCAG 2.2 AA (axe clean in light and dark), zero horizontal overflow (`scrollWidth <= innerWidth`), single `h1` per page, semantic landmarks, and no hover-only disclosures.
- **Claims policy & punctuation:** Every displayed figure comes directly from verified repository fixtures (`e2e/fixtures/fake-content.mjs` / `supabase/seed.sql`) with a visible source link. Zero dashes between words (decision 0014).
