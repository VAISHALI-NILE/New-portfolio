/**
 * Hero artwork — "Code in, app out".
 * A code editor retypes one prop of a React Native component and the phone
 * beside it re-renders, with a "Fast Refresh" toast. Purely illustrative.
 *
 * Cycles on its own every few seconds while the hero is visible; the button
 * jumps to the next change. With reduced motion nothing types or animates:
 * the button swaps the value instantly.
 */

const STEPS = [
  { accent: "rose", value: "0.72" },
  { accent: "lilac", value: "0.48" },
  { accent: "sun", value: "0.90" },
  { accent: "mint", value: "0.64" },
  { accent: "pink", value: "0.81" },
];
const INTERVAL = 3400;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function initStudio(root, nextButton, { reducedMotion }) {
  if (!root) return;
  const stage = root.querySelector(".studio__stage");
  const accentEl = root.querySelector("[data-studio-accent]");
  const valueEl = root.querySelector("[data-studio-value]");
  const bar = root.querySelector("[data-studio-bar]");
  const toast = root.querySelector("[data-studio-toast]");
  if (!stage || !accentEl || !valueEl || !bar) return;

  let index = 0;
  let busy = false;
  let timer = 0;
  let visible = true;

  const render = ({ accent, value }) => {
    stage.style.setProperty("--accent", `var(--c-${accent})`);
    bar.style.width = `${Math.round(parseFloat(value) * 100)}%`;
  };

  const showToast = () => {
    if (!toast || reducedMotion) return;
    toast.classList.add("is-on");
    setTimeout(() => toast.classList.remove("is-on"), 1300);
  };

  async function retype(el, text) {
    root.classList.add("is-typing");
    while (el.textContent.length) {
      el.textContent = el.textContent.slice(0, -1);
      await sleep(55);
    }
    for (const ch of text) {
      el.textContent += ch;
      await sleep(85);
    }
    root.classList.remove("is-typing");
  }

  async function next() {
    if (busy) return;
    busy = true;
    index = (index + 1) % STEPS.length;
    const step = STEPS[index];
    if (reducedMotion) {
      accentEl.textContent = step.accent;
      valueEl.textContent = step.value;
    } else {
      await retype(accentEl, step.accent);
      await retype(valueEl, step.value);
      await sleep(150);
    }
    render(step);
    showToast();
    busy = false;
  }

  const schedule = () => {
    clearTimeout(timer);
    if (reducedMotion || !visible || document.hidden) return;
    timer = setTimeout(async () => {
      await next();
      schedule();
    }, INTERVAL);
  };

  render(STEPS[0]);

  nextButton?.addEventListener("click", async () => {
    clearTimeout(timer);
    await next();
    schedule();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    io.observe(root);
  }
  document.addEventListener("visibilitychange", schedule);
  schedule();
}
