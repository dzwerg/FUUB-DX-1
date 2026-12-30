#!/bin/sh
# Stage only the browser distribution in an existing gh-pages worktree.
set -eu
target=${1:?pass the gh-pages worktree path}
test "$(git -C "$target" branch --show-current)" = gh-pages
test -z "$(git -C "$target" status --porcelain)"
test -z "$(git status --porcelain)"
for dir in studio engine; do
  mkdir -p "$target/$dir"
  git ls-files "$dir" | while read -r path; do
    cp "$path" "$target/$path"
  done
done
for file in index.html instrument.js panel.css; do
  cp "preview/$file" "$target/$file"
done
git -C "$target" add studio engine index.html instrument.js panel.css
git -C "$target" diff --cached --stat
