# FYUB DX-1 0.5.0 · WP6 verification

## Software and packages

The release inputs are ee40630 for Studio and ab86ee7 for desktop,
Move and mobile. The later Mac packaging path at 864d774 does not
change any shipped binary. The Web and MPC packaging job at 5aaf69e
recorded the inner ZIP hashes before upload. All seven outer artifact
hashes and sizes match GitHub. All inner packages match their source
bytes. Packaging evidence is separate from physical acceptance.

| Package | Run and artifact | Software evidence |
| --- | --- | --- |
| Web | [52018560462](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52018560462) · 17939811014 | All 26 HTTPS files matched Pages a165f51 and source. Extracted ZIP passed nine Chrome 158 suites including Academy, bank, MIDI, gestures, Undo, WAV and 44-zone Keygroup CRC. |
| Windows x64 | [52016260113](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52016260113) · 17938632158 | PE x64, standalone self-test, GDI, host, presets, SysEx, extracted VST3 47/47 and embedded editor. |
| Linux x86-64 | [52016260080](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52016260080) · 17937983022 | ELF x64, X11 view, host, standalone self-test, presets, SysEx and extracted VST3 47/47. |
| MPC | [52018560462](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52018560462) · 17938868245 | ARM32 and AArch64 ELF, 128 XPLs, 11 pages, 26 touch mappings, SDK 1.2 strict extraction, dice and host 19/19. Previous emulated runs each flagged a timing warning. |
| Move | [52016260097](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52016260097) · 17937969383 | Schwung v2, AArch64 ELF, two instances, 128 factory selections, both dice, state, Undo, stereo and Panic under host and emulation. |
| iOS/iPadOS | [52016260091](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52016260091) · 17938853868 simulator, 17939155730 device | Both arm64 targets contain the app and AUv3, 0.5.0 build 3, AU version 1280, iOS 16+. Extracted iPhone and iPad simulators passed AU state, events and audio at 44100/48000. IPA verified structurally, unsigned. Desktop job skipped. |
| Mac mini M4 source | 864d774 | 165 files compared with Git, ZIP CRC, AU plist, Bash syntax and rejection on non-Mac checked. No macOS binaries or local build result. |

[Pages deployment](https://github.com/dzwerg/FUUB-DX-1/actions/runs/52016611486)
was already successful. Windows Chrome 159.0.8154.113 ran tests/factory.py,
tests/academy.py and tests/studio.py directly on the HTTPS Studio. Audio,
release, routing, edit isolation, bank navigation, saved progress, language
selection, A/B and completion gating passed. WP3 previously verified
the full streamed bank CRC. No new full-bank render was necessary.

For Windows and Linux, the internal SHA256SUMS, 138 parameters and
VST3 module versions were checked. MPC Block.hpp and shared DSP and
randomizer sources match the approved 0.4.1 baseline (7e25745).
Only the reported version changed in the MPC wrapper source.

## Draft integrity

Draft 498417122 was updated in place to v0.5.0, still unpublished.
All ten former assets were backed up and verified before replacement.
The seven software packages, Mac source kit, INSTALL-DE.md and
RELEASE-NOTES-0.5.0.md are covered by SHA256SUMS.txt. Its own SHA-256
is `f41eb32fc7edb990b478b735ed4099a0c3e604390ddbcea2f2a751b749f4e0a6`.
All 11 authenticated asset downloads matched GitHub's SHA-256 and
the local bytes after the old attachments were removed. Verified the
draft asset URLs, ZIP/IPA CRCs, tar members and all ten manifest entries.
Run `sha256sum -c SHA256SUMS.txt` or `shasum -a 256 -c SHA256SUMS.txt`
inside a complete download folder. No public binary links are active.

## Outstanding owner checks

- Mac mini M4 local build, AUv2 registration and auval, DAW recall and distribution signing.
- App and AUv3 signing/provisioning, real iPhone/iPad and AUv3 discovery in external hosts.
- Physical audio, MIDI, browsers on iPad, desktop DAWs, touch, Q-Links, Move and load limits with the new factory bank. See [checklist](INSTALL-DE.md).
- Cantabile Lite playback and the Live II result relate to previous builds. Live II 0.4.1 supported 6–8 Dual notes in the owner's test with brief peaks above 90% during release overlap. No 0.5.0 hardware pass is claimed.

---

## Historical results before 0.5.0

# Windows standalone pointer fix · local candidate

The original 0.4.0 EXE returned HTTRANSPARENT (-1) for WM_NCHITTEST
over Engine B. Directly sending WM_LBUTTONDOWN had bypassed that check.
The updated `python tests/standalone-win.py <zip>` probes the real window
at client coordinates converted to screen space before sending messages.
With a private test console the extracted fix detached, returned HTCLIENT,
changed parts and algorithms, rolled, dragged Chorus, saved, recalled and
undid. A detached child verified no remaining private console. The GDI
wincheck passed at 1140×710 and 844×511 including chord and focus release.
MSVC Release, virtual --self-test, desktop and native-sysex checks passed.
No physical pointer or audio-device claim. Owner retest pending.

Local FYUB-DX-1-0.4.0-windows-x64-fix1.zip uses the verified Windows
archive, replacing FuubStandalone.exe, INSTALL.md and SHA256SUMS only.
Extracted files verified. Unchanged VST3 validator 47/47. Archive SHA-256
`fe09ab77fa8be6e612f166a6f791a2db697e301cdc501daf193aab88148ca44c`.
This separate Windows candidate does not change the release draft.

# WEB follow-up · recording and MPC Keygroups

Separate from the frozen 0.4.0 archives. Run `node tests/capture.mjs` and
serve the repository root over localhost. Set STUDIO to the Studio URL
and CHROME_BIN to Chrome, then run `python tests/capture.py` with Playwright.
Windows Chrome 159.0.8154.113 passed two real 48 kHz WAV downloads and
an Everything roll in Split mode (boundary 64). A change to Single during
export left the snapshot intact. Python wave, zipfile and ElementTree
verified 44 referenced PCM16 mono WAVs, 44.1 kHz, six seconds each, CRC,
bounds 0–127, one-based XPM roots and no crossings. An initial misplaced
WAV data marker was corrected before publication. Node checked all 128
splits, blend, effects/bypass, bit-exact float capture before PCM conversion
at 44.1/48 kHz, final partial blocks and automatic stop. Local studio,
panel, randomizer, touch and retry browser tests passed (320–1280 px).

[Pages run 51982697849](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51982697849)
deployed e359c8a from 65994ba. On the public HTTPS Studio Chrome 159
passed tests/capture.py with two 48 kHz recordings (28288 and 26496 frames)
and a 44-zone Split ZIP including all sample references and checksums.

Hardware pending. Extract ZIP, copy the folder intact to storage, load
the XPM from the MPC Browser in a blank project and check pitch at
MIDI 60, split boundary, release, velocity, chords and save/reload.
No MPC import or physical tablet test claimed. The owner observed red
CPU and freezes with the native Live II plug-in. This sample workflow
does not run that plug-in. The freeze cause is unconfirmed.

# FUUB DX-1 0.4.0 · release verification

## Software evidence

The release uses existing successful jobs. No build or functional test was
rerun during assembly. Changes since the listed jobs do not alter their
respective build inputs. The engine, Studio, generated randomizer and
native panel match the approved 34da569 tree. The release work after
d202e90 changed documentation only.

| Package | Source and CI run | Artifact ID | Recorded result |
| --- | --- | --- | --- |
| Web | 647dbc7 · [51951356656](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51951356656) | 17913541094 | 23 assets match Pages ce2c587. Extracted ZIP passed Chromium including ten dice and 30 Undo steps. |
| Windows x64 | 5d8b8c8 · [51950046528](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51950046528) | 17912199614 | Standalone, GDI, preset and MIDI checks, extracted VST3 47/47 and embedded editor at two sizes. |
| Linux x64 | d202e90 · [51952026938](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51952026938) | 17912904999 | Standalone, presets, MIDI, embedded X11 view and extracted VST3 47/47. |
| macOS | d202e90 · [51952027001](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51952027001) | 17913891214 | Full macOS-validation archive. Cocoa, VST3 47/47, embedded VST3 and AUv2 auval passed. |
| iOS and iPadOS device | d202e90 · [51952027001](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51952027001) | 17912904880 | Unsigned IPA, arm64 app and embedded AUv3, both version 0.4.0 build 2 and device families 1 and 2. Package checks only. |
| iOS and iPadOS Simulator | d202e90 · [51952027001](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51952027001) | 17914151646 | Extracted arm64 app passed iPhone and iPad Simulator AU state, events and audio probes at 44100 and 48000 Hz. |
| MPC | 647dbc7 · [51951356656](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51951356656) | 17913611254 | ARM32 and ARM64, strict ZIP validation, 19/19 simulated host checks, 25 actions, 64 undo steps and 139/165 recall. |
| Move | f172594 · [51950844148](https://github.com/dzwerg/FUUB-DX-1/actions/runs/51950844148) | 17912872323 | Schwung v2 native and emulated AArch64 load, two slots, both dice, MIDI, stereo, recall, Undo and Panic. |

## Download verification

Draft 498417122 contains eight packages, INSTALL-DE.md and SHA256SUMS.txt.
The outer Actions ZIP digests matched GitHub. All inner packages were
copied byte for byte. Only the macOS, Simulator and Move filenames were
expanded to include 0.4.0. Checked archive paths and integrity, manifests,
Apple executable permissions and target platforms, binary architectures,
desktop checksums where present and all Web files against the Pages tree.
The macOS VST3 contains arm64 and x86_64 slices. The standalone and AUv2
are arm64. Both MPC libraries are present. The Move module references
GLIBC through 2.29, within the 2.31 ceiling.

After upload, all ten GitHub digests matched. A fresh download of each
asset was byte-identical to the local original and all nine entries in the
manifest matched. SHA-256 of SHA256SUMS.txt is
`028efee2cf49a5a8c07ef53bcd957200a3a8428e1a281a31f9ac700a162a5f36`.

With repository write access and an empty destination directory, download
using `gh release download v0.4.0-preview -R dzwerg/FUUB-DX-1 --pattern '*'`.
Verify with `sha256sum -c SHA256SUMS.txt` or `shasum -a 256 -c SHA256SUMS.txt`.
For a single file or PowerShell see [INSTALL-DE.md](INSTALL-DE.md).

## Outstanding physical verification and signing

No physical installation or listening test was performed. Owner checks
cover audio and MIDI devices, iPad Chrome, external DAWs and AUv3 hosts,
iPhone/iPad hardware, MPC pages and polyphony and Move under Schwung.
The IPA requires signing and provisioning of the extension and containing
app. The Mac preview has no distribution notarization. Simulator results
do not establish device behavior. Earlier load measurements below refer
to their recorded revisions and are not new 0.4.0 measurements.

# Browser checks

Run **`node tests/run.mjs`** at the repository root with Node 22+ and Chrome.
Set CHROME to the executable if needed. No npm install. The runner serves
the files on an ephemeral loopback port, uses a disposable headless profile
and exits nonzero on failure. Allow Chrome to launch and listen on loopback.

Each test loads a fresh page with a mono 48 kHz OfflineAudioContext in place
of the device, drives page controls and renders real oscillators and gains.
Stop events fire about 180 ms into a 500 ms render. Samples from 333 ms must
be exactly zero. The RMS readings use 200–500 ms of MIDI 60. The midpoint
must match the sample-wise mean of two different endpoints.

## Original baseline · main 52adac0

On Windows, Node 24.20.0, installed Chrome 159.0.8154.113 in headless mode,
all eight cases passed before any DSP changes. Glass 0.04074, Brass 0.03989
and midpoint 0.02942 RMS. No release failure reproduced. The ninth press
test checks key indicators and stale releases. It does not measure CPU capacity.

Observed gaps for WP02 include no explicit start or retry control, no
visibility or interrupted-context handling, and pointer capture failures
can prevent note-on. Existing pointer cancellation needs regression coverage.

## Listening checklist

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root.
Open [the baseline](http://127.0.0.1:8000/first-sound.html) at low volume.
Log build, OS, browser version, device, route and each result.

- In a fresh tab, play a short A, release, listen for silence, then hold A D G.
- Hold A. Sweep Blend with a pause halfway. At each end vary the corresponding
  depth from zero upward. Listen for changes and clipping.
- Hold eight notes, press a ninth via another input and release the oldest.
  Check the replacement still plays. Release everything.
- Try two fingers on different keys and two inputs on one key. Release in
  both orders, drag outside and cancel. Check lights and sound together.
- Try Escape and All notes off during a chord. Switch tabs, background the
  browser, lock and return. Confirm silence, then play again.
- Repeat on desktop Chrome and physical iPad Chrome over HTTPS when available.
  Record failed starts and retry behaviour. Keep untested combinations pending.

## Preview 002 · WP02

Windows, Node 24.20.0, Chrome 159.0.8154.113. The 30-case run includes the
eight baseline cases, those same eight on Preview 002, plus preview-only
checks. Simulated retry and interruption, hidden page, navigation, shared
notes, two synthetic touch pointers, cancellation and keyboard fallback
passed. Layout checks covered widths 320, 390, 668, 768, 1024 and 1440.
Paired renders verified each slider changes a held C4 after 200 ms.

| Offline check | Result |
| --- | ---: |
| Glass RMS | 0.02942 |
| Midpoint RMS | 0.02125 |
| Brass RMS | 0.02881 |
| Eight held notes, both depths at six, midpoint peak | 0.24368 |

For a real-time check, serve the repository as above, open
[the live monitor](http://127.0.0.1:8000/tests/listen.html) in the foreground
and click Compare once. It taps the master connection with an AnalyserNode
and plays C4 three times. Reload before repeating. The readings depend on
the sample rate and capture window.

On 796028d, local desktop Chrome reached Audio on. At 48 kHz the monitor
measured 0.03140, 0.02289 and 0.03036 RMS respectively, then silence after
each release. Auditioning the three captured master excerpts confirmed
different timbres. Windows system loopback yielded no usable signal.
Physical speaker/headphone output, touch hardware and iPad recovery remain
unverified. The eight-note peak is one test case, not a worst-case bound.

## WP03 · Public preview 002

Pages reports HTTPS enforced and built from gh-pages 4d3f1e1.
For each of index.html, instrument.js and panel.css, curl -fsS against
https://dzwerg.github.io/FUUB-DX-1/ plus filename returned identical bytes
to preview/ at 3a7be3a (cmp, normal TLS validation).
Fresh headless Linux Chrome for Testing 159.0.8154.112 and Chromium
156.0.8078.79 both showed Ready to play after Start, 3/8 with A S D
held and 0/8 after All notes off. Browser automation ignored certificate
errors because the cloud browser rejected the issuer. No new listening
claim. Repeat with normal browser trust and on physical iPad Chrome,
including background, return, restart and release.

Both passed 30/30 locally with CHROME pointing to a temporary wrapper
for node tests/run.mjs (isolated container required --no-sandbox).
Default Chromium startup here fails with SIGABRT due to the sandbox
helper. The runner now reports that signal instead of awaiting a second exit.

## WP08 · Studio 003

Serve the repository root with python -m http.server 8111 --bind 127.0.0.1.
Run node tests/editor.mjs and python tests/studio.py (Python Playwright,
CHROME_BIN selects a Chrome executable). STUDIO overrides the URL.
Linux Chrome 159.0.8154.112 passed the worklet analyser test with a
0.03665 sample peak on one run and zero after release and Panic. No
horizontal overflow at 375, 768 and 1280 px. No physical touch claim.

Compared with Preview 002, blending still takes one drag. Selecting a
different operator and changing tuning takes two control interactions,
copy and undo take one each. Preview 002 exposed none of these three
editing actions. The graph stays visible while selecting an operator.
Part edits apply at note-on. Single uses A. The 32 paths are a logical cap.

Studio 003 at gh-pages f69e2cf passed tests/studio.py using STUDIO=https://dzwerg.github.io/FUUB-DX-1/studio/
and IGNORE_TLS=1 for the cloud Chrome issuer issue. Normal curl HTTPS
validation returned index.html with the same Git blob as work commit 937f105.

## WP09 · Effects and load

node tests/effects.mjs checks full-scale tones, dry bypass, modulation,
room decay and clearing tails at both sample rates. node tests/load.mjs
measures ten seconds of offline Dual synthesis and effects per case
after warmup. CPU is process time divided by rendered duration. Overruns
are 128-frame blocks exceeding their time budget, not audible dropout counts.

| Hz | Dual notes | CPU % | p99 ms | Overruns |
|---|---|---|---|---|
|44100|1|2.4|0.267|0/3446|
|44100|4|8.2|0.722|6/3446|
|44100|8|14.4|0.854|3/3446|
|44100|16|30.7|2.075|15/3446|
|48000|1|2.5|0.249|0/3750|
|48000|4|9.1|0.508|3/3750|
|48000|8|18.1|1.302|8/3750|
|48000|16|32.0|2.492|36/3750|

python tests/playback.py uses the same server as WP08 and Chrome
playbackStats. Run with CHROME_BIN pointing to Chrome for Testing.
The headless output device is virtual. Its latency excludes the physical
speaker path. Cloud contention can affect both measurements.

Chrome 159.0.8154.112 reported 34.9 ms average latency at 44.1 kHz
and 35.0 ms at 48 kHz. Over ten seconds per load (1, 4, 8, 16 Dual
notes) underrun counts were 0/2/10/27 at 44.1 and 0/0/0/0 at 48.
First observed underruns at four Dual notes in the former run.
Repeat before release. No guaranteed device polyphony.

## WP10 · Local memory and MIDI

sh scripts/check.sh includes Node storage, MIDI and SysEx tests. Chrome
159.0.8154.112 tests/studio.py also passed save/load, simulated CC Learn
and MIDI notes through the worklet, single and bank downloads and reimport.
No physical MIDI hardware or commercial banks used. Raw valid VCED and
VMEM test fixtures round-trip byte for byte through decode/encode.
Imported fields now survive unedited Studio re-export. Synthesis remains approximate.

The file reader accepts Yamaha 0x43 single format 0 (155 data bytes)
and bank format 9 (4096 packed bytes), channels 0–15. It checks framing,
bounds, unused bits and the seven-bit checksum. Rates map to exponential
time approximations. Four-stage envelopes, scaling, detune, sensitivity,
pitch envelope, transpose, original names and DX LFO settings are not
recreated by the editor. Imported bytes are preserved. Fresh parts use defaults for unsupported fields.
A DX7 voice cannot store the second part, split, effects, filter/VCA,
converter, MIDI links or blend. Use local slots for the full performance.

## WP11 · Browser release candidate evidence matrix

| Check | Result | Scope |
|---|---|---|
| Classic preview and prototype | 30 passed | Chrome 159, tests/run.mjs |
| Engine, FX, editor, storage, files, MIDI | Passed | sh scripts/check.sh including route regeneration |
| HTTPS Studio | Passed | gh-pages 8c7f508, tests/studio.py with cloud TLS exception above |
| Touch chord, cancellation, suspend and resume | Passed | python tests/touch.py, emulated Chrome 768×1024 |
| Audio output | Nonzero analyser, silent after release and Panic | virtual device, no physical Studio listening claim |
| Real-time playback | Underruns at 44.1 kHz | See WP09, no universal polyphony guarantee |
| Physical iPad Chrome and MIDI | Pending | Test background return and real controllers before device claims |

Studio release notes and guide live in studio/guide.html. Issue #1 remains
open pending physical listening evidence. No native build is part of this RC.

## WP16 · Learn FM

node tests/lessons.mjs checks one audible carrier and five transitions.
Each changes one operator property and produces a different render.
tests/studio.py checks returning to the prior algorithm and undo history.
Lesson mode uses its own editor, Single A and effects bypass. It ignores
learned CC changes and disables memory writes while experimenting.

## Browser render follow-up

Reused validated immutable patches, cached routing, skipped inactive
modulation and avoided remainder operations on most samples. Compare
with the pre-change renderer using a temporary archive of 9b212ab.

```sh
ref=$(mktemp -d)
git archive 9b212ab engine | tar -x -C "$ref"
node tests/equivalence.mjs "$ref"
```

All 64 rate/algorithm cases matched exactly including bend and release.
The 16 Dual note offline CPU estimates changed from 26.3% to 25.5%
at 44.1 kHz and 29.9% to 28.4% at 48 kHz. p99 changed from 1.559 to
2.677 ms and from 1.931 to 1.908 ms respectively. Chrome repeat
underruns at 1/4/8/16 were 0/0/0/10 and 0/0/0/13 with about 35 ms
average latency. The virtual device results vary. Treat maximum-load
reliability as open at both rates.

## DX7 editor round-trip follow-up

Chrome tests/studio.py changes fixture device channel and name, recalculates
the checksum, imports, saves locally, loads and re-exports. Both 163 and
4104 bytes matched exactly with the source bank open. tests/sysex.mjs
also checks that editing OP6 level changes just the corresponding VCED
byte while the source part survives copy and undo. Retention does not
imply sound equivalence. Loading audio is gated until scripts are ready.

Set BROWSER=webkit for the same local tests/studio.py flow with a Playwright
WebKit installation and system libraries. Linux WebKit 26.5 passed including
audio, memory, MIDI simulation and SysEx downloads. This is separate from
the pending iPad test. Chrome also followed the public root link to Studio
and reached Ready after navigation. Wait for navigation before interacting.

Firefox 153.0 also passed with BROWSER=firefox and a PulseAudio null sink.
Without a working audio endpoint resume could stay pending. tests/retry.py
accelerates the eight-second watchdog, stalls one resume and verifies that
a fresh user gesture starts audio. Chrome passed this and tests/touch.py.
WebKit needed locally supplied Debian runtime libraries. Cross-browser
checks used virtual outputs, not acoustic listening tests.

## Windows playback follow-up · 25 December 2026

Windows Chrome 159.0.8154.113 passed tests/studio.py on public 4a983fe
with normal HTTPS trust and the updated local build. Local emulated touch
and stalled-start retry passed. Node 24.20.0 passed all scripts in
scripts/check.sh (PowerShell equivalent, normalized route line endings).
tests/equivalence.mjs with a c9eedba archive passed all 64 algorithm/rate
pairs and both 32-path factory mixes, including steal, bend and release.
The new voice test compares split renders against one continuous attack
through sustain. No change in precision, operator count, effects or budget.

| Sample rate | c9eedba Chrome events in 10 s at 1/4/8/16 Dual | Updated Chrome events in 20 s at 16 Dual | Updated average latency |
|---|---|---|---|
| 44100 | 0/0/0/0 | 0 | 46.5 ms |
| 48000 | 0/0/0/68 | 0 | 46.2 ms |

Set NOTES=16 and DURATION_MS=20000 for the repeat with tests/playback.py.
Both runs use the same local server and Playwright Chrome with chorus
and room enabled. The faster path groups sustained operators with
self-feedback into 128-frame blocks. Multi-operator feedback and moving
envelopes retain sample ordering. The static unity VCA path skips redundant
envelope calculations. Node tests/load.mjs at 16 Dual changed p99 from
1.407 to 1.055 ms at 44100 and 1.754 to 1.555 ms at 48000. Over-budget
blocks changed from 0 to 0 and 4 to 1 respectively. Scheduling varies.
Short, headless runs cannot establish physical dropout-free polyphony.

## Standalone preset exchange

Run `node tests/desktop.mjs /path/to/FuubStandalone` after building.
Windows x64 and Ubuntu WSL passed the Studio → console → Studio test
including Split, fixed tuning, high-pass, 24 dB slope, Vintage, effects
and truncated input rejection. Local Windows Chrome 159 passed the full
Studio, touch and retry flows. tests/studio.py downloads a .fuub, rejects
a truncated copy without changing the current voice, then restores the
original. See the Studio guide for precision and metadata limitations.

## Graphical desktop panel · development build

The shared panel uses all 138 controls. Edit the selected operator by
dragging the ratio or level dial vertically. Choose OP ENV, VCA or FILTER
and drag the envelope nodes. Timing uses a power curve for finer short
segments. The GUI keyboard triggers the local synth. Keep --console for
file commands. Native GUI file selection, DAW and device checks pending.

Build with CMake and X11 development headers on Linux. Run panelcheck,
hostcheck, FuubStandalone --self-test, tests/desktop.mjs and
tests/native-sysex.mjs against the resulting executable. Use --gui-test
for a visible panel with a null device. Run viewhost with the path to
the built Fuub.so on an X display. The optional second argument holds
the view open for screenshots. The harness dlopens the actual module,
creates its controller and editor, provides a Linux run loop and tests
a click on B and an algorithm change while A remains unchanged.

Linux x86_64 passed these checks on Xvfb plus 47/47 SDK validator checks.
The validator reports informational Off text parsing diagnostics. Windows
Zig x64 PE builds passed export checks only. The Cocoa adapter and AU
wrapper need separate Apple CI and visual tests. The first captured
branding overlapped the product name. Updated positions were recaptured
and checked in [standalone](docs/screenshots/Standalone.png) and
[VST3](docs/screenshots/VST3.png). The glyphs use the supplied OFL notice.

Run python tests/panel.py with CHROME_BIN and STUDIO pointing to Chromium and the served studio/ URL. CAPTURE selects the screenshot directory. Reviewed Web, Tablet, Phone and Teacher captures in docs/screenshots alongside Linux Standalone and VST3.

After switching to AudioUnit-UI, local check_project.py, panelcheck and mobilecheck passed. These checks do not compile UIKit. On iOS use Edit sound, pinch to zoom, two fingers to pan, one to edit. Check Presets / values and Done, including blend refresh.

MPC SDK 1.2 Zig 0.17.1 built arm32/64, g++ host_sim passed 19/19. Following artwork adjustment regenerated TUI and Q-Links with --assets-dir pointing at the copied assets. preview_ui reported zero problems and strict extracted archive validation passed. Recreate backgrounds with python native/mpc-art.py (Pillow, Liberation Sans Bold). SDK images are simulated.

Native panelcheck selects all 32 tiles on B, verifies A, undo, close and gesture balance. Linux SDK 47/47, viewhost, null playback, desktop preset and native SysEx checks passed. viewhost with gallery argument holds the loaded plug-in for capture (docs/screenshots/Algorithms.png).

Run panelcheck with a nonexistent temporary directory argument for save confirmation, replacement, load, undo and malformed slot tests. Linux passed and --check-preset reproduced Slot-2.fuub byte for byte. Windows Zig cross-build and VST3 export check passed, Windows runtime pending. Linux SDK 47/47, viewhost, desktop.mjs, native-sysex.mjs and null callback checks passed.

Linux Xvfb standalone --gui-test accepted X11 A D G presses and corresponding releases. Captured the held chord in docs/screenshots/Standalone.png. panelcheck with a temporary bank passed overlapping mouse and typing, repeated key and release tests. SDK validator 47/47, viewhost and Windows cross-build/export checks passed.

Linux panelcheck passed simultaneous touch, shared pitch ownership, slide, cancellation and release. Loaded VST3 and 47 SDK tests passed. CI 51868166106 passed Mac desktop and auval on 867956f. The subsequent native/ui/auhost.mm test opens the extracted component via its Cocoa UI factory and checks rendered accent colors. Await execution before treating this as evidence.

Linux hostcheck passed v1–4 recall, protected and channel-isolated CC mapping, bad link rejection, and boolean display round trips. viewhost used the loaded VST3 editor to map and unlink CC74 on channel 3 to B algorithm. Validator passed 47/47 without prior Off conversion diagnostics. Rechecked VST3 header after fixing missing lowercase glyphs. Physical controller and DAW tests pending.

midicheck passed split messages, running status with MIDI clock, note channel separation, sustain, poly pressure, pitch bend, wheel, Panic and ring overflow recovery. Linux device list empty and unavailable source rejected with 11. Linux null audio, .fuub and SysEx passed. Windows PE cross-build and DLL exports passed. Apple compilation and physical input pending.

midicheck passed CC74 learn on channel 3, B algorithm stepping, wrong channel isolation and unlink. panelcheck passed MIDI/slot switching, target ID 73 and cancellation. Windows cross-build, Linux null callback, SDK 47/47 and loaded VST3 checks passed.

Run portraitcheck with two optional PPM output paths for the actual shared
portrait renderer and algorithm gallery. Linux tests selected B, all 32
tiles and the filter tab. Reviewed portrait images and corrected elongated
LFO knobs and an overflowing algorithm label. docs/screenshots/Portrait*
are software panel captures, not Simulator or device images. Repeated
Linux 47/47, viewhost, panelcheck, hostcheck, midicheck, mobilecheck,
allocation, three-rate reference comparison and 64 edited cases passed.

Run tests/branding.py with ROOT set to the served repository URL. For GitHub Pages set ENTRY to the empty string. Chromium 159 and Playwright WebKit 26.5 passed classic startup, widths, guide, gallery and Studio audio. Chromium also passed touch, retry, all 32 diagrams, gallery undo and Teacher. Final classic footer label change rechecked in Chromium.

Public gh-pages 8c81ccc (Studio 6cbfc2b) matched every tracked studio/
and engine/ file and all three entry assets byte for byte with verified
HTTPS curl. Fresh Chromium 159 branding.py and studio.py passed on Pages
with IGNORE_TLS=1 in automation. Linux package.py checked SHA-256 contents,
null playback and extracted VST3 47/47. New wincheck.exe cross-compiled
to PE32+ with Zig. Windows workflow YAML and bash syntax passed locally.
MSVC execution and actual Windows GDI capture require the Windows runner.

## Feature freeze · public regression on 8c81ccc

Windows Chrome 159.0.8154.113 with normal TLS validation passed
branding.py (ROOT set to the Pages base, ENTRY empty), studio.py,
panel.py, touch.py and retry.py (STUDIO set to the public studio/ URL).
Classic started, Studio produced a nonzero signal and released to zero.
Tested the guide, gallery, all 32 diagrams, envelope gestures, undo,
Teacher and return to B, emulated two-touch cancel and resume, and
timeout recovery. No horizontal overflow at tested widths 320–1280.
Apple 51870145101 completed successfully. Windows 51870145140 passed
47 SDK tests and panelcheck but wincheck exited 3 on B algorithm selection.

## Window regression on 21abb01

MSVC 19.51 locally passed wincheck at 1140×710. Updated client-relative clicks and GDI capture passed there and at 844×511, including B-only edits, chord and focus loss. All local native test targets passed. Inspected Web, Classic, Teacher, gallery, phone, tablet, Windows, AU and both Simulator captures. Simulator content had asymmetric margins. Changed safe area fit and added a centering assertion. Apple metadata passed, runtime rerun pending.

## Verified graphical desktop and MPC packages

Windows 51877053278 passed at 1028×710 and 844×511. Windows MSVC and WSL GCC extracted archives passed virtual playback and 47/47. Linux viewhost loaded the extracted plug-in, edited B and verified MIDI Learn and unlink. Apple 51870145101 passed macOS VST3 47/47, auval, Cocoa capture and both Simulator probes. Verified executable bits, notices and nested VST3 in the Mac ZIP. MPC host simulation passed 19/19. Manual skin generation initially omitted seven PNGs. Copied the assets, corrected the build instructions and reviewed all 11 SDK renders. Extracted MPC ZIP passed strict validation. Hardware tab access after tab six remains unverified. Live Pages 8c81ccc at 16 Dual with effects showed zero underruns in each 20 s Chrome run, mean latency 46.6 ms at 44100 and 46.2 ms at 48000. No physical listening claim.

## Studio input regression

New Chrome tests reproduced collapsed chords when KeyboardEvent.code was empty and a dial gesture that failed to commit after rejected capture. Fixed note IDs and release, plus drag tracking outside the handle. Chrome 159 passed the new tests, touch cancel, restart, Classic, Studio file and MIDI tests, Teacher, open memory widths and operator hit tests for all 32 diagrams at 320 px. Full Node suite except the separate benchmark passed including exact c9eedba sample comparisons. Regenerated routing and native definitions matched. No changes to the DSP or preset format.

## Verified Pages 2a155b9 and extracted VST3 and Simulator binaries

Pages deploy 51878092717 succeeded. HTTPS responses for all 22 assets matched the published Git blobs and 485be95. Both the extracted Web ZIP and public site passed all five Python checks in Chrome 159 including the new keyboard and pointer cases. Extracted Windows VST3 passed tests/winview.cpp at widths 1140 and 798. Standalone --gui-test in a temporary profile verified actual slot confirmation, load and undo. Apple 51877572012 passed AU validation and both Simulator launches from the ZIP, AUv3 factory, resize, 138 controls, events and audio at 44100/48000. No physical tests.

## Final public load test and package checks

Pages 2a155b9 passed all five public tests in Edge 159.0.4402.78 and Chrome 159.0.8154.113. Chrome playback.py with NOTES=16 and DURATION_MS=60000 reported 0 underruns per rate, 46.6 ms mean latency at 44100 and 46.2 ms at 48000. Node load.mjs at 16 Dual measured 0.732 and 0.760 ms p99, 0/3446 and 0/3750 over budget. Run python scripts/package-web.py DESTINATION from the repository root with Git, curl, Playwright and CHROME_BIN set. It matches all 22 assets to live HTTPS and tests a temporary extraction. Run python tests/standalone-win.py PATH_TO_TRUSTED_WINDOWS_ZIP for isolated save and recall. Both passed. Mac archive inspection found CMake default APPL type without a VST3 bundle ID. Locally verified the plist correction for both copies and confirmed macOS 15.5 deployment target. Apple runner verification pending.

## Final extracted desktop and mobile checks

The b29b432 instructions document the macOS 15.5 deployment target and
Linux symbol requirements. Windows MSVC and Ubuntu WSL GCC binaries
with these instructions passed extraction, manifest, null playback,
47/47 VST3, desktop.mjs and native-sysex.mjs again. Both loaded VST3
views passed editing B without changing A and CC74 Learn and unlink.
The Windows harness also destroys and recreates the view at 798 px.

To repeat the standalone GUI test on either system, set USERPROFILE
(Windows) or HOME (Linux) for just the test process to an empty temporary
directory. Start the extracted FuubStandalone with --gui-test. Select B,
advance to algorithm 23 and save slot 1 with confirmation. Advance again,
load slot 1 and save slot 2. Undo and save slot 3. A must remain 5 and B
must read 23, 23 and 24 in the three FUUB1 files. Both Win32 and X11
passed with the final binaries, including clean window closure.

Apple run 51878519156 booted the extracted app in iPhone and iPad
simulators. The direct scroll-layer capture omitted the bounds origin.
Rendering the containing view confirmed symmetric margins with a
complete keyboard and controls. Reviewed all six mobile captures.
The numerical table capture shows the preset and performance controls
without navigation chrome. All 138 editor addresses and the in-process
AUv3 view factory passed. This does not verify physical taps, external
host discovery, or the real output and interruption path.

## Delivery · 26 December 2026

The Mac build is unfinished and excluded. The five packages are Web,
Windows x64, Linux x86-64, MPC ARM32/64 and iOS Simulator arm64.
A final line count caught doubled CR characters in the Windows parameter
list. The packager now preserves the console output and checks the
extracted list against all 138 rows. The new Windows archive passed
47/47, null playback and the isolated graphical slot test. Executable
payloads were unchanged. All five archives passed integrity and payload
checks. The local SHA256SUMS.txt covers those archives and INSTALL-DE.md.
No device installation, hardware verification or merge.

## Randomizer · Studio

Run `node tests/randomizer.mjs` to verify the generated header, scope isolation,
FUUB1 validation, 100 rolls per scope, endpoints and 12 short renders across 44.1/48 kHz. Regenerate after
rule edits with `node native/generate-random.mjs`. Serve the root on 8111 and
run `python tests/randomizer.py` with Playwright and CHROME_BIN. Chrome 159
passed the nine dice at 1280, 768 and 320 px with MIDI links, Split and a
27-step Undo chain. Before full-range randomization, offline peak ranges were 0.00986–0.03972 for the tested
notes. These are sample checks, not a hardware or loudness guarantee.

## Native dice · Windows and Linux

Run panelcheck and portraitcheck, then `node tests/randomizer.mjs path/to/panelcheck`.
108 consecutive rolls matched exactly on MSVC and GCC. Both panels passed
nine hit targets, protected controls and Undo. The extracted Windows VST3
passed tests/winview.cpp at 1140 and 798 px. Linux passed viewhost via X11.
Each host clicked all nine dice and verified all 138 normalized values after
each Undo. Both VST3 validators passed 47/47. Win32 GDI passed in two sizes.
AUv2, iOS and AUv3 share Panel. Portrait mapping and metadata checks alone
do not establish Apple host or physical touch behavior.

## MPC randomizer · SDK 1.2

The Ubuntu host test in tests/mpc-dice.cpp exercised all 24 targets, all
139 prior IDs, old and new state sizes, pending actions on recall, protected
Volume/Mode/Split, 64-step undo and overflow. SDK host_sim passed 19/19.
The initial sweep found a re-save mismatch because reset zeroed fractional
values of inactive command parameters. Reset now clears only active commands.
All 164 parameters restored with identical bytes. GCC retained the upstream
pin-label truncation warning. Zig 0.17.1 built ARM32 and ARM64 on Windows.
Use the Ubuntu dump as documented in native/README.md. Windows host_sim
still fails to build. SDK preview reported zero problems across 11 pages.
Strict validation passed before and after ZIP extraction, including the
bindings for all 25 commands. Physical controls, tab access beyond six and
device performance remain unverified.

Live Studio 86e6fa8 additionally retained DX7 bytes after Everything and Undo.
The extracted Win32 application saved identical FUUB1 values before and after
Everything and Undo. An exploratory 16-note Dual workload rolling Everything
and retriggering one note per second showed 11/1382 Chrome underruns at
44.1/48 kHz over 60 rolls each. DICE=1 now pins the random sequence for repeats.

## Randomizer load investigation

Use `DICE=1 NOTES=16 DURATION_MS=30000 python tests/playback.py` against
the local server on port 8111. Deterministic Everything changes and note
retriggers once per second are a heavier workload than holding a factory
chord. The first seeded 15 s run showed 0/0 at eight Dual notes and
0/485 at 16 Dual notes (44.1/48 kHz). With typed filter state, tuning reuse
and settled envelopes the 30 s run recorded 0/409 at 16. The 48 additional
hybrid cases in tests/equivalence.mjs match the original samples exactly,
including irregular blocks, both converters, slopes and release.

## Revised Everything load

The steady layer uses its own six operator envelopes for articulation.
The moving layer can add filter contour and LFO. Both remain fully editable.
Dedicated LFO rolls always set nonzero depth. All 32 algorithms remain
available and the voice budget is unchanged. The local 60-roll Chrome 159
repeat measured 0 underruns at 44100 (62.13 s) and 2 at 48000 (63.09 s)
with 16 Dual notes. Treat the second result as a residual high-load risk.
384 renders peaked between 0.01141 and 0.03317. The algorithm-only test
also cycles six single-audible-operator cases per part. Windows passed
the native and extracted tests again, including 108 identical seeded rolls.
MPC passed the 24-action test, 19/19 simulator, both ABI builds, skin
previews and strict archive checks with the regenerated header.

## Final randomizer distribution · 26 December

Studio 90568ec, gh-pages 0232646, Pages 51932013162. All 23 live assets
matched Git. Six suites passed from the extracted ZIP and live in Chrome
159.0.8154.113 and live in Edge 159.0.4402.78. Chrome live DICE=1, NOTES=16,
DURATION_MS=60000 returned 0 events at 44100 (63.13 s) and 2 at
48000 (63.07 s). Repeats vary with host load. The local 48 kHz run
recorded two. No physical listening or device performance claim.

Linux rebuilt with matching 108 dice sequences, 47/47 VST3 and embedded
X11 checks. The final MPC layout passed all 11 SDK previews, packaged
touch binding checks and original hardware knob assignments. Both
ABIs passed strict extraction validation. Verified local SHA-256 sums
for Web, Windows, Linux, MPC and INSTALL-DE.md. The previously archived
iOS Simulator build has no dice. Apple runtime checks remain outstanding.

A separate Chrome 159 run starting directly at 48000 with the same 60
seeded rolls and a per-roll playbackStats read reported zero events
over 62.08 s. No individual trigger could be isolated. The two events
in each combined-rate run remain a known high-load limitation.

## Historical musical Everything · comparison with 9c6f160

At 89ad6da, for 1,000 seeded rolls the test
cycles Single A, Split B and Dual at C4 and renders the first 200 ms
at 48 kHz through the effects. It checks finite output, peaks between
0.001 and 1, OP1 tuning, ratio diversity and the spread of brightness.
Brightness here is RMS sample-to-sample change divided by RMS signal,
a level-independent indicator of high-frequency content at a fixed key.

| Measure | Previous | Current |
| --- | ---: | ---: |
| Distinct ratios | 8 | 796 |
| Non-integer ratios out of 12,000 | 1,655 | 4,965 |
| Brightness P10 / median / P90 | .052 / .114 / .234 | .091 / .269 / .506 |
| Minimum / maximum peak | .00890 / .03362 | .00426 / .03771 |

OP1 stays at 1× with a 2–35 ms attack on both parts. Other carriers
can beat or add partials. Modulators reach 12× and level .62. Feedback
reaches .32 on the supporting layer and .46 on the moving layer.
The latter permits deeper filter sweeps and more frequent LFO motion.
Longer secondary envelopes, chorus up to 48% and reverb up to 55%
add space. The static supporting filter and unity VCA remain intact.
The measurements describe the sampled notes and do not rate musical taste.

## Balanced dice · audio comparison against 89ad6da

Run from the root with Node and NumPy on a little-endian host.

```sh
node tests/musical-random.mjs
node scripts/render-dice.mjs > /tmp/dice.f32
python tests/analyze-dice.py < /tmp/dice.f32
```

For a reference run pass the absolute path of the old engine/random.mjs
from a checkout to the renderer and --reference to the analyzer. The
reference uses the same DSP. Each stream contains 1,000 Everything and
1,000 Chaos patches with identical seed schedules. For each patch the
48 kHz Dual render includes the actual effects and bypass, a fresh C3
for 128 ms, then a fresh C4 for 256 ms plus 128 ms after key-up.
The separate JS test also covers Single A and Split B plus all 16
Chaos envelopes. The other eight dice retain their old ranges.

| Audio metric | Everything before → after | Chaos before → after |
| --- | ---: | ---: |
| C4 peak above −60 dBFS | 100 → 100% | 88.5 → 99.4% |
| Median power centroid | 1548 → 361 Hz | 13654 → 1174 Hz |
| Centroid above 4 kHz | 3.8 → 0.3% | 98.7 → 8.3% |
| Majority of power outside harmonic grid | 13.6 → 8.2% | 96 → 44.5% |
| Persistent narrow high peak | 0.1 → 0% | 4.9 → 0.5% |
| Dominant FFT bin changes on octave jump | 98.5 → 99.1% | 64.7 → 92.4% |
| Median late vs early RMS | +1.44 → −0.93 dB | +2.42 → +4.89 dB |
| Median tail vs late RMS | −4.13 → −3.77 dB | −0.04 → −2.22 dB |

The Hann FFT grid allows ±18 Hz around multiples of C3, including
octave-down bass. The narrow peak test looks for a dominant bin above
2 kHz carrying over 25% of power in both halves of the held C4 within
one bin. RMS compares the first and last 2048 held samples and the final
2048 release samples. No clipping or non-finite samples occurred.
These are indicators of brightness, pitch response and whistling.
They cannot classify perceived timbre or establish accurate tuning.

| Shared family | Count | Median centroid Hz | Median late/early dB |
| --- | ---: | ---: | ---: |
| Warm | 123 | 343 | +1.8 |
| Analog | 121 | 315 | −4.7 |
| Bass | 127 | 209 | −0.7 |
| Pad | 125 | 272 | +6.0 |
| Lead/pluck | 126 | 415 | −3.3 |
| Percussion | 126 | 363 | −52.7 |
| Bell | 126 | 1005 | −1.1 |
| Texture | 126 | 1019 | +2.5 |

Everything chooses one family uniformly per patch. Chaos leaves a 1/8
chance per layer for extreme synthesis settings. All Chaos operator,
VCA and filter attacks are at most 500 ms and releases at most 3 s.
Effects can continue ringing after envelope release. Manual controls
and preset import retain the original ranges.

## MPC 0.4.1 Live II hardware test · approved by the owner

The owner reported 80–90% CPU with 2–3 Single notes before optimization.
With 0.4.1, 6–8 Dual notes were playable. Overlapping releases briefly
pushed CPU above 90%, exceeding the original 70% target. The owner
approved this exact build. The new Single limit was not measured in
this report. Different modes prevent inferring a hardware speedup factor.
See [MPC measurements](native/mpc/PERFORMANCE.md).

## WP1 · original bank
Run node tests/factory.mjs and node native/generate-factory.mjs. 128 unique
FUUB1 round trips, ten categories. 384 renders at 44.1 kHz, MIDI 40/60/79,
velocity 112, one second held and one released, including effects. After
individual carrier trims, peak −46.9…−30.6 dBFS and strongest 50 ms RMS
−50.1…−40.9 dBFS. Automated measurements only. No human listening sign-off.

## Release preparation · WP2–4
SDK 1.2 checked 128 XPL presets. Local GCC panel and portrait checks passed,
including factory values from the desktop panel. Schwung v2 local test
selected all 128 and returned to User. Chromium 156 passed factory, Studio,
touch and capture. Full Node stream of 128 Keygroups passed ZIP CRC for
5,641 entries (128 XPM and 5,513 WAV). Browser tested one actual Keygroup.
node tests/lessons.mjs checked 123 A/B pairs at 44.1 kHz including release.
python tests/academy.py passed all pages, mobile width, audio, language,
progress and return to the original Split sound. No physical device test.
