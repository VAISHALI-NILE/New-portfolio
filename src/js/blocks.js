/**
 * Hero artwork — "Building blocks".
 * A 4×4 grid of simple geometric tiles: small components that make one product.
 * Hover spins a tile, "Remix" reshuffles all of them, and while the hero is on
 * screen one tile quietly changes every few seconds (off for reduced motion).
 *
 * If the container has data-hero-media, that image is shown instead.
 */

// The hero keeps to one colour family (berry pinks and lilac) anchored by ink.
const COLORS = {
  ink: "var(--c-ink)",
  white: "var(--c-white)",
  blush: "var(--c-blush)",
  pink: "var(--c-pink)",
  rose: "var(--c-rose)",
  lilac: "var(--c-lilac)",
};
const SHAPES = ["circle", "quarter", "half", "pill", "square", "diamond", "leaf", "ring"];

// The designed starting composition: [shape, foreground, background]
const START = [
  ["quarter", "rose", "pink"], ["circle", "ink", "blush"], ["half", "pink", "ink"], ["leaf", "lilac", "rose"],
  ["pill", "ink", "lilac"], ["ring", "rose", "blush"], ["diamond", "white", "ink"], ["circle", "lilac", "pink"],
  ["square", "pink", "rose"], ["leaf", "ink", "blush"], ["quarter", "white", "lilac"], ["half", "rose", "ink"],
  ["circle", "rose", "lilac"], ["pill", "white", "pink"], ["ring", "ink", "pink"], ["quarter", "lilac", "ink"],
];

const pick = (list, not) => {
  let v;
  do v = list[Math.floor(Math.random() * list.length)];
  while (v === not);
  return v;
};

function paint(cell, [shape, fg, bg]) {
  cell.dataset.shape = shape;
  cell.style.setProperty("--fg-c", COLORS[fg]);
  cell.style.setProperty("--bg-c", COLORS[bg]);
  cell.dataset.fg = fg;
  cell.dataset.bg = bg;
}

function randomTile(prev) {
  const keys = Object.keys(COLORS);
  // never use the board's own white as a tile background — it reads as a gap
  const bg = pick(keys.filter((k) => k !== "white"), prev?.dataset.bg);
  return [pick(SHAPES, prev?.dataset.shape), pick(keys, bg), bg];
}

export function initBlocks(root, remixButton, { reducedMotion }) {
  if (!root) return;

  const media = root.dataset.heroMedia;
  if (media) {
    root.replaceChildren(Object.assign(document.createElement("img"), { src: media, alt: "", decoding: "async" }));
    remixButton?.remove();
    return;
  }

  const cells = START.map((tile) => {
    const cell = document.createElement("span");
    cell.className = "block";
    cell.append(document.createElement("i"));
    paint(cell, tile);
    return cell;
  });
  root.replaceChildren(...cells);

  const remixAll = () => {
    cells.forEach((cell, i) => {
      const go = () => paint(cell, randomTile(cell));
      if (reducedMotion) go();
      else setTimeout(go, i * 35);
    });
  };
  remixButton?.addEventListener("click", remixAll);

  if (reducedMotion) return;

  // gentle life: one tile changes every few seconds while visible
  let timer = 0;
  const tick = () => {
    const cell = cells[Math.floor(Math.random() * cells.length)];
    paint(cell, randomTile(cell));
  };
  const start = () => {
    if (!timer) timer = setInterval(tick, 2600);
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
  };
  new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop())).observe(root);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
}
