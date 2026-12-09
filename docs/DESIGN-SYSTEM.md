# Design system — "Retro desktop on grid paper"

Bright, playful and confident, in the style of the moodboard references (retro OS windows,
neo-brutalist dev portfolios, doodled landing pages): the page is a sheet of grid paper; content
sits in **windows** with a title bar (three square buttons, a file path, an optional tag); labels,
buttons and meta are set in a **monospace**; headlines pair a chunky display face with one
**italic serif** word; a few hand-drawn **doodles** add warmth. Thick ink outlines and hard offset
shadows hold it together. All values live in `src/styles/tokens.css`; don't
hard-code a colour or size elsewhere.

## Colour

| Token | Value | Use |
|---|---|---|
| `--c-paper` | `#FFF8EC` | Page background |
| `--c-ink` | `#17153B` | Text, outlines, shadows, footer |
| `--c-blush` | `#FFD9EA` | Hero background, OG image and icons (ink text) |
| `--c-rose` | `#FF5C93` | The hero's single accent: headline highlight, logo mark, marquee stars (ink text, 6.0:1) |
| `--c-violet` | `#6B4EFF` | Contact section, AI QA platform card, primary CTA, header Resume, mobile menu (white text, 5.1:1) |
| `--c-lime` | `#C6F24E` | Logo mark, marquee, section tags, terminal, toolbox Frontend chips (ink text, 13.4:1) |
| `--c-sky` | `#9ED0FF` | Metaflow.ai card, toolbox Tools chips (ink text, 10.7:1) |
| `--c-coral` | `#FF6B5B` | ChargeMate |
| `--c-sun` | `#FFCF3A` | Learning Pod card, Sublime job panel, badges |
| `--c-mint` | `#2ED3A7` | Cetasika card |
| `--c-lilac` | `#C3B4FF` | About section (with grid), JAADU card |
| `--c-pink` | `#FF9CCF` | Small accents, syntax colours in the hero editor |
| `--c-ink-2` | `#4A4770` | Secondary text on paper |
| `--c-live` | `#16A34A` | "Live" status dot only |

Text on colour is always ink, except on violet and ink (white).

**Hero palette.** The hero keeps to one colour family so it reads as designed rather than busy:
blush grid paper with rose, pink and lime accents, anchored by ink and white. The primary CTA and
header Resume are violet; the marquee below is a lime band with violet stars. The green status dot
is the only colour outside the family, kept because it signals availability. Measured contrast (WCAG 2.1):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| ink / paper | 16.5 | | ink / coral | 6.2 |
| ink-2 / paper | 8.2 | | ink / mint | 9.1 |
| white / violet | 5.1 | | ink / lilac | 9.4 |
| ink / sun | 11.8 | | white / ink | 17.4 |
| ink / lime | 13.4 | | ink / pink | 9.0 |
| ink / blush | 13.6 | | ink-2 / blush | 6.7 |

## Type

- **Unbounded Variable** (700–800): hero, section titles, card and case-study titles, logo mark.
  Tight tracking (`-0.03em`). One word per headline may be highlighted with a tilted sun `mark`.
- **Instrument Serif** italic: one accent word per headline (`.serif`), and the hero highlight.
- **JetBrains Mono Variable**: section tags (`.kicker`, numbered "01 · …"), buttons, navigation,
  chips, window title bars, meta lines, footer. Usually uppercase with slight tracking.
- **Plus Jakarta Sans Variable**: body copy.
- Fluid scale (`clamp`): `--fs-hero`, `--fs-mega`, `--fs-h2`, `--fs-card`, `--fs-lede`,
  `--fs-body`, `--fs-small`.
- All fonts are self-hosted through Fontsource (no third-party requests).

## Shape & space

- Outline `--border` (2px ink) and offset shadow `--pop` (5px 5px 0 ink) on cards, buttons,
  pills and dialogs; hover lifts to `--pop-hover`.
- Radii `--r-s`, `--r-m`, `--r-l`, `--r-pill`. Spacing `--s-1` … `--s-9`, sections use
  `--section-space`. Content width `--wrap` (78rem).

## Components

| Component | Class | Notes |
|---|---|---|
| Window bar | `.winbar` (`__btns`, `__name`, `__tag`) | Title bar on cards, jobs, toolbox, portrait, mini previews (as a URL bar) and dialogs |
| Doodle | `svg.doodle` + `#d-star` / `#d-squiggle` / `#d-arrow` / `#d-burst` | Decorative only (`aria-hidden`); `--spin`/`--bob` animate when motion is allowed |
| Button | `.btn` + `--violet` / `--lime` / `--sun` / `--coral` / `--ink` / `--ghost-ink` / `--sm` | Mono uppercase, 10px radius, offset shadow; presses in on click |
| Round button | `.round-btn` | Scroller arrows, dialog close |
| Header | `.site-header` | Floating pill; hides on scroll down, returns on scroll up |
| Marquee | `.marquee` | Tech list strip; only animates when motion is allowed |
| Project card | `.card` (`.winbar` + `.card__body`) + `--mint/--sky/--violet/--sun/--coral/--lilac`, `--wide`, `--flip` | Whole card opens a case-study dialog |
| Case study | `dialog.case` | Native modal: Escape, backdrop click, focus returns to the card |
| Mini card | `.mini` | "More work" horizontal scroller with snap points |
| Job | `.job--ink`, `.job--sun` | Experience panels |
| Toolbox | `.stack`, `.tabs`, `.tools` | Category filter using `aria-pressed` |
| Badge / sticker / chip | `.badge`, `.sticker`, `.chips` | Status and labels |

## Icons, scrollbar, scale

- **Icons**: one inline SVG sprite at the top of `index.html` (24px grid, 2.25 stroke, round caps):
  arrows, close, plus, check, sparkle. Use `<svg class="ic"><use href="#i-…"/></svg>`; arrows take
  `ic--ur`, `ic--d` or `ic--r` to nudge in their direction on hover. CSS-drawn marks (ticks,
  marquee stars) use the same shapes as masks (`--check`, `--sparkle`).
- **Scrollbar**: a retro window scrollbar — pink thumb with grip lines on a grid-paper track,
  lime arrow buttons; the "More work" scroller gets a slim version without arrows. Firefox falls back to `scrollbar-color`.
- **Scale**: `body { zoom: 0.8 }` from 1100px, `0.9` from 761px, 100% on phones.

## Motion

- `data-reveal`: fade and rise with a springy ease, staggered between siblings.
- Hero scene ("Code in, app out"): the editor retypes the `accent` and `value` props every 3.4s
  while the hero is visible, then the phone re-renders and a "Fast Refresh" toast appears. The
  "Change the accent" button jumps to the next step. With reduced motion nothing types; the
  button swaps values instantly.
- Hover: lifts, tilts and small wiggles, 150–700ms.
- `prefers-reduced-motion: reduce` zeroes every duration and stops the marquee, auto-shuffle and
  reveals.

## Imagery rules

1. Project visuals are **real screenshots** (`src/assets/images/work`, WebP at 900/1600w via
   `scripts/optimize_images.py <portfolio>/v1/img`). No AI-generated UI, logos or client work.
2. Screenshots are the exact images from the previous portfolio (`v1/img` in the `portfolio`
   repo), only resized: shown whole in a fixed 16:10 frame with `object-fit: contain`, never cropped.
3. Work that can't show screens (Cetasika, Metaflow.ai, the AI QA platform) uses an abstract illustration or a flow
   diagram that is clearly not a UI, plus a note saying why.
4. The hero scene is an illustration built in HTML/CSS (generic UI, no real product screens);
   the OG image is a capture of it.
