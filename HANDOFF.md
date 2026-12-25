# FUUB DX-1 | Resume here

**Current branch work/wp01 · PR #2 to main · no merge.** Fetch and inspect all
refs before editing. The commit containing this file is the work checkpoint.
gh-pages is publication only. The owner authorized tested Pages releases.
Keep #1 open pending real iPad Chrome listening and background recovery.

## Current state

WP00–11 and WP16 implemented. Public classic keyboard and Studio with
32 routes, two editable parts, effects, lessons, MIDI and local slots.
Verified public root 4a983fe matches c9eedba. This work checkpoint keeps
original DX7 fields on import, edit, copy, save and export and adds a
retry watchdog for missing audio output. Windows Chrome live regression passed with normal TLS.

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
  now also MSVC tested below. Native controls are a subset of Studio.
- WP13 and WP15 partial. AUv2 wrapper metadata, iOS UIKit and AUv3 sources.
  C++ render and project metadata pass. Xcode, Apple Silicon, signing and
  device validation unavailable. See native/README.md before Apple builds.
- WP14 partial. MPC SDK 1.2 ARM32 and ARM64 built, validation clean,
  host simulator 19/19. No real Live II measurement. Keep SDKs outside Git.

## Windows resume · WP09 reliability follow-up

Rechecked main 52adac0, work/wp01 c9eedba, Pages 4a983fe, PR #2 and issue #1.
No unpublished browser differences. Windows Chrome 159.0.8154.113 passed
tests/studio.py against the public URL, peak 0.03664, including both file
round trips. Local tests/run.mjs 30/30, retry.py and touch.py passed.
Node 24.20.0 tests/load.mjs at 16 Dual measured 0/3446 over budget at
44100 and 4/3750 at 48000. Not a physical output measurement.

Sustained FM block rendering and the static hybrid shortcut passed all
Node and browser checks, including exact sample comparisons to c9eedba.
At 16 Dual the Chrome playback counter showed 0/0 over 20 s per rate vs
0/68 at baseline over 10 s. See TESTING.md for caveats and timings.

Pages a0ee5dc deployed successfully from 49ec8fb. Verified all three
updated files by HTTPS blob comparison and ran tests/studio.py live in
Windows Chrome with normal TLS. WP12 WIP: shared native editable DSP,
hybrid processing and FX implemented. MSVC Release with Ninja Multi-Config
passed validator 47/47, allocation, mobilecheck, hostcheck, null output
and native/compare.mjs (64 edited renders below 1e-9 error). See native/README.md.

Next change: rerun the updated Linux build, expose the patch parameters
and effects in VST3 and standalone, and test state migration. Pinned SDK
and miniaudio are in ../vst and ../ma. Packages, DAW, Apple, MPC hardware
and real iPad checks pending. Keep PR #2 open without merging.
