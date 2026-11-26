#!/usr/bin/env bash
# Rebuild /cv.pdf from tools/cv/cv.html with headless Chrome.
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
profile="$(mktemp -d)"
trap 'rm -rf "$profile"' EXIT
google-chrome --headless=new --no-sandbox --disable-gpu --user-data-dir="$profile" \
  --no-pdf-header-footer --print-to-pdf="$root/cv.pdf" "file://$root/tools/cv/cv.html"
test -s "$root/cv.pdf"
echo "wrote $root/cv.pdf"
