# Build queue

The browser target is **31 December 2026**. [Issue #1](https://github.com/dzwerg/FUUB-DX-1/issues/1) defines the first playable preview. The later instrument can evolve independently of that date. Each checkbox needs test evidence. Follow AGENTS.md.

## WEB Studio 0.5.1

- [x] WP1 First-note audio, resume, rapid taps and Panic (tests/web-play.py).
- [x] WP2 Dial focus, chord editing and explicit number entry (web-play, panel, studio).
- [x] WP3 Fit normal desktop view including keys at 1920×1200, 1920×1080, 1440×900 and 1366×768 at 100% and 125%, including fullscreen (tests/web-fit.py).
- [x] Verify deployed Studio 0.5.1 (gh-pages 296f290, HTTPS file comparison and live Chromium tests).

## Windows standalone follow-up

- [x] Reproduce the ignored mouse clicks, correct hit testing and release the private console. Test an extracted Windows candidate locally.
- [ ] Owner check under desktop scaling with real mouse and audio.

## WEB follow-up · REC WAV and Export to MPC

- [x] Record Studio output and export the current instrument as an MPC Keygroup with WAV samples. Verify software downloads locally.
- [x] Publish tested Pages files and verify hosted downloads (e359c8a).
- [ ] Owner hardware check on Live II, independent of the native plug-in.

## Approved freeze exception · Randomizer

- [x] Studio and public Pages, scoped Undo, offline signal tests and Web archive.
- [x] Shared panel, Windows and Linux standalone and VST3 software checks.
- [x] MPC touch mapping, host simulation and ARM32/ARM64 package verification.
- [x] Verify existing Apple 0.4.0 CI results. Local hardware checks remain separate.

## Playable browser preview

- [x] WP00 · Record the public [BX1 evidence and uncertainties](BX1.md). Preserve the initial eight-note browser experiment.
- [x] WP01 · Establish a repeatable baseline. Serve first-sound.html locally. Add dependency-light tests for both layers, nonzero output, note release, voice stealing, lost focus and Panic. Document one test command and a browser listening checklist. Record current failures before changing DSP.
- [x] WP02 · Make the preview usable on desktop and tablet. Add a visible audio start and retry path, pointer cancellation, multi-touch and reliable key release. Verify A, B and blend audibly differ. Keep master output conservative. Add a responsive entry page and a short first-play guide.
- [x] WP03 · Publish the tested preview over HTTPS using an authorized project destination. Link it from the README. Check a fresh visit, desktop Chrome and Chrome on an actual iPad, including audio after backgrounding. Record evidence or mark missing hardware checks pending. Update issue #1.

## Instrument development

- [x] WP04 · Define the shared DSP and patch interfaces. Compare an original implementation with licensed FM cores including Dexed. Document redistribution, resource use and platform trade-offs. Keep a working browser build.
- [x] WP05 · Implement one six-operator voice with independent frequency ratios, fixed frequency, levels, feedback and envelopes. Add verified routing diagrams for 32 algorithms. Test carriers, modulators, feedback stability and envelope timing.
- [x] WP06 · Add two separately editable parts, Single, Dual and Split. Start with a shared 32-path budget and 16 layered notes. Test repeated notes, split boundaries, sustain, stealing, pitch bend, velocity, poly pressure and Panic.
- [x] WP07 · Add independent high-pass and 12/24 dB low-pass filters per voice, resonance, VCA, filter and amplitude envelopes, LFO and Modern/Vintage paths. Follow the audio checks in BX1.md.
- [x] WP08 · Simplify editing. Always show the two part selectors, blend, active algorithm and six selectable operators. Show detail for the selected operator only. Add copy A/B, undo, filter controls and keyboard toggle. Test that changing A leaves B untouched and compare the number of actions for common edits.
- [x] WP09 · Add chorus and reverb with bypass, tail handling and level checks. Delay is an optional FUUB extension. Measure latency, CPU and dropout thresholds at 44.1 and 48 kHz under sustained load.
- [x] WP10 · Add versioned local patches, MIDI Learn and DX7 SysEx import/export. Test single and bank fixtures, invalid checksums, bounds and round trips. Clearly identify settings the legacy format cannot store.
- [x] WP11 · Browser release candidate. Run the evidence matrix, publish measured limitations, user guide and release notes. Keep the 31 December preview distinct from the full instrument.

## Platform ports · feature freeze

- [x] WP12 · 0.4.0 Windows and Linux x64 and macOS desktop packages verified. Each includes Standalone and VST3. All three validators passed 47/47.
- [x] WP13 · macOS AUv2 bundled with the embedded VST3. Extracted component passed auval. Distribution signing and notarization pending.
- [x] WP14 · ARM32/ARM64 MPC ZIP verified. Simulator passed 19/19 and the extracted ZIP passed strict SDK checks.
- [x] WP15 · iPhone and iPad Simulator probes passed at 44.1/48 kHz with AUv3. Unsigned arm64 IPA verified separately. Provisioning and device tests pending.
- [x] Move · Schwung v2 sound generator verified natively and under AArch64 emulation.

- [x] WP16 · Studio Teacher covers one carrier and five transitions, restoring free play.

## 0.4.0 draft delivery

- [x] Match the eight CI payloads to their artifact digests and version 0.4.0. Preserve 34da569 sound and randomizers.
- [x] Collect the tested downloads in draft 498417122. Keep the device IPA and Simulator ZIP distinct.
- [x] Download all ten draft assets and verify byte equality, GitHub digests and all nine entries of SHA256SUMS.txt. See [0.4.0 evidence](TESTING.md).
- [ ] Owner verification on physical audio, MIDI, DAWs, Apple devices, MPC and Move. Sign both iOS targets before hardware use.

## Earlier release follow-up

- [x] Verify public Pages 2a155b9 over HTTPS, including Classic, Studio, guide, all 32 diagrams, Teacher, touch, retry, presets and DX7 metadata.
- [x] Repeat full 16-note Dual stress at both rates, preserving DSP samples. See [measurements](TESTING.md).
- [x] Exercise the real Windows panel at constrained sizes. Verify graphical [desktop archives](native/INSTALL.md), MIDI and preset exchange.
- [x] Review all 11 MPC SDK renders and validate unpacked payload and both binaries.
- [x] Verify the [Simulator archive](native/ios/INSTALL.md) in CI 51877572012.
- [x] Review parent-layer captures including keyboard and preset screens. Offscreen numeric captures exclude navigation chrome.
- [ ] Record physical hardware, iPad Chrome and DAW evidence from the owner. No merge or public binary release.

## First public release · owner request
- [x] WP1 Original 128-voice factory library and rendered audio checks
- [x] WP2 Factory and user navigation across platforms
- [x] WP3 Studio header, MIDI selection, WAV and MPC pack exports
- [x] WP4 Trilingual interactive FM Academy · quality-led length
- [x] WP5 Completion-only satire 399–400
- [x] WP6 Software verification, public Web deployment a165f51 and private 0.5.0 draft 498417122. All 11 assets downloaded and verified. See [evidence](TESTING.md).
- [ ] Owner approval before publication. Mac mini M4 compilation, signing and physical checks remain separate.
