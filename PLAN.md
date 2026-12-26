# Build queue

The browser target is **31 December 2026**. [Issue #1](https://github.com/dzwerg/FUUB-DX-1/issues/1) defines the first playable preview. The later instrument can evolve independently of that date. Each checkbox needs test evidence. Follow AGENTS.md.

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

## Platform ports

- [ ] WP12 · Graphical editor in progress. Apple Silicon, Windows x64 and Ubuntu WSL archives passed 47/47 each, 138 controls, simulated hosts and null playback passed, physical DAW pending ([Linux validation](native/README.md)). VST3 and desktop standalone. Build and validate on Windows, macOS and Linux. Verify host state recall, automation, offline render and sample-rate changes.
- [ ] WP13 · Wrapper compiled with C++23, testing embedded VST3 and auval. macOS Audio Unit. Run validation and host tests on Apple Silicon.
- [ ] WP14 · ARM32 and ARM64 installation ZIP validated, 139 controls and host simulation passed, Live II measurements pending. MPC Standalone. Inspect the current SDK and licenses. Build for supported targets and measure polyphony on Live II before advertising it.
- [ ] WP15 · App and embedded extension compiled on arm64 Simulator with Xcode 16.4. Simulator checks passed for audio and state, physical devices pending. i-DX1 for iPad and iPhone. Validate standalone and AUv3, touch, interruptions and host recall on each target.
- [x] WP16 · Browser FM lessons. Start with a single carrier and add one audible change per step. Preserve free-play edits across mode changes. Follow the analogBEAST teaching approach.

## Release follow-up

- [x] Recheck public metadata retention and retry, preserve samples and repeat the 16-note Dual stress test on Windows at both rates. See [measurements](TESTING.md).
- [ ] Verify updated Pages assets, native controls, desktop packages, MPC staging and platform-specific validation before declaring release readiness.
- [x] Package Windows x64 and Linux x86_64 development previews, then verify the extracted binaries and bundled notices. See [desktop instructions](native/INSTALL.md).
- [x] Verify .fuub preset exchange from Studio to both Windows and Linux standalone and back, including malformed file rejection.
- [x] Verify public Studio exchange on gh-pages d63fc4c and compare native DX7 single and bank dumps byte-for-byte on Windows and Linux.

Studio and Teacher now include routed operator graphs, draggable dials and interactive envelopes in the desktop instrument palette. Chromium layout checks cover 320–1360 px. Physical tablet testing remains pending.

WP15 now has a shared UIKit instrument view for standalone editing and AUv3. Presets and numeric controls remain accessible separately. Simulator rebuild and host UI validation pending.

WP14 skin now distinguishes A and B on MPC with mint and orange rails and keeps all 139 control assignments. Live II testing pending. WP13 auval passed on the pre-GUI registration fix, GUI rebuild under investigation.

WP12/15 Apple GUI link fixes submitted after run 51867302048. CI now retains offscreen UIKit panel captures when simulator probes succeed.

WP16 Teacher now cues the audible change and restores the previous envelope tab. Chromium checks cover transitions through all six lessons and return to engine B.

WP12 native routing browser now supports direct graphical selection from 32 tiles. Shared by desktop and UIKit panel code. Linux VST3 view verified.

WP12 standalone panel offers 16 persistent FUUB1 slots with confirmation, validated load and undo. Plug-ins retain host-managed state.

WP12 standalone now plays polyphonic computer keys alongside mouse input. The Linux view was checked using a held three-key chord. macOS and Windows keyboard runtime tests remain open.

WP13 macOS desktop and auval passed on 867956f in CI 51868166106. New AU Cocoa editor probe and WP15 multi-touch handling await Apple validation.

WP12 VST3 MIDI Learn implemented for IMidiLearn hosts. Channel-specific links in optional v4 state, v3 written without mappings. Standalone hardware MIDI remains open.

WP15 CI 51868166106 compiled the GUI app and extension, but simulator install rejected a missing extension display name. Added CFBundleDisplayName with source and built-plist checks. Repeat install and capture tests.

WP12 standalone --midi-list and --midi INDEX select an optional OS MIDI source. Linux raw MIDI, Windows WinMM and macOS CoreMIDI adapters added. Hardware tests pending.

WP12 standalone now offers session MIDI Learn with a selected MIDI port. CC1, bank, sustain and channel mode remain reserved.

WP15 iOS portrait uses a reflowed panel with a four-column routing browser. Landscape retains desktop geometry. Software captures reviewed, UIKit runtime still pending.

Studio now includes a responsive 32-diagram browser with keyboard-accessible tile selection. Classic preview and player guide share FYUB branding. Chromium and WebKit checks passed.

Public Pages 8c81ccc verified, including all delivered assets and Chromium startup. Current Linux archive passed post-extract validation. Windows CI now includes a Win32 instrument capture and extracted build checks, awaiting execution.
