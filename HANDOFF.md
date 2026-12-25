# FUUB DX-1 | Resume here

**Current branch work/wp01 · PR #2 to main · no merge.** Fetch and inspect all
refs before editing. The commit containing this file is the work checkpoint.
gh-pages is publication only. The owner authorized tested Pages releases.
Keep #1 open pending real iPad Chrome listening and background recovery.

## Current state

WP00–11 and WP16 implemented. Public classic keyboard and Studio with
32 routes, two editable parts, effects, lessons, MIDI and local slots.
Latest verified public root 6ded4c0. This work checkpoint also keeps
original DX7 fields on import, edit, copy, save and export and adds a
retry watchdog for missing audio output. Publish these after testing.

- sh scripts/check.sh passed 42 checks including 30 Chrome browser cases.
  The cloud Chrome wrapper is /tmp/testchrome. Set CHROME to that path.
- Serve the repository root on 127.0.0.1:8111. Python tests/studio.py
  passed on Chrome 159, WebKit 26.5 and Firefox 153 with virtual output.
  Set CHROME_BIN to a real executable, not the wrapper. Chrome passed
  tests/touch.py and tests/retry.py. See TESTING.md for load results,
  prior cloud TLS exception and caveats. Full-load underruns occurred
  at both 44.1 and 48 kHz. No hardware throughput guarantee.
- WP12 partial. Linux VST3 validator 47/47, simulated host, offline parity,
  allocation and standalone null callback pass. Windows x64 cross-built,
  exports checked, no runtime. Native controls are a subset of Studio.
- WP13 and WP15 partial. AUv2 wrapper metadata, iOS UIKit and AUv3 sources.
  C++ render and project metadata pass. Xcode, Apple Silicon, signing and
  device validation unavailable. See native/README.md before Apple builds.
- WP14 partial. MPC SDK 1.2 ARM32 and ARM64 built, validation clean,
  host simulator 19/19. No real Live II measurement. Keep SDKs outside Git.

## Next action

Publish the tested Studio changes with sh scripts/publish.sh /tmp/fuub-pages
from a clean tree, commit in the publication worktree, push and verify the
remote SHA and live tests. Then continue WP12 native patch and controller
coverage. Keep the platform packages unchecked until their host tests pass.
No additional agent, automatic handoff or merge.
