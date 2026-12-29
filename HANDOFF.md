# FYUB DX-1 | Release handoff

## WEB Studio 0.5.1 · work/wp01 · PR #2

WP1–3 implemented in Studio only. Keyboard, pointer and MIDI notes share audio startup.
Short taps released while loading receive 60 ms after startup. Panic clears the queue.
Dial clicks no longer activate label inputs. Enter commits numbers. Desktop fit uses
uniform scaling from 1051 CSS px with a fine pointer or hover. Teacher, expanded
memory and smaller touch layouts keep responsive scrolling.

Local Chromium 156 on Linux passed web-play, web-fit, studio, touch, retry, panel,
academy and randomizer. Run python -m http.server 8111 from the repo and
python tests/web-play.py, python tests/web-fit.py etc. Node tests/midi.mjs passed.
Touch emulated, MIDI simulated, audio measured with Web Audio. No hardware checks.
Completed. Source 929a06d, gh-pages 296f290. Pages build reported built.
All five published files matched via curl with TLS verification. Chromium required
IGNORE_TLS=1 in this cloud environment (untrusted proxy certificate). Live
STUDIO=https://dzwerg.github.io/FUUB-DX-1/studio/ passed web-play.py,
web-fit.py and studio.py, including simulated MIDI Learn. Stop here.

## WP6 complete · 0.5.0 · work/wp01 · PR #2

[Public Studio](https://dzwerg.github.io/FUUB-DX-1/studio/) is deployed
at a165f51. The existing [private draft](https://github.com/dzwerg/FUUB-DX-1/releases)
498417122 is v0.5.0 and awaits owner approval. Do not publish, merge,
install, start desktop Mac CI or rebuild passing packages. Final delivery
files are in ../../outputs/0.5.0. Source inputs and device limits are
listed in [TESTING.md](TESTING.md). The previous ten draft files and
metadata are backed up in ../ci050/previous on the staging machine.

Seven platform packages and one Mac mini source kit, German installation
guide, release notes and SHA256SUMS.txt verified. All 11 authenticated
downloads match staged bytes and GitHub digests. All ten manifest entries
passed. Live Chrome 159 passed factory, Academy and Studio. iPhone and
iPad Simulator probes passed. No 0.5.0 hardware test is claimed.
The source kit uses 864d774, checked against all 165 Git blobs.
The release payload was frozen at 4aea716. The final checkpoint changes
only verification records and the queue.

Next action belongs to the owner. Review [release notes](RELEASE-NOTES-0.5.0.md),
run `bash native/apple.sh local` on the Mac mini M4 when ready and
record local results. Signing both mobile targets, external host and
physical checks are outstanding. 0.4.1 Live II findings remain historical.
No public binary release or merge has been authorized.

## Prior working notes · superseded

## First public release · work/wp01 · PR #2
WP6 software checks passed for Linux 52016260080, Windows 52016260113, Move 52016260097, SDK strict archive and emulated MPC (one timing warning each). Nine local Chromium suites passed. Next publish Studio, verify live bytes, collect mobile, update draft. Desktop Mac remains local.

WP6 release candidate 0.5.0. Trigger Windows, Linux, Move and iOS mobile checks. Desktop Mac job excluded on push per owner. Validate MPC locally with SDK, publish Studio after browser checks, verify draft assets before replacement.

WP5 complete. tests/academy.py verified completion-only 399 and 400. WP4 remote d21b982 via GitHub connector after CLI HTTP 401. Next WP6 run release checks, update Pages and stage only validated packages. No Mac CI.

WP4 revised for learning value. 123 A/B renders and mobile Studio passed. Full bank ZIP CRC passed. Next WP5 gate satire on completion, then WP6 release checks. Mac CI prohibited by AGENTS.md.

WP3 implemented. Chromium Studio, capture, factory and touch checks passed. Single Keygroup CRC and 44 zones verified. Full bank render running via tests/pack.mjs --full. Next WP4 trilingual Academy.

WP2 implemented. Studio factory.py and native panel, portrait and Schwung host checks passed. SDK 1.2 validated 128 XPL files. User recall remains on existing slots or host state. No device claim. Next WP3 Studio header and bank export.


WP1 complete. 128 original performances, 99 Single, 19 Dual and 10 Split. node tests/factory.mjs passed. Next WP2 integrate generated native/factory.hpp and Studio library in selectors, MPC preset files and Schwung. Original DSP and draft retained.

## MPC 0.4.1 owner approval · work/wp01 · PR #2

Baseline cc3c2ff. Only the MPC wrapper and its private renderer changed.
See [measurements and reproduction](native/mpc/PERFORMANCE.md). SDK 1.2
strict build and extracted combined ARM32/ARM64 package passed. Desktop
DSP benchmark 3.28–3.61× faster with release. All six 24-bit reference
renders byte-identical across desktop and emulated ARM. 96 stress cases,
ASan/UBSan, dice, Undo and preset tests passed. SDK host had zero failures
and one ARM64 QEMU timing warning. Test archive fuub-dx-1-0.4.1-mpc.zip
in /workspace/MPC-Tests, SHA-256 e34e1ba34b317ea26368ca3b18a62b826c92d5182feb72f4b01718fe44d59e66.
Owner approved the tested 0.4.1 ZIP on MPC Live II. Previously 2–3 Single
notes used 80–90% CPU. Now 6–8 Dual notes play, with brief peaks above
90% during overlapping releases. The 70% target was exceeded and no new
Single limit was reported. Draft 498417122 (v0.4.0-preview) now contains the approved ZIP instead
of MPC 0.4.0, updated INSTALL-DE.md, SHA256SUMS.txt and release notes.
Transfer run 52008380609 completed and the temporary remote branch was
removed. All nine entries passed sha256sum -c after gh release download.
cmp confirmed the original MPC bytes. Seven other packages retained their
asset IDs and digests. The bundled README reflects pre-test status because
the ZIP was preserved. No rebuild or merge. Leave unpublished until approved.


## Win32 standalone input follow-up · work/wp01 · PR #2

Reproduced HTTRANSPARENT on Engine B in the original ZIP. Standalone now uses normal Windows hit testing and releases only a private GUI console. Local test ZIP and extracted folder in ../../outputs/Windows-Fix, including the unchanged released VST3. See TESTING.md for checks. No installation, Apple CI, draft change or merge. Next owner check on the reported desktop, including normal audio and scaled mouse gestures. Keep the 0.4.0 draft separate.

## WEB follow-up · work/wp01 · PR #2

Owner reports Live II overload with the native plugin, including rapid Single chords. No verified cause for the freeze. Added Studio REC WAV and Export to MPC above the keys. Node capture checks and Chrome 159 download and regression tests passed locally (see TESTING.md). Published 65994ba as gh-pages e359c8a. Chrome passed tests/capture.py on the [live Studio](https://dzwerg.github.io/FUUB-DX-1/studio/). The 0.4.0 draft and DSP are untouched. Next record owner tests for MPC XPM import and real tablets (TESTING.md).

## 0.4.0 delivery · work/wp01 · PR #2

**Complete in the private draft.** [Release list](https://github.com/dzwerg/FUUB-DX-1/releases)
· draft 498417122 · `v0.4.0-preview` · work/wp01. Keep the draft unpublished
and PR #2 open. No merge, installation or new CI run. The commit containing
this file identifies the final delivery record.

The approved sound is 34da569. Reused the successful jobs through d202e90.
The current Apple run 51952027001 supersedes the earlier cancelled attempt.
The macOS-validation download includes Standalone, VST3 and AUv2. Both
Simulator probes passed. App and AUv3 in the separate device IPA are
unsigned. The verified download set contains eight packages plus the
German guide and SHA256SUMS.txt. All ten downloaded files matched
the staged files and GitHub digests. See [verification](TESTING.md)
and [installation](INSTALL-DE.md). Local copies are in ../../outputs/0.4.0
relative to this checkout. Older archives in the parent directory are
outside this release.

Next record owner hardware results separately, including the Mac mini,
external DAWs, physical MIDI/audio, iPad Chrome, MPC and Ableton Move.
iPhone/iPad installation requires signing and provisioning both targets.
No Apple credentials were used. Preserve issue #1 and the feature freeze.
The entries below are historical and superseded for this delivery.

## Previous rollout notes

Apple 51950664001 passed auval, AU editor and iPhone. The Cocoa click test failed and the outdated combined run was stopped during the iPad step. Use scaled test coordinates, explicit macOS 15.5 deployment and separate Mac and mobile jobs. Web and MPC CI 51951356656 passed.

Move 51950844148 passed AArch64 extraction and emulation. Reproduce Web and MPC on GitHub runners for artifact delivery. Local direct release uploads returned HTTP 401. Release remains a draft pending verified artifacts.

The glibc check rejected Ubuntu 24.04 symbols through 2.38. Build Move with an Ubuntu 20.04 userland for 2.31 compatibility.

Move native passed but Zig AArch64 failed QEMU with SIGSEGV. Rebuild with the GNU cross toolchain used by Schwung and check glibc compatibility. Apple runner 51950664001 active, superseded waiting run cancelled.

Windows 51950046528, Linux 51949938830, extracted Web and both MPC ABIs passed. Next verify the new Schwung adapter in AArch64 emulation. macos-15 still queued after eight minutes. Also target macos-26 with explicit mobile bundle versions and validation.

Win32 test 51949767939 clicked the gap between the two dice. Correct only the test coordinate. Move target confirmed as Schwung ABI v2.

Owner approved full CI including Apple and download packages for the frozen 34da569 sound. Windows and Apple builds started on 03341ef. Linux CI 51949853552 lacked Xlib.h. Install libx11-dev and Xvfb before configuration. No main merge.

**work/wp01 · PR #2 to main · feature freeze · no merge.** The commit
containing this file identifies the checkpoint. Fetch origin and check
the remote head, issue #1 and PR #2 before continuing. No parallel agents.
Keep the original first-sound.html, DSP, preset and MIDI contracts intact.
Do not install on the owner's devices or publish binary releases.

## Previous task · Randomizer

WEB work/wp01. Balanced eight Everything families and bounded Chaos envelopes. Compared 1000 renders per die to 89ad6da using scripts/render-dice.mjs and tests/analyze-dice.py. See TESTING.md. Scope, endpoint, musical and Chromium UI tests passed. Published WEB 41a0366 via gh-pages ce2c587. Pages run 51949234825 passed
and live random.mjs matched byte for byte. Regenerated native/random.hpp
with node native/generate-random.mjs including the shared family table.
GCC matched all 138 fields on 1000 rolls per die. Panel, portrait,
120 mixed rolls, 25 MPC actions, 64 MPC Undo steps and scripts/check.sh
passed with the temporary local Chromium starter. Optional reference
and SysEx comparisons in that script were skipped. No UI, manual range,
DSP or Apple CI changes, no merge. No binary repackaging or hardware
tests. Next listen on target hosts for subjective balance. Measurements
are spectral and dynamic indicators, not listener classifications.

## Previous musical tuning checkpoint

WEB Everything tuning ready. 1000 renders passed and 1000 seeded Chaos patches matched 9c6f160 exactly. See TESTING.md. WEB a165eab deployed first on gh-pages 4383357, run 51948254318.
Verified live random.mjs byte for byte. Regenerated native/random.hpp
for all Panel and MPC hosts via node native/generate-random.mjs.
scripts/check.sh passed with a temporary local Chromium --no-sandbox
launcher (cloud SUID helper unavailable). Optional reference and native
SysEx checks skipped. tests/randomizer.py passed 30 Undo steps. GCC panel
and portrait checks, 120 JS/C++ comparisons and MPC SDK dice test with
64 Undo steps passed. Six-note Dual chords across 16 patches peaked at
0.115 before output limiting. No UI, DSP or Chaos changes. No merge or
Apple CI. Next verify subjective voicing on physical hosts. No binary
repackaging or hardware tests in this checkpoint.

## Previous paired dice checkpoint

WEB pair ready. Original Everything matched cc7def2 for 100 seeds. Red Chaos uses full ranges including weighted attack. Both icon-only. node tests/randomizer.mjs --web and python tests/randomizer.py passed 1000 rolls, 3 widths and 30 Undo steps. WEB b8663a8 published via gh-pages 72176d4. Pages run 51947011511
succeeded and all four changed files matched live. Both icons are unlabeled.
Then regenerated native/random.hpp and updated Panel and MPC. GCC check
and portraitcheck passed. node tests/randomizer.mjs /tmp/check passed 120
JS/C++ comparisons. MPC SDK 1.2 tests/mpc-dice.cpp passed 25 actions and
64 Undo steps. Undo stays at 163 and Chaos appends at 164. Host dump,
mpc-dice.py and package mapping check passed for 11 pages and 139 controls.
No binary packaging, Apple CI or merge. Physical MPC and native host
verification remain pending. Next check both adjacent targets on hardware.

## Previous attack checkpoint

WEB short-note fix. Weighted operator and amp attack scales retain 0–60 s. node tests/randomizer.mjs --web passed. 14 of 16 C4 notes above -60 dBFS in 200 ms at 48 kHz, previously zero. WEB 613eac2 deployed via gh-pages adba450, run 51945808267 succeeded.
Live random.mjs matched byte for byte. Local Chromium AudioWorklet output
exceeded -60 dBFS on 7 of 8 seeded Everything rolls with fresh notes.
Then regenerated native/random.hpp. GCC panelcheck, node tests/randomizer.mjs
/tmp/panelcheck (900 rolls, bounds and 108 comparisons) and MPC SDK host
dice test passed. No binary packaging or device tests. Next check on
hardware with new notes after rolling. No Apple CI or merge.

## Previous full-range checkpoint

Full-range rules complete on work/wp01. WEB 182a05a published first to
[Studio](https://dzwerg.github.io/FUUB-DX-1/studio/) via gh-pages 80b67be.
Pages run 51943954046 succeeded. HTTPS random.mjs matched byte for byte.
Then regenerated native/random.hpp with node native/generate-random.mjs
for Panel and MPC. All algorithms may repeat. Silence is valid. Both
layers use identical independent rules. DSP and host bindings unchanged.

node tests/randomizer.mjs /tmp/panelcheck passed 100 rolls per die,
FUUB1 endpoints, integer and fractional ratios, 32 algorithm choices,
12 short renders and 108 JS/C++ comparisons. GCC panelcheck passed.
tests/mpc-dice.cpp with SDK 0e1866d passed 24 actions, 64 Undo steps,
protected controls and recall. python tests/randomizer.py passed locally
on gh-pages with Chromium 156 and 27 Undo steps. Live Chromium was
blocked by ERR_CERT_AUTHORITY_INVALID. No binary repackaging, device
tests or Apple CI. Next verification remains local host and hardware
testing by the owner. Keep PR #2 open.

## Previous randomizer checkpoint

Owner-approved freeze exception implemented. Shared rules in engine/random.mjs
generate native/random.hpp. Regenerate with node native/generate-random.mjs.
[Studio](https://dzwerg.github.io/FUUB-DX-1/studio/) 90568ec deployed on
gh-pages 0232646, Pages run 51932013162. Live Chrome and Edge passed all
six suites, including nine dice and 27 Undo steps. Verified 23 HTTPS assets
and extracted Web ZIP. Live 60-roll stress with 16 Dual notes returned
0/2 Chrome underruns at 44100/48000, local 0/2. A separate local 48 kHz
repeat reported zero, with no particular roll identified. Keep the
high-load caveat and verify with real output.

Windows and Linux packages passed 47/47, embedded VST3 dice and Undo,
native and portrait panel, MIDI and 108 JS/C++ comparisons. MPC 24 actions,
64 Undo steps, 139-ID recall, SDK host 19/19, 11 skins and strict ARM32/64
ZIP passed. Final FX and LFO touch targets are next to their controls.
Packaging verifies all original Q-Link assignments. Hardware still open.

Next owner step is the local Mac mini M4 build. Check all nine actions
through AUv2, macOS VST3/Standalone and iOS/AUv3 with a new build.
No Apple CI or merge. [skip ci] on work/wp01. The old Simulator archive
predates these changes and is excluded from the randomizer delivery.

## Evidence before the randomizer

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
