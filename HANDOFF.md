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

WP12 WIP: shared 138 controls exposed via generic VST3 editor and console.
V3 host state reads v1/v2. Tested truncated state rejection, sample offsets,
copy and undo. MSVC x64 and Ubuntu WSL GCC 13.3 passed 47/47 validators,
host, allocation, mobile, null devices and 64 edited render comparisons.

Desktop archive checkpoint: native/package.py produced Windows ZIP and
Linux tar.gz from b61aa81. Both extracted archives passed file integrity,
47/47 Steinberg tests and standalone null playback. Install guide and
parameter list included. Unsigned previews only. No public binary release.

WP14 WIP: ARM32 and ARM64 built with SDK 1.2 and Zig 0.17.1. Windows
host_sim cannot compile getline. Ubuntu WSL simulated the same adapter,
19/19 passed with 139 parameters. Rendered all 11 UI tabs. Strict SDK
validation before and after archive extraction reported zero errors and
warnings. No physical MPC tests. See native/README.md for reproduction.

Next change: validate Apple targets using an isolated macOS runner. Keep
signing and publishing separate. No credentials in source or build output.
Physical Apple devices, DAW, Live II, native file exchange and MIDI Learn
remain open. Continue on work/wp01. No merge.

Apple CI WIP: native/apple.sh shell syntax, workflow YAML and iOS metadata
passed local checks. The push requests a single read-only macOS 15 job
for the desktop suite, a separate embedded AUv2 wrapper build and an
unsigned iOS simulator app with its extension. Test bundles only. The
workflow does not use signing credentials or publish a release.
Next: inspect the Apple instrument checks run for this commit and fix
build errors. Do not treat metadata checks as Apple runtime evidence.

Apple CI run 51845841753 reached Xcode 16.4 on arm64. The SDK checkout
lacked an origin for relative submodule URLs. App.mm also requested a
macOS-only instantiation flag. Set the SDK origin and use default iOS
options. Shell syntax passed. Next inspect the rerun before claiming builds.

Apple CI 51845945829 progressed to linking. Added explicit CoreFoundation
and UIKit links to address unresolved symbols. AUv3 now binds all 138
patch controls, exposes versioned state and receives parameter events.
MSVC mobilecheck passed range checks and block/event updates. Desktop
VST3 maps bend, pedal, wheel and panic. Both local validators passed 47/47
plus MIDI event timing in hostcheck. Next: verify rerun, rebuild the desktop
archives for the MIDI update. Simulator and AUv3 host recall still pending.
