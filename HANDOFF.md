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

## Next verification

Read the Windows and Apple checks for this commit and inspect the new PNGs. Rebuild and revalidate all desktop and MPC archives. Keep pending hardware checks separate.
