# FUUB DX-1 | Resume here

**WP01–02 complete · work/wp01 · PR #2**. Continue on this branch. No merge authorization. Owner approved public GitHub Pages for the tested preview.

**Done** — Original first-sound.html unchanged. Responsive preview/ with visible start and retry, independent inputs, interruption recovery and conservative gain. README first-play guide. TESTING.md records offline and real-time evidence and remaining limits.

**Evidence** — node tests/run.mjs passed 30/30 on Windows Chrome 159.0.8154.113 and Node 24.20.0. Live Chrome at 48 kHz on build 796028d measured 0.03140/0.02289/0.03036 RMS for A/midpoint/B. Captured master samples sounded different and release reached silence. Windows loopback was inconclusive. No iPad test.

**WP03 complete with pending device checks** — See TESTING.md for live URL, curl/cmp, fresh desktop automation and 30/30 tests. Browser trust and iPad listening pending. Keep #1 open.

**WP04 complete · work/wp01** — ENGINE.md compares licensing and defines original JS API. node tests/patch.mjs passed. Preview unchanged. No performance measurements or native port yet.

**WP05 complete · work/wp01** — Original reference voice and ROUTES.md. ENGINE.md commands passed for patch, voice, all 32 external graph comparisons and diagram regeneration. Chrome wrapper as in TESTING.md passed 30/30. No hardware equivalence or integration claim.

**WP06 complete · work/wp01** — ENGINE.md includes part and controller API. node tests/patch.mjs, node tests/voice.mjs and node tests/instrument.mjs pass. No device performance claim or preview wiring. PR #2 stays open.

**WP07 complete · work/wp01** — ENGINE.md documents hybrid API, slope and converter results, and release cap. Node tests filter, hybrid, instrument, patch and voice all passed. Preview 002 is unchanged and does not expose this reference engine. Hardware and real-time load tests pending.
**Next WP08** — Add a separate editor entry point with persistent A/B, blend, algorithm graph and six operator selectors. Start with immutable part edits, copy and undo tests. Wire a browser audio adapter and compare edit actions before marking complete. Keep #1 and PR #2 open. No merge.

WP08 resumed at 0430dd4. Fetch found no newer work branch. Next implement editor state and live Dual blend, then AudioWorklet and browser interaction tests. Device checks still pending.
