#!/bin/sh
# From the repository root. Set CHROME to the local browser executable.
set -eu
for test in tests/*.mjs; do
  case "$test" in tests/load.mjs) continue;; esac
  node "$test"
done
node scripts/routes.mjs | cmp ROUTES.md -
