/**
 * Hero artwork — "Building blocks".
 * A 4×4 grid of simple geometric tiles: small components that make one product.
 * Hover spins a tile, "Remix" reshuffles all of them, and while the hero is on
 * screen one tile quietly changes every few seconds (off for reduced motion).
 *
 * If the container has data-hero-media, that image is shown instead.
 */

const COLORS = {
  ink: "var(--c-ink)",
  paper: "var(--c-paper)",
  white: "var(--c-white)",
  cobalt: "var(--c-cobalt)",
  coral: "var(--c-coral)",
  sun: "var(--c-sun)",
  mint: "var(--c-mint)",
  lilac: "var(--c-lilac)",
  pink: "var(--c-pink)",
};
const SHAPES = ["circle", "quarter", "half", "pill", "square", "diamond", "leaf", "ring"];

// The designed starting composition: [shape, foreground, background]
const START = [
  ["quarter", "coral", "sun"], ["circle", "ink", "paper"], ["half", "sun", "cobalt"], ["leaf", "mint", "ink"],
  ["pill", "cobalt", "lilac"], ["ring", "coral", "white"], ["diamond", "ink", "mint"], ["circle", "sun", "coral"],
  ["square", "sun", "ink"], ["leaf", "lilac", "cobalt"], ["quarter", "ink", "pink"], ["half", "coral", "lilac"],
  ["circle", "mint", "lilac"], ["pill", "white", "coral"], ["ring", "ink", "sun"], ["quarter", "cobalt", "mint"],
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
  // never use the board's own cream as a tile background — it reads as a gap
  const bg = pick(keys.filter((k) => k !== "paper"), prev?.dataset.bg);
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
