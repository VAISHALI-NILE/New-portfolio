import { defineConfig } from "vite";

// Relative base: the built site works from any sub-path, including
// https://vaishali-nile.github.io/portfolio/ (GitHub Pages project site).
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
    cssMinify: true,
    target: "es2020",
  },
});
