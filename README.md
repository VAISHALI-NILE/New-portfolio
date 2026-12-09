# Vaishali Nile — Portfolio (v2)

Frontend & mobile engineer portfolio. Target URL: **https://vaishali-nile.github.io/portfolio/**

A single, fully static page: semantic HTML, hand-written CSS on a token-based design system, and
about 3 KB of gzipped JavaScript. [Vite](https://vite.dev) is used only as the build tool
(minification, hashed assets, self-hosted fonts). There is no framework runtime.

## Why no framework migration

The original site is plain HTML/CSS/JS, which suits a one-page portfolio: instant load, no
hydration, and it works on any GitHub Pages sub-path. Next.js would add a runtime, a
`basePath`/`assetPrefix` setup and a static-export step without improving anything a visitor sees.
The architecture is kept; only a build step was added.

## Develop

```bash
npm install
npm run dev        # local dev server
npm run lint       # ESLint
npm run build      # → dist/
npm test           # serves dist/ under /portfolio/ and checks it in Chromium (needs playwright)
```

`vite.config.js` uses `base: "./"`, so the build works from **any** path: `/portfolio/`,
`/New-portfolio/` or a custom domain. Canonical and Open Graph URLs point to `/portfolio/`.

## Structure

```
index.html                 all content (static, SEO-friendly)
src/main.js                entry: fonts, styles, behaviours
src/styles/                tokens.css · base.css · components.css · sections.css
src/js/studio.js           hero scene: editor retypes a prop, the phone re-renders ("Code in, app out")
src/js/navigation.js       floating header, accessible mobile menu, active-section nav
src/js/interactions.js     reveal, marquee, case-study dialogs, "More work" scroller,
                           toolbox filter, copy email, local time
src/assets/images/         optimised WebP screenshots (hashed at build)
public/                    resume PDF, favicons, OG image, manifest, robots, sitemap
scripts/                   optimize_images.py · render-brand-assets.mjs
tests/smoke.mjs            production smoke test
docs/DESIGN-SYSTEM.md      tokens, grid, components, motion, imagery rules
```

## Common updates

- **Resume**: replace `public/resume/Vaishali-Nile-Resume.pdf` (keep the filename).
- **Screenshots**: put the source PNGs in a folder, add them to `MAP` in
  `scripts/optimize_images.py`, run `python3 scripts/optimize_images.py <folder>`, then update the
  `<img>` in `index.html`.
- **Projects**: each card in `#work` opens a `<dialog class="case">` through
  `data-open="dlg-…"`; add or edit the matching dialog at the end of `index.html`.
- **Toolbox**: add an `<li data-cat="fe|mo|be|db|qa|tl">` to `[data-stack-list]`.
- **Hero artwork**: the code-to-app scene is plain HTML in `.studio` (index.html) with its steps in
  `STEPS` in `src/js/studio.js`.
- **Overall scale**: `body { zoom }` in `src/styles/base.css` (80% desktop, 90% tablet, 100% phone).
- **OG image / favicons**: after `npm run build`, run `node scripts/render-brand-assets.mjs`.

## Deploy

The live site is **https://vaishali-nile.github.io/portfolio/**, served by GitHub Pages from the
`master` branch of the `portfolio` repository. That repo holds the built output at its root, and
the previous portfolio unchanged in `v1/` (https://vaishali-nile.github.io/portfolio/v1/).

To publish changes:

```bash
git clone https://github.com/VAISHALI-NILE/portfolio ../portfolio   # once
scripts/deploy-to-portfolio.sh ../portfolio   # lint, build, test, then sync dist/ (v1/ is kept)
cd ../portfolio && git add -A && git commit -m "Update site" && git push
```

The script also copies the resume to `resume/VAISHALI-NILE.pdf`, the path the old site used, so
links already shared keep working. A backup of the old `master` is on branch
`backup/old-portfolio-2026-12`.

`.github/workflows/deploy.yml` can instead deploy this repo with GitHub Actions (it would be
served at `/New-portfolio/`); it is not used for the live site.
