#!/usr/bin/env bash
# Rebuild design/kit/data.js and more.js from data/
set -euo pipefail
cd "$(dirname "$0")/.."
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
python3 tools/design_data.py design/kit/data.js "$t/data.js"
python3 tools/corners.py "$t/data.js" data/work/more-base.json "$t/more.js"
cp "$t/data.js" "$t/more.js" design/kit/
