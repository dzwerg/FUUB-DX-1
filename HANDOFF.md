# FYUB DX-1 | Release handoff

**work/wp01 · PR #2 to main · feature freeze · no merge.** The commit
containing this file identifies the checkpoint. Fetch origin and check
the remote head, issue #1 and PR #2 before continuing. No parallel agents.
Keep the original first-sound.html, DSP, preset and MIDI contracts intact.
Do not install on the owner's devices or publish binary releases.

## Current task · Randomizer

Freeze exception. Studio fe984aa live on Pages 86e6fa8. Windows and Linux
2254b89 passed extracted VST3 47/47 and all embedded dice, UI, MIDI and
108 JS/C++ comparisons. MPC 24 dice, old 139-ID recall and undo passed,
SDK simulation 19/19, 11 skins and strict ARM32/64 ZIP passed. Mac local
only, no Apple runtime test or device claim. No merge or Apple CI.
Current WIP: investigate 16-note Dual stress with a fresh Everything roll
and a note retrigger each second. Initial 60 s unseeded run on live Studio
saw 11/1382 Chrome underruns at 44100/48000. Reproduce with DICE=1, NOTES=16,
DURATION_MS=60000 via tests/playback.py (now seeded). Preserve DSP and voice
budget, verify results before updating packages. [skip ci] on work/wp01.

## Evidence

- Web is the primary target for 31 December. Public [Studio](https://dzwerg.github.io/FUUB-DX-1/studio/)
  and Classic use gh-pages 2a155b9 from 485be95. Deploy 51878092717 and
  HTTPS comparison of 22 assets passed. No further Web changes pending.
  The extracted ZIP and live site passed Chrome. Edge passed live.
  Chrome 159 reported zero underruns in separate 60 s runs at 44100
  and 48000 with 16 Dual notes and effects. No hardware guarantee.
- Windows SDK, Win32 GDI and extracted package passed in 51877053278.
  The earlier failure was fixed by using actual client coordinates.
  MSVC x64 and Linux GCC on WSL both passed final local verification
  with b29b432 packaging notes, 47/47 SDK checks, state v1–4, MIDI Learn,
  three host rates, 64 edited DSP comparisons, .fuub, DX7 and null audio.
  Both extracted VST3s and standalone windows passed interaction checks.
- MPC ARM32/64 passed SDK 1.2 strict extraction checks with seven custom
  images and 11 touch pages. The simulated host passed 19/19, 139 controls.
  Physical access beyond six tabs and Live II performance are unknown.
- Mac build unfinished. No Mac package. Apple 51878519156 passed both
  Simulator launches, shared AUv3 factory and editor resizing. Reviewed
  centered parent-view captures, keyboard and values. ZIP is Simulator
  only. Device signing and external AUv3 discovery are untested.
- See [test details](TESTING.md), [plan](PLAN.md), [German installation guide](INSTALL-DE.md)
  and [native build instructions](native/README.md). Local Windows workspace
  dependencies live outside Git under ../vst, ../ma and ../mpcsdk.
  Do not apply the superseded local stash from before 21abb01.

## Release scope

The owner plans to complete the unfinished macOS Standalone, VST3 and
AUv2 build locally on their **Mac mini M4 on 27 December 2026**.
No CI or monitoring for the Mac build. No automatic start. Record the
local results when available. Web, Windows, Linux, MPC and iOS Simulator
delivery remains independent.

Owner tests remain open for physical output, MIDI, iPad Chrome, DAW
sessions, Live II, iPhone/iPad touch and external AUv3 host. Distribution
signing and notarization require the owner's Apple credentials. Keep issue
#1 open. No new platforms, design work or features.

The five archives in the local outputs folder and INSTALL-DE.md passed
SHA-256 verification. Windows PARAMETERS.txt has 138 rows after fixing
line-ending conversion. The corrected archive passed package.py and
tests/standalone-win.py. Keep binaries outside Git. Software verification
for this delivery is complete. Next record owner tests when provided.
