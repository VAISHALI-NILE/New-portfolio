import "@fontsource-variable/manrope/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./styles/main.css";

import { initHeroArt } from "./js/hero-art.js";
import { initHeader, initMobileMenu, initActiveNav } from "./js/navigation.js";
import { initReveal, initIndexPreview, initCopy, initLocalTime } from "./js/interactions.js";

const root = document.documentElement;
root.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

initHeroArt(document.querySelector("[data-hero-art]"), { reducedMotion });
initHeader(document.querySelector("[data-header]"));
initMobileMenu();
initActiveNav();
initReveal({ reducedMotion });
initIndexPreview({ reducedMotion });
initCopy();
initLocalTime(document.querySelector("[data-local-time]"));

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());
