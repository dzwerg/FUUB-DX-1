# FUUB DX-1 | Resume here

**work/wp01 · PR #2 to main · no merge.** Fetch all refs, verify status
and inspect PR #2 and issue #1. The commit containing this file is the
checkpoint. gh-pages is publication only. Owner authorized tested Pages
versions. No second agent. See PLAN.md, TESTING.md and native/README.md.

## Current evidence

- WP00–11 and WP16 implemented. Public Studio at gh-pages d63fc4c verified
  via HTTPS and tests/studio.py. Full Dual at 16 notes in Windows headless
  Chrome 159 showed 0 underruns per 20 seconds at 44100 and 48000 after
  sustained-path optimization. A previous 48 kHz trial recorded 68. Other
  devices and loads may still underrun. See TESTING.md for limitations.
- WP12 partial. MSVC x64 and Ubuntu WSL GCC 13.3 passed 47/47 validators,
  simulated host automation and recall v1–3, MIDI wheel, pedal, bend,
  Panic, allocation and null playback. Native/Studio comparisons passed
  64 edited cases and three factory rates. Both desktop targets expose 138
  patch controls. Standalone is a console and VST3 uses the generic editor.
- 541ad9a added .fuub exchange. Public files and Studio smoke verified. Windows and Linux passed
  node tests/desktop.mjs with their FuubStandalone executable argument.
  Both also passed tests/native-sysex.mjs for DX7 single and 32-slot bank files,
  exact retention, isolated changes and invalid data.
  Local Windows Chrome passed tests/studio.py, touch.py and retry.py.
- WP14 partial. Zig 0.17.1 and SDK 1.2 built both ARM ABIs. Windows simulator
  lacked getline. WSL host simulation passed 19/19, 139 controls restored,
  11 touch tabs rendered, SDK strict ZIP validation clean. No Live II tests.
- WP13/15 partial. Apple CI 51845841753 and 51845945829 found SDK checkout,
  iOS-only option and linker problems. Fixes and the 138-parameter AUv3
  tree are in 83e33bc. Run 51846315033 passed Apple Silicon desktop
  and iOS Simulator builds. AUv2 hit C++17 errors with the Apple SDK.
  Run 51847478394 passed the extracted macOS desktop package, 47/47,
  DX7, .fuub, simulated host and null audio. AUv2 compiled with C++23
  but CMake generated incorrect bundle paths. Fixed in this WIP.
- Rebuilt Windows and WSL archives with 6d05d49. Both passed post-extract
  integrity, virtual output and validator 47/47. PR #2 description updated.
- Added iOS standalone editor with pages for all 138 parameters and a
  Simulator launch probe on iPhone and iPad. Metadata check passed.

## Next change

Inspect latest Apple CI on work/wp01. Verify extracted AUv2, auval and
Simulator launch, editor, state, sample offsets and audio. Then desktop
MIDI Learn and regression. Dependencies outside Git in ../vst, ../ma,
../mpcsdk. Never tag or publish unvalidated binaries. Desktop custom editor,
DAW, physical iPad and MPC tests remain open. Keep issue #1 open.

**GUI resume · work/wp01** — Remote c67df83 supersedes the older partial operator port stashed locally. Latest completed Apple job 160293655214 failed Audio Unit validation. No open run identified. Next add a shared graphical panel bound to the existing 138 controls, starting with desktop and embedded VST3. Preserve versioned state and console exchange. No merge.

**Apple CI follow-up** — Apple Silicon desktop validator 47/47 and both Simulator probes passed on c67df83. AU component not found by auval. Stage explicit plist before signing, check factory export and allow registration time. bash -n native/apple.sh and metadata tests passed. Check the new CI before claiming AU success. Next shared desktop panel.
