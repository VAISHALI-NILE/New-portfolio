/**
 * Production smoke test.
 * Serves dist/ under /portfolio/ (the real GitHub Pages path) and checks, in Chromium:
 *   - no console errors or uncaught exceptions
 *   - every <img> decodes, every in-page anchor has a target
 *   - every local link/asset (resume, favicon, manifest…) returns 200
 *   - the mobile menu opens/closes and is keyboard-dismissable
 *   - no horizontal overflow at mobile / tablet / desktop widths
 * Usage: npm run build && npm test        (add --shots <dir> to save screenshots)
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.log("playwright not installed — skipping smoke test (npm i -D playwright to enable)");
  process.exit(0);
}

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const BASE = "/portfolio/";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".pdf": "application/pdf", ".json": "application/json", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".xml": "application/xml" };

const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!url.startsWith(BASE)) return res.writeHead(404).end("outside base");
  let file = path.join(DIST, url.slice(BASE.length));
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
});
await new Promise((r) => server.listen(0, r));
const origin = `http://localhost:${server.address().port}`;
const site = origin + BASE;

const failures = [];
const fail = (msg) => failures.push(msg);

const browser = await chromium.launch();
try {
  for (const vp of [
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 820, height: 1180 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: shotsDir ? 2 : 1 });
    page.on("console", (m) => m.type() === "error" && fail(`[${vp.name}] console error: ${m.text()}`));
    page.on("pageerror", (e) => fail(`[${vp.name}] page error: ${e.message}`));
    page.on("response", (r) => r.url().startsWith(origin) && r.status() >= 400 && fail(`[${vp.name}] ${r.status()} ${r.url()}`));

    await page.goto(site, { waitUntil: "networkidle" });
    if (shotsDir) await page.screenshot({ path: `${shotsDir}/${vp.name}-hero.png` });

    // force lazy images to load, then check every image decoded
    await page.evaluate(async () => {
      document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    });
    if (shotsDir) await page.waitForTimeout(1200); // let reveal transitions settle
    const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => !i.naturalWidth).map((i) => i.src));
    broken.forEach((src) => fail(`[${vp.name}] broken image ${src}`));

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) fail(`[${vp.name}] horizontal overflow of ${overflow}px`);

    if (vp.name === "mobile") {
      const toggle = page.locator("[data-menu-toggle]");
      await toggle.click();
      if (!(await page.locator("#mobile-menu").isVisible())) fail("mobile menu did not open");
      await page.keyboard.press("Escape");
      if (await page.locator("#mobile-menu").isVisible()) fail("mobile menu did not close on Escape");
      if ((await toggle.getAttribute("aria-expanded")) !== "false") fail("aria-expanded not reset");
    }

    if (vp.name === "desktop") {
      // case-study dialogs open, trap focus, close on Escape and return focus
      const openers = await page.$$eval("[data-open]", (bs) => bs.map((b) => b.dataset.open));
      for (const id of openers) {
        await page.click(`[data-open="${id}"]`);
        if (!(await page.locator(`#${id}`).isVisible())) fail(`dialog ${id} did not open`);
        await page.keyboard.press("Escape");
        if (await page.locator(`#${id}`).isVisible()) fail(`dialog ${id} did not close on Escape`);
        const back = await page.evaluate((i) => document.activeElement?.dataset.open === i, id);
        if (!back) fail(`focus not returned after closing ${id}`);
      }

      // toolbox filter
      await page.click('[data-filter="mo"]');
      const visible = await page.$$eval("[data-stack-list] li", (lis) => lis.filter((l) => !l.hidden).map((l) => l.dataset.cat));
      if (!visible.length || visible.some((c) => c !== "mo")) fail("stack filter did not filter to Mobile");
      await page.click('[data-filter="all"]');

      // anchors resolve
      const missing = await page.$$eval('a[href^="#"]', (as) =>
        as.map((a) => a.getAttribute("href")).filter((h) => h.length > 1 && !document.querySelector(h)),
      );
      missing.forEach((h) => fail(`anchor without target: ${h}`));

      // local links & assets return 200
      const locals = await page.evaluate(() =>
        [...document.querySelectorAll("a[href], link[href]")]
          .map((n) => n.href)
          .filter((h) => h.startsWith(location.origin) && !h.includes("#")),
      );
      for (const url of new Set(locals)) {
        const r = await page.request.get(url);
        if (r.status() !== 200) fail(`local link ${url} → ${r.status()}`);
        if (url.endsWith(".pdf") && !(r.headers()["content-type"] || "").includes("pdf")) fail(`resume not served as PDF`);
      }

      // external links open safely
      const unsafe = await page.$$eval('a[target="_blank"]', (as) => as.filter((a) => !/noopener/.test(a.rel)).map((a) => a.href));
      unsafe.forEach((h) => fail(`target=_blank without rel=noopener: ${h}`));

      if (shotsDir) {
        await page.screenshot({ path: `${shotsDir}/desktop-full.png`, fullPage: true });
      }
    }
    if (shotsDir && vp.name !== "desktop") await page.screenshot({ path: `${shotsDir}/${vp.name}-full.png`, fullPage: true });
    await page.close();
  }

  // reduced motion: everything visible without JS animation
  const rm = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
  await rm.goto(site, { waitUntil: "networkidle" });
  const hidden = await rm.$$eval("[data-reveal]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
  if (hidden) fail(`reduced motion: ${hidden} elements not fully visible`);
  await rm.close();
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`✗ ${failures.length} problem(s):\n` + failures.map((f) => "  - " + f).join("\n"));
  process.exit(1);
}
console.log(`✓ smoke test passed at ${BASE} (mobile, tablet, desktop, reduced-motion)`);
