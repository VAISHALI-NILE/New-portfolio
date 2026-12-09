# Vaishali Nile — Portfolio (v2)

Frontend & mobile engineer portfolio. Target URL: **https://vaishali-nile.github.io/portfolio/**

A single, fully static page: semantic HTML, hand-written CSS on a token-based design system, and
about 4.6 KB of gzipped JavaScript. [Vite](https://vite.dev) is used only as the build tool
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
src/js/hero-art.js         generative "Plate 01" hero artwork (SVG) + media slot
src/js/navigation.js       header, accessible mobile menu, active-section nav
src/js/interactions.js     reveal, "More work" cursor preview, copy email, local time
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
- **Hero artwork**: to use a rendered image or loop instead of the generative plate, add files to
  `public/hero/` and set `data-hero-media="hero/art.webp"` (and optionally
  `data-hero-video="hero/loop.mp4"`) on `.hero__art`. Video is skipped for reduced-motion users.
- **OG image / favicons**: after `npm run build`, run `node scripts/render-brand-assets.mjs`.

## Deploy

`.github/workflows/deploy.yml` lints, builds, smoke-tests and publishes `dist/` to GitHub Pages
on every push to `main`. One-time setup: **Settings → Pages → Source: GitHub Actions**.

A repository named `New-portfolio` is served at `/New-portfolio/`. To keep the existing
`/portfolio/` URL, either deploy this code from the `portfolio` repository (copy it in, or rename
the repositories), or publish `dist/` there.
