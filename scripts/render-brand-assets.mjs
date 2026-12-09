/**
 * Renders favicons and the Open Graph image with the site's real fonts and
 * hero scene. Run after `npm run build`:   node scripts/render-brand-assets.mjs
 * Outputs to public/ (commit the results).
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".webp": "image/webp", ".png": "image/png" };
const server = http.createServer(async (req, res) => {
  let file = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, r));
const origin = `http://localhost:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto(origin + "/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
// the hero's "code in, app out" scene, captured as it renders on the site
await page.addStyleTag({ content: ".hero::before{display:none}" });
const box = await (await page.$("[data-studio]")).boundingBox();
const pad = 24; // room for the rotated phone and its offset shadow
const artPng = await page.screenshot({
  omitBackground: true,
  clip: { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad + 12 },
});
const art = `<img src="data:image/png;base64,${artPng.toString("base64")}" alt="" style="display:block;width:100%">`;
const css = await page.$eval('link[rel="stylesheet"]', (l) => l.href);

const INK = "#17153b", BLUSH = "#ffd9ea", ROSE = "#ff5c93";
const shell = (body, w, h, bg = BLUSH) => `<!doctype html><html><head><link rel="stylesheet" href="${css}">
<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${bg}}body{zoom:1!important}body::before{display:none}</style>
</head><body>${body}</body></html>`;

async function render(html, w, h, file, scale = 1) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: "reduce" });
  // load from the local origin so the self-hosted fonts aren't blocked as cross-origin
  await p.goto(origin + "/index.html");
  await p.setContent(html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, file), omitBackground: file === "favicon-32.png" });
  await p.close();
  console.log("wrote", file);
}

const mark = (size, border) =>
  `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;box-sizing:border-box;border:${border}px solid ${INK};border-radius:50%;background:${ROSE};color:${INK};font-family:var(--font-display);font-weight:800;font-size:${size * 0.4}px;letter-spacing:-.04em;line-height:1">vn</span>`;

// ---- Open Graph 1200×630 ----
await render(
  shell(
    `<div style="display:grid;grid-template-columns:1.35fr 1fr;align-items:center;gap:48px;height:630px;padding:0 64px 0 72px;box-sizing:border-box;font-family:var(--font-sans);color:${INK}">
      <div style="display:flex;flex-direction:column;gap:34px">
        <div style="display:flex;align-items:center;gap:14px;font-weight:800;font-size:22px">${mark(52, 3)} Vaishali Nile</div>
        <div style="font-family:var(--font-display);font-weight:700;font-size:54px;line-height:1.04;letter-spacing:-.03em">I build digital products that make complex things feel <mark style="display:inline-block;padding:0 .18em;border-radius:.2em;background:${ROSE};color:${INK};transform:rotate(-2deg)">simple.</mark></div>
        <div style="font-size:20px;font-weight:600;line-height:1.5;color:#4a4770">Frontend &amp; React Native Developer<br>Meta For Data · Pune, India</div>
      </div>
      <div style="width:470px">${art}</div>
    </div>`,
    1200,
    630,
  ),
  1200,
  630,
  "og-image.png",
);
// Open Graph ships as JPEG (smaller than PNG for social previews)
{
  const { execFileSync } = await import("node:child_process");
  execFileSync("python3", ["-c", "from PIL import Image;import os;Image.open('public/og-image.png').convert('RGB').save('public/og-image.jpg','JPEG',quality=88,optimize=True,progressive=True);os.remove('public/og-image.png')"], { cwd: ROOT });
  console.log("wrote og-image.jpg");
}

// ---- Icons: sun "vn" mark (on pink for the home-screen sizes) ----
const icon = (size, onCobalt) =>
  shell(
    `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${mark(onCobalt ? size * 0.7 : size, onCobalt ? Math.max(3, size * 0.03) : 2)}</div>`,
    size,
    size,
    onCobalt ? BLUSH : "transparent",
  );
await render(icon(32, false), 32, 32, "favicon-32.png", 1);
await render(icon(180, true), 180, 180, "apple-touch-icon.png", 1);
await render(icon(192, true), 192, 192, "icon-192.png", 1);
await render(icon(512, true), 512, 512, "icon-512.png", 1);

await browser.close();
server.close();
