/** Fade-and-rise reveal for [data-reveal]; siblings in the same parent are staggered. */
export function initReveal({ reducedMotion }) {
  const items = [...document.querySelectorAll("[data-reveal]")];
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const counters = new Map();
  for (const el of items) {
    const i = counters.get(el.parentElement) ?? 0;
    counters.set(el.parentElement, i + 1);
    el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 70}ms`);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  items.forEach((el) => observer.observe(el));
}

/** "More work" — a screenshot follows the cursor while hovering a row (desktop only). */
export function initIndexPreview({ reducedMotion }) {
  const list = document.querySelector("[data-index-list]");
  const preview = document.querySelector("[data-cursor-preview]");
  if (!list || !preview) return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 901px)");

  let x = 0;
  let y = 0;
  let cx = 0;
  let cy = 0;
  let raf = 0;
  let active = false;

  const loop = () => {
    const ease = reducedMotion ? 1 : 0.18;
    cx += (x - cx) * ease;
    cy += (y - cy) * ease;
    preview.style.setProperty("--x", `${cx.toFixed(1)}px`);
    preview.style.setProperty("--y", `${cy.toFixed(1)}px`);
    if (active) raf = requestAnimationFrame(loop);
  };

  const position = (e) => {
    const w = preview.offsetWidth;
    const h = preview.offsetHeight;
    x = Math.min(e.clientX + 28, window.innerWidth - w - 16);
    y = Math.max(16, Math.min(e.clientY - h / 2, window.innerHeight - h - 16));
  };

  list.querySelectorAll(".index__row").forEach((row) => {
    const img = row.querySelector(".index__thumb");
    row.addEventListener("pointerenter", (e) => {
      if (!fine.matches || !img) return;
      preview.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      position(e);
      if (!active) {
        cx = x;
        cy = y;
        active = true;
        raf = requestAnimationFrame(loop);
      }
      preview.classList.add("is-on");
    });
    row.addEventListener("pointermove", position);
  });

  list.addEventListener("pointerleave", () => {
    preview.classList.remove("is-on");
    active = false;
    cancelAnimationFrame(raf);
  });
}

/** Copy-to-clipboard for the email address, with a polite live-region update. */
export function initCopy() {
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const label = btn.querySelector("[data-copy-label]");
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (label) label.textContent = "Copied";
        if (status) status.textContent = "Email address copied to clipboard";
      } catch {
        if (label) label.textContent = "Press Ctrl/⌘ + C";
        window.getSelection()?.selectAllChildren(btn.previousElementSibling);
      }
      setTimeout(() => {
        if (label) label.textContent = "Copy";
      }, 2200);
    });
  });
}

/** Shows the current time in Pune next to the location. */
export function initLocalTime(el) {
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
  const tick = () => {
    el.textContent = `· ${fmt.format(new Date())} IST`;
  };
  tick();
  setInterval(tick, 30_000);
}
