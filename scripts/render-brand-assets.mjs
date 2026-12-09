/**
 * Renders favicons and the Open Graph image with the site's real fonts and
 * hero artwork. Run after `npm run build`:   node scripts/render-brand-assets.mjs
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
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(origin + "/", { waitUntil: "networkidle" });
const art = await page.$eval("[data-hero-art] svg", (s) => s.outerHTML);
const css = await page.$eval('link[rel="stylesheet"]', (l) => l.href);

const shell = (body, w, h) => `<!doctype html><html><head><link rel="stylesheet" href="${css}">
<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:#f5f1e9}body::before{display:none}</style>
</head><body>${body}</body></html>`;

async function render(html, w, h, file, scale = 1) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  // load from the local origin so the self-hosted fonts aren't blocked as cross-origin
  await p.goto(origin + "/index.html");
  await p.setContent(html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, file) });
  await p.close();
  console.log("wrote", file);
}

// ---- Open Graph 1200×630 ----
await render(
  shell(
    `<div style="display:grid;grid-template-columns:1.25fr 1fr;height:630px;font-family:var(--font-sans);color:#191b1d">
      <div style="padding:64px 56px 56px 72px;display:flex;flex-direction:column;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:14px;font-weight:700;font-size:20px">
          <span style="display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border:1.5px solid #191b1d;border-radius:50%;font-family:var(--font-serif);font-weight:400;font-size:24px;letter-spacing:-.04em">V<em style="color:#c85b43">n</em></span>
          Vaishali Nile
        </div>
        <div style="font-family:var(--font-serif);font-size:70px;line-height:.98;letter-spacing:-.02em">I build digital products that make complex things feel <em style="color:#c85b43">simple.</em></div>
        <div style="font-size:18px;font-weight:600;color:#4c4f53">Frontend &amp; Mobile Engineer · React.js · Next.js · React Native<br>Meta For Data Technologies · Pune, India</div>
      </div>
      <div style="position:relative;overflow:hidden;background:radial-gradient(120% 80% at 70% 20%,#fbf8f2 0%,#efe9de 55%,#e4ddcf 100%)">
        <div style="position:absolute;inset:0">${art.replace("<svg", '<svg style="width:100%;height:100%"')}</div>
      </div>
    </div>`,
    1200,
    630,
  ),
  1200,
  630,
  "og-image.png",
);
// Open Graph ships as JPEG (gradients compress ~4x better than PNG)
{
  const { execFileSync } = await import("node:child_process");
  execFileSync("python3", ["-c", "from PIL import Image;import os;Image.open('public/og-image.png').convert('RGB').save('public/og-image.jpg','JPEG',quality=86,optimize=True,progressive=True);os.remove('public/og-image.png')"], { cwd: ROOT });
  console.log("wrote og-image.jpg");
}

// ---- Icons ----
const icon = (size, pad) =>
  shell(
    `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:#191b1d;border-radius:${pad ? 0 : size * 0.22}px">
      <span style="font-family:var(--font-serif);font-size:${size * 0.56}px;line-height:1;letter-spacing:-.05em;color:#f5f1e9;transform:translateY(${size * 0.02}px)">V<em style="color:#e07a60">n</em></span>
    </div>`,
    size,
    size,
  );
await render(icon(32, false).replace("background:#f5f1e9", "background:transparent"), 32, 32, "favicon-32.png", 1);
await render(icon(180, true), 180, 180, "apple-touch-icon.png", 1);
await render(icon(192, true), 192, 192, "icon-192.png", 1);
await render(icon(512, true), 512, 512, "icon-512.png", 1);

await browser.close();
server.close();
