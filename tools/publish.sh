#!/usr/bin/env bash
# Put dist/ on the live site: branch gh-pages, served at https://txtq.github.io/kosu/. Only when Edan says so.
#   python3 build.py && python3 tests/smoke.py && bash tools/publish.sh
# To go back: git push origin <older gh-pages commit>:gh-pages --force-with-lease, or revert the commit there
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo 'commit first'; exit 1; }
[ -s dist/index.html ] && [ -s dist/data.js ] || { echo 'run build.py first'; exit 1; }
git fetch -q origin gh-pages
t=$(mktemp -d); trap 'git worktree remove --force "$t/live" 2>/dev/null || true; rm -rf "$t"' EXIT
git worktree add -q --detach "$t/live" FETCH_HEAD
git -C "$t/live" rm -rq .
cp -r dist/. "$t/live/"
git -C "$t/live" add -A
git -C "$t/live" commit -q -m "Publish $(git rev-parse --short HEAD)" ${TRAILER:+-m "$TRAILER"}
git -C "$t/live" push -q origin HEAD:gh-pages
git -C "$t/live" log --oneline -2
