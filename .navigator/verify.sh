#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> [1/6] Checking required top-level files"
for f in README.md AGENTS.md ONE-SHOT.md LICENSE; do
  if [ ! -s "$f" ]; then
    echo "ERROR: Missing or empty required file: $f" >&2
    exit 1
  fi
done

echo "==> [2/6] Checking fixture schema: 1 contract files"
node -e '
const fs = require("node:fs");
const required = [
  "fixtures/sample-site/api-data/site.json",
  "fixtures/sample-site/api-data/articles.json",
  "fixtures/sample-site/api-data/pages.json",
];
for (const p of required) {
  if (!fs.existsSync(p)) {
    throw new Error("Missing fixture: " + p);
  }
  const data = JSON.parse(fs.readFileSync(p, "utf8"));
  if (data.schema !== 1) {
    throw new Error("Expected schema === 1 in " + p + ", got " + data.schema);
  }
}
'

echo "==> [3/6] Installing starter dependencies if needed"
cd "$ROOT_DIR/starter"
if [ ! -d node_modules ]; then
  if [ -f package-lock.json ]; then
    npm ci
  else
    npm install
  fi
fi

echo "==> [4/6] Running type check and unit tests"
npm run check
npm test

echo "==> [5/6] Running static build with sample fixtures"
SORUS_USE_FIXTURES=1 npm run build
for out in dist/index.html dist/articles/index.html dist/en/index.html dist/preview/index.html; do
  if [ ! -s "$out" ]; then
    echo "ERROR: Expected build artifact missing: starter/$out" >&2
    exit 1
  fi
done

echo "==> [6/6] Running draft preview & SSRF verification"
npm run verify:preview

echo "==> All checks passed!"
