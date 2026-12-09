# Design system — "The Digital Product Atelier"

Editorial, Swiss-grid, quietly luxurious. Strong serif headlines, a precise sans for everything
functional, hairline rules instead of boxes, and one accent colour used sparingly.
All values live in `src/styles/tokens.css`; never hard-code a colour or size elsewhere.

## Colour

| Token | Value | Use |
|---|---|---|
| `--c-ivory` | `#F5F1E9` | Page background |
| `--c-ink` | `#191B1D` | Primary text, solid buttons, the closing contact section |
| `--c-terracotta` | `#C85B43` | Accent for **large** type (italic headline words), marks and fills. 3.7:1 on ivory, so never body text |
| `--c-accent-ink` | `#A54530` | Accent for **small** text, links on hover, focus ring (5.3:1) |
| `--c-stone` | `#D9D6CC` | Secondary surface (typographic plates) |
| `--c-ink-2` / `--c-ink-3` | `#4C4F53` / `#6A6D70` | Secondary / tertiary text (7.3:1 / 4.6:1) |
| `--c-line` / `--c-line-strong` | ink at 14% / 32% | Hairline rules — the main structural device |

Dark sections (`.contact`, `.site-footer`) re-map the semantic tokens (`--fg`, `--fg-muted`,
`--accent-text`, `--c-line`) so every component works on ink without new classes.
All pairings were checked to WCAG 2.1 AA.

## Type

- **Instrument Serif** (400 + italic): display, section titles, case-study titles, index rows,
  big numbers. Italic + terracotta marks *one* word per headline — never more.
- **Manrope Variable**: body, navigation, labels, data.
- Eyebrows/labels: 12px, 600–700, uppercase, `0.14em` tracking.
- Scale is fluid (`clamp`) from 360px to 1440px: `--fs-display`, `--fs-h2`, `--fs-h3`, `--fs-lede`,
  `--fs-body`, `--fs-small`, `--fs-micro`, plus `--fs-mega` for the contact headline.

## Grid & space

- 12 columns, max width 1440px (`--container`), fluid page margin `--gutter`, column gap `--col-gap`.
- Recurring composition: a **3–4 column meta rail** (index number, label, facts table) next to an
  **8-column content field**. Case studies alternate the rail left/right (`.case--flip`).
- 4px spacing scale `--s-1` … `--s-11`; sections breathe with `--section-space` (80–160px).

## Components

| Component | Class | Notes |
|---|---|---|
| Button | `.btn` + `--solid` / `--ghost` / `--sm` | Pill; fill sweeps up on hover; arrow nudges |
| Text link | `.link-arrow` | Underline draws in on hover |
| Section header | `.section-head` + `.section-index` | `01 — Label` rail + serif H2 |
| Facts table | `.case__facts`, `.about__now`, `.hero__meta` | `dt`/`dd` rows separated by hairlines |
| Case study | `.case` | Meta rail · visual · summary + points |
| Screenshot frame | `.shot` | Real screenshots only; 6px radius, hairline + soft plate shadow |
| Typographic plate | `.plate--device`, `.plate--pipeline` | For work that can't show screens — never fake UI |
| Index | `.index__row` | "More work" list; desktop shows a cursor-following preview, touch shows a thumbnail |
| Pill | `.pill`, `.pill--live` | Status only |

## Motion

- `data-reveal`: fade and 18px rise, 800ms, staggered 70ms between siblings. Only hidden when JS
  runs **and** the user allows motion.
- Hover: 160–320ms, `--ease-out`. Nothing loops except the status pulse and the hero's slow
  dashed "data flow" lines.
- `prefers-reduced-motion: reduce` zeroes every duration, disables parallax, smooth scroll and loops.

## Imagery rules

1. Project visuals are **real screenshots** (`src/assets/images/work`, WebP at 900/1600w via
   `scripts/optimize_images.py`). No AI-generated UI, logos or client work.
2. Confidential work uses a typographic plate plus a caption saying why there are no screens.
3. Atmospheric art (the hero plate) may be generative or AI-rendered: see the README for how to
   swap in a rendered artwork.
