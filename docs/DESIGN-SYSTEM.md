# Design system — "Bold & colourful"

Bright, playful and confident: flat colour blocks, thick ink outlines, chunky offset shadows and
rounded shapes, with a chunky display face for headlines. Every section has its own colour so the
page reads as a sequence of bold panels. All values live in `src/styles/tokens.css`; don't
hard-code a colour or size elsewhere.

## Colour

| Token | Value | Use |
|---|---|---|
| `--c-paper` | `#FFF8EC` | Page background |
| `--c-ink` | `#17153B` | Text, outlines, shadows, footer |
| `--c-blush` | `#FFD9EA` | Hero, OG image and icons (ink text) |
| `--c-cobalt` | `#2F2BFF` | Mobile menu, TapTest card (white text on it) |
| `--c-coral` | `#FF6B5B` | Contact section, ChargeMate, Resume button |
| `--c-sun` | `#FFCF3A` | Marquee, highlight `mark`, primary CTA |
| `--c-mint` | `#2ED3A7` | Cetasika card |
| `--c-lilac` | `#C3B4FF` | About section, JAADU card |
| `--c-pink` | `#FF9CCF` | Small accents in the hero blocks |
| `--c-ink-2` | `#4A4770` | Secondary text on paper |
| `--c-live` | `#16A34A` | "Live" status dot only |

Text on colour is always ink, except on cobalt and ink (white). The hero is soft pink (blush). Measured contrast (WCAG 2.1):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| ink / paper | 16.5 | | ink / coral | 6.2 |
| ink-2 / paper | 8.2 | | ink / mint | 9.1 |
| white / cobalt | 7.2 | | ink / lilac | 9.4 |
| ink / sun | 11.8 | | white / ink | 17.4 |
| sun / cobalt | 4.9 (large text and marks only) | | ink / pink | 9.0 |
| ink / blush | 13.6 | | ink-2 / blush | 6.7 |

## Type

- **Unbounded Variable** (700–800): hero, section titles, card and case-study titles, logo mark.
  Tight tracking (`-0.03em`). One word per headline may be highlighted with a tilted sun `mark`.
- **Plus Jakarta Sans Variable**: body, navigation, labels, buttons.
- Fluid scale (`clamp`): `--fs-hero`, `--fs-mega`, `--fs-h2`, `--fs-card`, `--fs-lede`,
  `--fs-body`, `--fs-small`.
- Both fonts are self-hosted through Fontsource (no third-party requests).

## Shape & space

- Outline `--border` (2px ink) and offset shadow `--pop` (5px 5px 0 ink) on cards, buttons,
  pills and dialogs; hover lifts to `--pop-hover`.
- Radii `--r-s`, `--r-m`, `--r-l`, `--r-pill`. Spacing `--s-1` … `--s-9`, sections use
  `--section-space`. Content width `--wrap` (78rem).

## Components

| Component | Class | Notes |
|---|---|---|
| Button | `.btn` + `--sun` / `--coral` / `--ink` / `--ghost-ink` / `--outline-light` / `--sm` | Chunky pill with offset shadow; presses in on click |
| Round button | `.round-btn` | Scroller arrows, dialog close |
| Header | `.site-header` | Floating pill; hides on scroll down, returns on scroll up |
| Marquee | `.marquee` | Tech list strip; only animates when motion is allowed |
| Project card | `.card` + `--mint/--cobalt/--sun/--coral/--lilac`, `--wide`, `--flip` | Whole card opens a case-study dialog |
| Case study | `dialog.case` | Native modal: Escape, backdrop click, focus returns to the card |
| Mini card | `.mini` | "More work" horizontal scroller with snap points |
| Job | `.job--ink`, `.job--sun` | Experience panels |
| Toolbox | `.stack`, `.tabs`, `.tools` | Category filter using `aria-pressed` |
| Badge / sticker / chip | `.badge`, `.sticker`, `.chips` | Status and labels |

## Motion

- `data-reveal`: fade and rise with a springy ease, staggered between siblings.
- Hero blocks: "Remix" button re-rolls the shapes; one tile changes every 2.6s while the hero is
  visible and the tab is active.
- Hover: lifts, tilts and small wiggles, 150–700ms.
- `prefers-reduced-motion: reduce` zeroes every duration and stops the marquee, auto-shuffle and
  reveals.

## Imagery rules

1. Project visuals are **real screenshots** (`src/assets/images/work`, WebP at 900/1600w via
   `scripts/optimize_images.py`). No AI-generated UI, logos or client work.
2. Work that can't show screens (Cetasika, TapTest) uses an abstract illustration or a flow
   diagram that is clearly not a UI, plus a note saying why.
3. Decorative art (hero blocks, OG image) is generated from shapes in code.
