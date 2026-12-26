# FUUB DX-1 | Resume here

**work/wp01 · PR #2 to main · no merge.** Fetch all refs, verify status
and inspect PR #2 and issue #1. The commit containing this file is the
checkpoint. gh-pages is publication only. Owner authorized tested Pages
versions. No second agent. See PLAN.md, TESTING.md and native/README.md.

## Current evidence

- WP00–11 and WP16 implemented. Public Studio at gh-pages 8c81ccc
  includes the graphical editor, touch envelopes, routed operators and
  Teacher with step cues and free-play restore. Chromium tests passed
  locally. Pages Action succeeded and app.mjs matched. See TESTING.md
  for earlier full-load measurements and limitations.
- WP12 shared native panel for 138 parameters with dual engine selectors,
  gallery, knobs, envelope handles and keyboard. Standalone also has 16
  FUUB1 file slots and computer keys. Keep --console, --batch and SysEx
  exchange. Linux 47/47 SDK and loaded VST3 viewhost passed. Window
  captures in docs/screenshots. Windows Zig cross-build and exports passed
  before latest touch change. Older MSVC and WSL packages predate GUI.
- WP13 Apple CI 51868166106 on 867956f passed Mac desktop host tests and
  AU validation after universal linking and registration fixes. This predates
  computer keys and the AU Cocoa host capture test. Real DAW still pending.
- WP14 SDK 1.2 and Zig 0.17.1 built both ARM ABIs. g++ host simulation
  passed 19/19, 139 controls restored. 11 redesigned touch pages rendered,
  strict ZIP validation clean. No Live II tests. SDK images are simulated.
- WP15 UIKit standalone Edit sound and AUv3 use DXViewport. One finger
  edits, multiple fingers play, pinch or pan above keyboard. Presets /
  values keeps numeric editing. Touch logic passed native panelcheck,
  UIKit gesture arbitration still needs device testing. Check Apple CI.

## Feature freeze · release checks

- Resume from 21abb01. Local pre-freeze experiments stashed before the
  fast-forward are superseded by this branch. Do not apply them.
- Web is the first priority. Chrome 159 passed the public regression
  with normal certificate verification. See TESTING.md.
- Apple 51870145101 succeeded, including auval, Cocoa and both Simulator
  probes. Inspect captures and verify the downloaded archives. Simulator
  evidence does not establish physical or external AUv3 host readiness.
- Windows 51870145140 passed the SDK and software panel checks, then
  wincheck exited 3. Reproduce locally, check window client dimensions
  and B algorithm handling, fix and retest before packaging.
- Recheck Linux and MPC archives from the current graphical sources.
  Keep hardware tests pending for the owner. No installations, release
  tags, merge or new features. Keep #1 and PR #2 open.

- Window regression on 21abb01. MSVC 19.51 locally passed wincheck at 1140×710. Updated client-relative clicks and GDI capture passed there and at 844×511, including B-only edits, chord and focus loss. All local native test targets passed. Inspected Web, Classic, Teacher, gallery, phone, tablet, Windows, AU and both Simulator captures. Simulator content had asymmetric margins. Changed safe area fit and added a centering assertion. Apple metadata passed, runtime rerun pending.

- Verified graphical desktop and MPC packages. Windows 51877053278 passed at 1028×710 and 844×511. Windows MSVC and WSL GCC extracted archives passed virtual playback and 47/47. Linux viewhost loaded the extracted plug-in, edited B and verified MIDI Learn and unlink. Apple 51870145101 passed macOS VST3 47/47, auval, Cocoa capture and both Simulator probes. Verified executable bits, notices and nested VST3 in the Mac ZIP. MPC host simulation passed 19/19. Manual skin generation initially omitted seven PNGs. Copied the assets, corrected the build instructions and reviewed all 11 SDK renders. Extracted MPC ZIP passed strict validation. Hardware tab access after tab six remains unverified. Live Pages 8c81ccc at 16 Dual with effects showed zero underruns in each 20 s Chrome run, mean latency 46.6 ms at 44100 and 46.2 ms at 48000. No physical listening claim.

- Studio input regression. New Chrome tests reproduced collapsed chords when KeyboardEvent.code was empty and a dial gesture that failed to commit after rejected capture. Fixed note IDs and release, plus drag tracking outside the handle. Chrome 159 passed the new tests, touch cancel, restart, Classic, Studio file and MIDI tests, Teacher, open memory widths and operator hit tests for all 32 diagrams at 320 px. Full Node suite except the separate benchmark passed including exact c9eedba sample comparisons. Regenerated routing and native definitions matched. No changes to the DSP or preset format.

- Verified Pages 2a155b9 and extracted VST3 and Simulator binaries. Pages deploy 51878092717 succeeded. HTTPS responses for all 22 assets matched the published Git blobs and 485be95. Both the extracted Web ZIP and public site passed all five Python checks in Chrome 159 including the new keyboard and pointer cases. Extracted Windows VST3 passed tests/winview.cpp at widths 1140 and 798. Standalone --gui-test in a temporary profile verified actual slot confirmation, load and undo. Apple 51877572012 passed AU validation and both Simulator launches from the ZIP, AUv3 factory, resize, 138 controls, events and audio at 44100/48000. No physical tests.

- Final public load test and package checks. Pages 2a155b9 passed all five public tests in Edge 159.0.4402.78 and Chrome 159.0.8154.113. Chrome playback.py with NOTES=16 and DURATION_MS=60000 reported 0 underruns per rate, 46.6 ms mean latency at 44100 and 46.2 ms at 48000. Node load.mjs at 16 Dual measured 0.732 and 0.760 ms p99, 0/3446 and 0/3750 over budget. Run python scripts/package-web.py DESTINATION from the repository root with Git, curl, Playwright and CHROME_BIN set. It matches all 22 assets to live HTTPS and tests a temporary extraction. Run python tests/standalone-win.py PATH_TO_TRUSTED_WINDOWS_ZIP for isolated save and recall. Both passed. Mac archive inspection found CMake default APPL type without a VST3 bundle ID. Locally verified the plist correction for both copies and confirmed macOS 15.5 deployment target. Apple runner verification pending.

## Next verification

Check the newest Apple workflow for codesign, auval and the Cocoa standalone test. Download its Mac archive only after those checks pass. Inspect the Simulator captures from 51878519156. Repackage Windows and Linux with the corrected runtime instructions. Finish the distribution manifest.
