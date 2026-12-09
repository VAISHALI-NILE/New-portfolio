/** Pop-in reveal for [data-reveal]; siblings in the same parent are staggered. */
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
    el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 80}ms`);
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
    { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
  );
  items.forEach((el) => observer.observe(el));
}

/** Infinite tech marquee: duplicate the list once so the loop is seamless. */
export function initMarquee(track, { reducedMotion }) {
  if (!track || reducedMotion) return;
  const list = track.querySelector("ul");
  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  track.append(copy);
  track.classList.add("is-running");
}

/** Case studies open in native <dialog>s: focus trap, Escape and backdrop click close. */
export function initCaseDialogs() {
  let opener = null;

  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = document.getElementById(btn.dataset.open);
      if (!dialog?.showModal) return;
      opener = btn;
      dialog.showModal();
      document.body.classList.add("dialog-open");
      dialog.querySelector(".case__inner")?.scrollTo?.(0, 0);
      dialog.scrollTop = 0;
    });
  });

  document.querySelectorAll("dialog.case").forEach((dialog) => {
    dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
    // click on the backdrop (outside the panel) closes
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      opener?.focus();
    });
  });
}

/** "More work" scroller: Prev/Next buttons and arrow keys. */
export function initScroller() {
  const row = document.querySelector("[data-scroller]");
  if (!row) return;
  const buttons = [...document.querySelectorAll("[data-scroll]")];
  const step = () => (row.querySelector("li")?.offsetWidth ?? 300) + 24;

  const update = () => {
    const max = row.scrollWidth - row.clientWidth - 2;
    buttons.forEach((b) => {
      b.disabled = b.dataset.scroll === "-1" ? row.scrollLeft <= 2 : row.scrollLeft >= max;
    });
  };

  buttons.forEach((b) =>
    b.addEventListener("click", () => row.scrollBy({ left: Number(b.dataset.scroll) * step(), behavior: "smooth" })),
  );
  row.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      row.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * step(), behavior: "smooth" });
    }
  });
  row.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/** Toolbox filter: category buttons show / hide tool chips. */
export function initStackFilter() {
  const tabs = document.querySelector("[data-stack-tabs]");
  const items = [...document.querySelectorAll("[data-stack-list] li")];
  if (!tabs || !items.length) return;

  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const f = btn.dataset.filter;
    items.forEach((li) => {
      const show = f === "all" || li.dataset.cat === f;
      li.hidden = !show;
      li.classList.remove("is-in");
      if (show) {
        void li.offsetWidth; // restart the pop animation
        li.classList.add("is-in");
      }
    });
  });
}

/** Copy-to-clipboard for the email address, with a polite live-region update. */
export function initCopy() {
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const label = btn.querySelector("[data-copy-label]");
    const original = label?.textContent ?? "Copy";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (label) label.textContent = "Copied!";
        if (status) status.textContent = "Email address copied to clipboard";
      } catch {
        if (label) label.textContent = "Select & copy";
        window.getSelection()?.selectAllChildren(document.querySelector(".contact__email"));
      }
      setTimeout(() => {
        if (label) label.textContent = original;
      }, 2200);
    });
  });
}

/** Shows the current time in Pune in the footer. */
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
