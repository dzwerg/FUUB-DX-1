# FUUB DX-1 | Resume here

**work/wp01 · PR #2 to main · no merge.** Fetch all refs, verify status
and inspect PR #2 and issue #1. The commit containing this file is the
checkpoint. gh-pages is publication only. Owner authorized tested Pages
versions. No second agent. See PLAN.md, TESTING.md and native/README.md.

## Current evidence

- WP00–11 and WP16 implemented. Public Studio at gh-pages a0ee5dc verified
  via HTTPS and tests/studio.py. Full Dual at 16 notes in Windows headless
  Chrome 159 showed 0 underruns per 20 seconds at 44100 and 48000 after
  sustained-path optimization. A previous 48 kHz trial recorded 68. Other
  devices and loads may still underrun. See TESTING.md for limitations.
- WP12 partial. MSVC x64 and Ubuntu WSL GCC 13.3 passed 47/47 validators,
  simulated host automation and recall v1–3, MIDI wheel, pedal, bend,
  Panic, allocation and null playback. Native/Studio comparisons passed
  64 edited cases and three factory rates. Both desktop targets expose 138
  patch controls. Standalone is a console and VST3 uses the generic editor.
- This checkpoint adds .fuub exchange. Windows and Linux passed
  node tests/desktop.mjs with their FuubStandalone executable argument.
  Local Windows Chrome passed tests/studio.py, touch.py and retry.py.
- WP14 partial. Zig 0.17.1 and SDK 1.2 built both ARM ABIs. Windows simulator
  lacked getline. WSL host simulation passed 19/19, 139 controls restored,
  11 touch tabs rendered, SDK strict ZIP validation clean. No Live II tests.
- WP13/15 partial. Apple CI 51845841753 and 51845945829 found SDK checkout,
  iOS-only option and linker problems. Fixes and the 138-parameter AUv3
  tree are in 83e33bc. Check run 51846315033. Local mobilecheck and Apple
  metadata pass. Simulator, AU host recall and physical testing pending.

## Next change

Publish the tested .fuub exchange with scripts/publish.sh and verify live.
Repackage both desktop targets with native/package.py. Inspect Apple CI,
fix failures, verify artifacts. Build dependencies are outside Git in
../vst, ../ma, ../mpcsdk. Never tag or publish unvalidated binaries.
Desktop MIDI Learn, direct SysEx, custom editor, DAW, iPad and physical
MPC tests remain open. Keep issue #1 open for physical output evidence.
