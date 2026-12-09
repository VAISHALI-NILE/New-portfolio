/**
 * Plate 01 — "Modular systems"
 * An original isometric composition drawn as inline SVG: translucent glass
 * panels, machined-aluminium forms and a single terracotta block, joined by
 * fine lines. Deterministic (no randomness), ~3 KB, crisp at any size.
 *
 * If the container has data-hero-media (image) or data-hero-video (video),
 * that asset is used instead — the slot for a rendered artwork.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

/* ---------- scene description (grid units, z = up) ---------- */
// kind: alu | terra | glass        layer: 0 back · 1 mid · 2 front (parallax depth)
const SCENE = [
  { kind: "alu", at: [1.2, 1.0, 0], size: [1.1, 1.1, 7.2], layer: 0 },         // tall column
  { kind: "alu", at: [1.2, 1.38, 6.0], size: [6.3, 0.34, 0.34], layer: 0 },    // beam
  { kind: "alu", at: [5.6, 0.7, 0], size: [2.5, 2.5, 1.6], layer: 0 },         // low block
  { kind: "alu", at: [7.15, 1.4, 1.6], size: [0.2, 0.2, 4.4], layer: 0 },      // strut
  { kind: "terra", at: [8.9, 0.6, 0], size: [0.16, 0.16, 3.4], layer: 0 },     // terracotta rod
  { kind: "glass", at: [0.5, 4.1, 0], size: [5.2, 0.07, 4.8], layer: 1 },      // glass wall A
  { kind: "alu", at: [0.9, 6.3, 0], size: [2.3, 1.7, 0.55], layer: 1 },        // slab
  { kind: "alu", at: [1.2, 6.55, 0.55], size: [1.5, 1.1, 0.55], layer: 1 },    // slab, stacked
  { kind: "glass", at: [7.7, 3.0, 0], size: [0.07, 5.0, 3.8], layer: 1 },      // glass wall B
  { kind: "terra", at: [4.3, 6.0, 0], size: [1.35, 1.35, 1.35], layer: 2 },    // terracotta block
  { kind: "glass", at: [5.0, 8.7, 0], size: [4.2, 0.07, 2.2], layer: 2 },      // glass wall C
];

// connection nodes (x, y, z) and the edges between them
const NODES = [
  [1.75, 1.55, 7.2],   // 0 column top
  [7.25, 1.5, 6.34],   // 1 beam end
  [4.97, 6.67, 1.35],  // 2 terracotta top
  [1.95, 7.1, 1.1],    // 3 slab top
  [8.98, 0.68, 3.4],   // 4 rod tip
  [6.85, 1.95, 1.6],   // 5 low block top
];
const EDGES = [
  [0, 3, "dash"],
  [1, 2, "solid"],
  [3, 2, "solid"],
  [1, 4, "dash"],
  [5, 2, "dash"],
];

/* ---------- helpers ---------- */

const el = (name, attrs = {}) => {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

const iso = ([x, y, z]) => [(x - y) * COS, (x + y) * SIN - z];

function boxFaces([x, y, z], [w, d, h]) {
  const P = (a, b, c) => iso([a, b, c]);
  return {
    top: [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)],
    right: [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)],
    left: [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)],
  };
}

// light from back-left: shadows fall towards +x / +y on the floor
function shadowPoints([x, y, z], [w, d, h]) {
  const pts = [];
  const lx = 0.55, ly = 0.22;
  for (const [a, b] of [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]) {
    pts.push(iso([a, b, 0]));
    pts.push(iso([a + (z + h) * lx, b + (z + h) * ly, 0]));
  }
  return hull(pts);
}

function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const pt of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0) lower.pop();
    lower.push(pt);
  }
  const upper = [];
  for (const pt of p.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0) upper.pop();
    upper.push(pt);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

const pts = (list, t) => list.map(([u, v]) => `${(u * t.k + t.ox).toFixed(1)},${(v * t.k + t.oy).toFixed(1)}`).join(" ");

/* ---------- drawing ---------- */

function defs() {
  const d = el("defs");
  const lin = (id, stops, x2 = "0", y2 = "1") => {
    const g = el("linearGradient", { id, x1: "0", y1: "0", x2, y2 });
    stops.forEach(([o, c, a = 1]) => g.append(el("stop", { offset: o, "stop-color": c, "stop-opacity": a })));
    d.append(g);
  };
  lin("alu-top", [["0", "#fbfaf7"], ["1", "#e3e0d9"]], "1", "1");
  lin("alu-left", [["0", "#d9d6cf"], ["0.55", "#c4c1ba"], ["1", "#b3b0a9"]]);
  lin("alu-right", [["0", "#a8a59f"], ["0.5", "#8f8c86"], ["1", "#7d7a75"]]);
  lin("terra-top", [["0", "#e2876f"], ["1", "#d06a51"]], "1", "1");
  lin("terra-left", [["0", "#c85b43"], ["1", "#b14d37"]]);
  lin("terra-right", [["0", "#9e432f"], ["1", "#873826"]]);
  lin("glass", [["0", "#ffffff", 0.62], ["0.45", "#f4efe6", 0.22], ["1", "#e8e1d3", 0.1]], "0.4", "1");
  lin("glass-edge", [["0", "#ffffff", 0.95], ["1", "#ffffff", 0.35]]);
  lin("floor", [["0", "#efe9de"], ["1", "#e2dacb"]]);

  const blur = el("filter", { id: "soft", x: "-20%", y: "-20%", width: "140%", height: "140%" });
  blur.append(el("feGaussianBlur", { stdDeviation: "9" }));
  d.append(blur);
  return d;
}

function drawShape(group, item, t) {
  const f = boxFaces(item.at, item.size);
  if (item.kind === "glass") {
    const g = el("g", { class: "glass" });
    for (const face of ["left", "right", "top"]) {
      g.append(el("polygon", { points: pts(f[face], t), fill: "url(#glass)", stroke: "url(#glass-edge)", "stroke-width": "1" }));
    }
    // a fine dark edge so the glass reads against the ivory
    const big = item.size[0] > item.size[1] ? f.left : f.right;
    g.append(el("polygon", { points: pts(big, t), fill: "none", stroke: "#191b1d", "stroke-opacity": "0.22", "stroke-width": "0.75" }));
    // refraction highlight
    const [a, , , dpt] = big;
    const h = [[a[0] + (big[1][0] - a[0]) * 0.18, a[1] + (big[1][1] - a[1]) * 0.18], [dpt[0] + (big[2][0] - dpt[0]) * 0.32, dpt[1] + (big[2][1] - dpt[1]) * 0.32]];
    g.append(el("polyline", { points: pts(h, t), stroke: "#ffffff", "stroke-opacity": "0.8", "stroke-width": "1.2", fill: "none" }));
    group.append(g);
    return;
  }
  const p = item.kind === "terra" ? "terra" : "alu";
  const stroke = { stroke: "#191b1d", "stroke-opacity": p === "alu" ? "0.18" : "0.25", "stroke-width": "0.6", "stroke-linejoin": "round" };
  group.append(el("polygon", { points: pts(f.left, t), fill: `url(#${p}-left)`, ...stroke }));
  group.append(el("polygon", { points: pts(f.right, t), fill: `url(#${p}-right)`, ...stroke }));
  group.append(el("polygon", { points: pts(f.top, t), fill: `url(#${p}-top)`, ...stroke }));
}

export function buildArtwork() {
  const svg = el("svg", { viewBox: "0 0 1000 1000", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true", focusable: "false" });
  svg.append(defs());

  // fit: centre the bounding box of all objects in the canvas
  const all = SCENE.flatMap((s) => Object.values(boxFaces(s.at, s.size)).flat());
  const us = all.map((p) => p[0]);
  const vs = all.map((p) => p[1]);
  const k = 640 / Math.max(Math.max(...us) - Math.min(...us), Math.max(...vs) - Math.min(...vs));
  const t = {
    k,
    ox: 500 - ((Math.max(...us) + Math.min(...us)) / 2) * k,
    oy: 560 - ((Math.max(...vs) + Math.min(...vs)) / 2) * k,
  };

  const layers = [0, 1, 2, 3].map((i) => {
    const g = el("g", { class: "layer", "data-depth": String([0.25, 0.5, 0.8, 1.1][i]) });
    svg.append(g);
    return g;
  });

  // floor plinth + horizon
  const floor = boxFaces([-3, -3, -0.4], [16, 16, 0.4]);
  layers[0].append(el("polygon", { points: pts(floor.top, t), fill: "url(#floor)" }));
  layers[0].append(el("polyline", { points: pts([floor.top[3], floor.top[2], floor.top[1]], t), fill: "none", stroke: "#191b1d", "stroke-opacity": "0.12" }));

  // soft shadows
  const shadows = el("g", { filter: "url(#soft)" });
  for (const s of SCENE) {
    if (s.at[2] > 0.6) continue; // floating parts cast no floor shadow here
    const alpha = s.kind === "glass" ? 0.06 : s.kind === "terra" ? 0.16 : 0.14;
    const fill = s.kind === "terra" ? "#8a3a28" : "#191b1d";
    shadows.append(el("polygon", { points: pts(shadowPoints(s.at, s.size), t), fill, "fill-opacity": alpha }));
  }
  layers[0].append(shadows);

  // shapes, painter-sorted by depth (x + y of centre)
  const sorted = [...SCENE].sort((a, b) => a.at[0] + a.size[0] / 2 + a.at[1] + a.size[1] / 2 - (b.at[0] + b.size[0] / 2 + b.at[1] + b.size[1] / 2));
  for (const s of sorted) drawShape(layers[s.layer], s, t);

  // connections
  const net = layers[3];
  for (const [a, b, style] of EDGES) {
    const line = el("polyline", {
      points: pts([iso(NODES[a]), iso(NODES[b])], t),
      fill: "none",
      stroke: "#191b1d",
      "stroke-opacity": style === "dash" ? "0.5" : "0.7",
      "stroke-width": "0.9",
      class: style === "dash" ? "flow" : "",
    });
    if (style === "dash") line.setAttribute("stroke-dasharray", "3 5");
    net.append(line);
  }
  NODES.forEach((n, i) => {
    const [u, v] = iso(n);
    const accent = i === 2;
    net.append(el("circle", { cx: (u * t.k + t.ox).toFixed(1), cy: (v * t.k + t.oy).toFixed(1), r: accent ? 4.5 : 3.2, fill: accent ? "#c85b43" : "#f5f1e9", stroke: "#191b1d", "stroke-width": "1" }));
  });

  return svg;
}

export function initHeroArt(root, { reducedMotion }) {
  if (!root) return;

  const video = root.dataset.heroVideo;
  const image = root.dataset.heroMedia;
  if (video && !reducedMotion) {
    const v = Object.assign(document.createElement("video"), { src: video, muted: true, loop: true, autoplay: true, playsInline: true });
    if (image) v.poster = image;
    v.setAttribute("aria-hidden", "true");
    root.append(v);
    return;
  }
  if (image) {
    root.append(Object.assign(document.createElement("img"), { src: image, alt: "", decoding: "async" }));
    return;
  }

  const svg = buildArtwork();
  root.append(svg);
  if (reducedMotion) return;

  root.classList.add("is-animated");

  // restrained pointer parallax (fine pointers only)
  if (!window.matchMedia("(pointer: fine)").matches) return;
  const layers = [...svg.querySelectorAll(".layer")];
  let frame = 0;
  const onMove = (e) => {
    const r = root.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      for (const l of layers) {
        const d = Number(l.dataset.depth);
        l.style.transform = `translate(${(x * 26 * d).toFixed(2)}px, ${(y * 18 * d).toFixed(2)}px)`;
      }
    });
  };
  window.addEventListener("pointermove", onMove, { passive: true });
}
