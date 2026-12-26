# Build queue

The browser target is **31 December 2026**. [Issue #1](https://github.com/dzwerg/FUUB-DX-1/issues/1) defines the first playable preview. The later instrument can evolve independently of that date. Each checkbox needs test evidence. Follow AGENTS.md.

## Approved freeze exception · Randomizer

- [x] Studio and public Pages, scoped Undo, offline signal tests and Web archive.
- [x] Shared panel, Windows and Linux standalone and VST3 software checks.
- [x] MPC touch mapping, host simulation and ARM32/ARM64 package verification.
- [ ] Local Apple build and host verification by owner. No Apple CI.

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

- [ ] WP12 · Windows x64 and Linux x86-64 on WSL passed graphical VST3 and standalone extraction, 47/47 SDK checks, MIDI Learn and state v1–4. Physical DAW and output pending. Mac build unfinished.
- [ ] WP13 · Mac build unfinished. The owner plans the WP12 macOS Standalone and VST3 builds and WP13 AUv2 locally on the Mac mini M4 on 27 December 2026, without CI. Other packages proceed independently.
- [ ] WP14 · Both MPC ARM builds verified with the 11-page layout, 139 controls and strict ZIP checks. Live II installation, tab access and polyphony still pending.
- [ ] WP15 · iPhone and iPad Simulator passed state, editor mapping and render tests. AUv3 in-process factory and extracted app passed at two rates. Reviewed parent-layer captures from run 51878519156. A signed device build, external host and hardware checks remain pending.
- [x] WP16 · Studio Teacher covers one carrier and five transitions, restoring free play.

## Release follow-up

- [x] Verify public Pages 2a155b9 over HTTPS, including Classic, Studio, guide, all 32 diagrams, Teacher, touch, retry, presets and DX7 metadata.
- [x] Repeat full 16-note Dual stress at both rates, preserving DSP samples. See [measurements](TESTING.md).
- [x] Exercise the real Windows panel at constrained sizes. Verify graphical [desktop archives](native/INSTALL.md), MIDI and preset exchange.
- [x] Review all 11 MPC SDK renders and validate unpacked payload and both binaries.
- [x] Verify the [Simulator archive](native/ios/INSTALL.md) in CI 51877572012.
- [x] Review parent-layer captures including keyboard and preset screens. Offscreen numeric captures exclude navigation chrome.
- [ ] Record physical hardware, iPad Chrome and DAW evidence from the owner. No merge or public binary release.
