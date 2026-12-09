import "@fontsource-variable/unbounded/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./styles/main.css";

import { initBlocks } from "./js/blocks.js";
import { initHeader, initMobileMenu, initActiveNav } from "./js/navigation.js";
import {
  initReveal,
  initMarquee,
  initCaseDialogs,
  initScroller,
  initStackFilter,
  initCopy,
  initLocalTime,
} from "./js/interactions.js";

document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

initBlocks(document.querySelector("[data-blocks]"), document.querySelector("[data-remix]"), { reducedMotion });
initHeader(document.querySelector("[data-header]"));
initMobileMenu();
initActiveNav();
initReveal({ reducedMotion });
initMarquee(document.querySelector("[data-marquee]"), { reducedMotion });
initCaseDialogs();
initScroller();
initStackFilter();
initCopy();
initLocalTime(document.querySelector("[data-local-time]"));

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());
