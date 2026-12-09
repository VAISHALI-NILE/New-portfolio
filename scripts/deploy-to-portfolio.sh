#!/usr/bin/env bash
# Publish this site to https://vaishali-nile.github.io/portfolio/
#
# The `portfolio` repository is served by GitHub Pages straight from its
# `master` branch. Its root holds the built new site; the previous portfolio
# lives untouched in v1/ (https://vaishali-nile.github.io/portfolio/v1/).
#
# Usage: scripts/deploy-to-portfolio.sh /path/to/portfolio-checkout
# Then review, commit and push in that checkout.
set -euo pipefail

TARGET="${1:?usage: $0 /path/to/portfolio-checkout}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

[ -d "$TARGET/.git" ] || { echo "not a git checkout: $TARGET" >&2; exit 1; }
[ -d "$TARGET/v1" ] || { echo "expected the old site in $TARGET/v1 — refusing to continue" >&2; exit 1; }

cd "$ROOT"
npm run check

# remove the previous build at the root, keeping v1/, README.md and git data
find "$TARGET" -mindepth 1 -maxdepth 1 \
  ! -name .git ! -name v1 ! -name README.md \
  -exec rm -rf {} +

cp -R dist/. "$TARGET/"

# keep the resume URL the old site used, so links already shared still work
cp public/resume/Vaishali-Nile-Resume.pdf "$TARGET/resume/VAISHALI-NILE.pdf"

echo "Synced dist/ into $TARGET. Review with: git -C \"$TARGET\" status"
