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

## Next steps

1. Inspect latest Apple checks, including Simulator probes and Apple-panels
   artifacts (older runs use UIKit-panels). Check PNGs for sizing and
   clipping. CI 51867302048 was superseded by linker fixes in 03f7d4d.
2. Continue standalone hardware MIDI and regression. VST3 IMidiLearn implemented, see native/INSTALL.md. Test in a supporting DAW. Test host automation and
   state, physical audio, AUv3 host, real iPhone/iPad and MPC when available.
3. Before any release repeat post-extraction checks with the actual GUI
   packages. Keep issue #1 open. No untested release, tag or merge.

Local build dependencies in this workspace are under /tmp/vst, /tmp/ma,
/tmp/mpcsdk, /tmp/buildtools and /tmp/fbuild. The earlier partial operator
port stashed before fast-forward to c67df83 was superseded. Do not apply it.

Latest VST3 change stores optional channel-specific links with version 4, loads v1–3 and keeps writing v3 for unlinked states. No changes to .fuub, DX7 or DSP. Linux hostcheck, panelcheck, viewhost and SDK passed. Recheck Windows and Apple against this commit.

Apple 51868166106 logs confirm 47/47 and auval. Simulator install failed because AudioUnit-UI requires an extension display name. Added FYUB DX-1 in the extension plist and checked project metadata locally. Check subsequent run. Next integrate the in-progress desktop hardware MIDI adapter.

Standalone hardware MIDI adapters implemented. Run midicheck and see native/INSTALL.md for source selection. Linux and Zig builds passed, physical devices unavailable. Check Apple CI, then continue standalone learning and UI regression.

Standalone MIDI Learn lives in the header when a source is selected and MIDI is pressed. Session only. Next improve the iOS portrait arrangement and inspect Apple CI results.

Portrait layout shares touch coordinates with the rendered regions. portraitcheck produces software images for review, not UIKit evidence. Check Apple CI after ed5390a for extension installation and newer runs for the portrait UI. Desktop and mobile regression evidence in TESTING.md.

Studio gallery, guide and Classic branding tested locally. Publish from this checkpoint with scripts/publish.sh and verify live assets. Use tests/branding.py ROOT=https://dzwerg.github.io/FUUB-DX-1/ ENTRY="" and live tests/studio.py. Continue Apple artifact checks.

Pages verified after 6cbfc2b, no further publish pending. Inspect latest Windows instrument checks and Win32-panel artifact. Linux extracted preview passed 47/47 and null output. No public binary release. Continue mobile and AU validation.
