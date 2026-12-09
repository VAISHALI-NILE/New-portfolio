/** Sticky header: hairline once scrolled, hides on scroll-down, returns on scroll-up. */
export function initHeader(header) {
  if (!header) return;
  let last = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 8);
    const menuOpen = document.body.classList.contains("menu-open");
    const hide = !menuOpen && y > 480 && y > last + 4;
    const show = y < last - 4 || y < 480;
    if (hide) header.classList.add("is-hidden");
    else if (show) header.classList.remove("is-hidden");
    last = y;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );

  // never keep the header hidden while something inside it has focus
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
  update();
}

/** Accessible mobile menu: aria-expanded, Escape to close, focus return, scroll lock. */
export function initMobileMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-mobile-menu]");
  if (!toggle || !menu) return;
  const label = toggle.querySelector(".menu-toggle__label");

  const setOpen = (open, { restoreFocus = true } = {}) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    // keep keyboard and screen-reader focus inside the open menu
    for (const region of document.querySelectorAll("main, .site-footer")) region.inert = open;
    if (label) label.textContent = open ? "Close" : "Menu";
    if (open) menu.querySelector("a")?.focus();
    else if (restoreFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false, { restoreFocus: false });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) setOpen(false);
  });

  // close if the viewport grows past the mobile breakpoint
  window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => {
    if (e.matches && !menu.hidden) setOpen(false, { restoreFocus: false });
  });
}

/** Marks the nav link for the section currently in view. */
export function initActiveNav() {
  const links = [...document.querySelectorAll("[data-nav-link]")];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute("aria-current"));
        byId.get(entry.target.id)?.setAttribute("aria-current", "true");
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );

  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}
