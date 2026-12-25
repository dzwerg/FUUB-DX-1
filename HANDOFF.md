# FUUB DX-1 | Resume here

**WP02 WIP · work/wp01 · PR #2**. WP01 complete. Continue on this branch. No merge authorization. The owner approved GitHub Pages for the tested preview only.

**Done** — Standalone preview/index.html, panel.css and instrument.js. Explicit start, retry, interruption handling, keyboard and pointer release, shared notes, eight-note limit and conservative gain. Original first-sound.html unchanged.

**Evidence** — node tests/run.mjs passed 24/24 in Windows headless Chrome 159.0.8154.113 with Node 24.20.0. Original readings unchanged. Preview Glass/Brass/50% RMS 0.02942/0.02881/0.02125. Eight notes at maximum depths and midpoint peaked at 0.24368. Synthetic pointers, retry, interruption, release and widths 320–1440 passed.

**Next change** — Serve preview/ and play it in desktop Chrome. Check actual output and live control changes, update TESTING.md, PLAN.md and PR #2. WP03 publish only tested static assets to GitHub Pages and verify the link and fresh visit. Pages previously returned 404 and no deployments existed.

**Pending** — Listening, physical iPad Chrome and HTTPS checks. Keep #1 open. No blocker for desktop tests.
