# FUUB DX-1 | Resume here

**WP01–02 complete · work/wp01 · PR #2**. Continue on this branch. No merge authorization. Owner approved public GitHub Pages for the tested preview.

**Done** — Original first-sound.html unchanged. Responsive preview/ with visible start and retry, independent inputs, interruption recovery and conservative gain. README first-play guide. TESTING.md records offline and real-time evidence and remaining limits.

**Evidence** — node tests/run.mjs passed 30/30 on Windows Chrome 159.0.8154.113 and Node 24.20.0. Live Chrome at 48 kHz on build 796028d measured 0.03140/0.02289/0.03036 RMS for A/midpoint/B. Captured master samples sounded different and release reached silence. Windows loopback was inconclusive. No iPad test.

**WP03 complete with pending device checks** — See TESTING.md for live URL, curl/cmp, fresh desktop automation and 30/30 tests. Browser trust and iPad listening pending. Keep #1 open.

**WP04 complete · work/wp01** — ENGINE.md compares licensing and defines original JS API. node tests/patch.mjs passed. Preview unchanged. No performance measurements or native port yet.

**WP05 complete · work/wp01** — Original reference voice and ROUTES.md. ENGINE.md commands passed for patch, voice, all 32 external graph comparisons and diagram regeneration. Chrome wrapper as in TESTING.md passed 30/30. No hardware equivalence or integration claim.

**WP06 complete · work/wp01** — ENGINE.md includes part and controller API. node tests/patch.mjs, node tests/voice.mjs and node tests/instrument.mjs pass. No device performance claim or preview wiring. PR #2 stays open.

**WP07 complete · work/wp01** — ENGINE.md documents hybrid API, slope and converter results, and release cap. Node tests filter, hybrid, instrument, patch and voice all passed. Preview 002 is unchanged and does not expose this reference engine. Hardware and real-time load tests pending.

**WP08 complete locally · work/wp01** — Studio 003 uses AudioWorklet, per-part editing and live blend. node tests/editor.mjs, node tests/instrument.mjs and Chrome tests/studio.py passed (TESTING.md). Physical touch and performance pending.

**WP09 complete · work/wp01** — Studio 003 published f69e2cf, verified Chrome and curl. Effects, bypass, tail clearing, load probes added. Node suites and 30 Chrome tests plus tests/studio.py passed. See TESTING.md for underruns at 44.1 kHz, repeat before WP11. Physical output still unverified.

**WP10 complete locally · work/wp01** — 16 versioned slots, MIDI note and CC Learn support, single/bank file conversion. CHROME wrapper sh scripts/check.sh returned 40 PASS lines and Chrome tests/studio.py passed with mock MIDI and both file sizes. See TESTING.md for lossy mapping. Physical MIDI and iPad pending.

**WP11 browser RC · work/wp01** — Studio 8c7f508 passed live tests/studio.py. Guide, focus fix and touch tests added. See TESTING.md matrix. Physical iPad, hardware MIDI and 44.1 kHz underruns remain open.

**WP12 WIP · work/wp01** — Live guide verified via curl/cmp. Initial Linux VST3 built and SDK validator 47/47. native/README.md records commands, limits and three-rate offline parity. Build tools in this container use PYTHONPATH=/tmp/buildtools and prepend /tmp/buildtools/bin to PATH.
**Next** — Add standalone audio callback, exercise host state and automation, document unavailable platforms. No physical device or DAW claim. Full native parity remains open.

**WP12 Linux checkpoint** — Native simulated offline host, recall, automation, parity and standalone null callback pass. Official validator still passes. No Windows/macOS target hosts available. WP13 and WP15 require Apple SDKs, signing and real Apple validation. No Xcode here.
**Next WP14** — inMusic SDK 1.2 MIT at /tmp/mpcsdk, revision 0e1866d2bb7d7527b4a1bde532aa754516bd0544. Implement an adapter and cross-build ARM32/64, no Live II performance claims. Continue independent WP16 lessons after platform checks.

**WP14 WIP and WP16 local · work/wp01** — SDK 1.2 MPC adapter passed 19 host-sim checks, cross-build in /tmp/mpclog (Zig 0.17.1). Live II unavailable. Six interactive lesson steps passed tests/lessons.mjs and Chrome tests/studio.py including restoration and undo.

**Platform checkpoint · work/wp01** — Linux build still configures with opt-in AUv2 metadata. No Apple validation. MPC ARM32/64 built using Zig 0.17.1 and SDK package validation returned 0 errors and 0 warnings. Live II testing pending. Lessons published at gh-pages 251ec14, curl/cmp and live Chrome tests/studio.py passed with cloud TLS exception.

**WP15 source checkpoint · work/wp01** — mobilecheck C++ and python native/ios/check_project.py passed for mobile render and metadata. No Apple compile, signing or device tests. native/README.md documents XcodeGen validation. WP12–15 remain open. No merge.

**Browser follow-up · work/wp01** — 64 rate/algorithm comparisons identical, CPU and Chrome results in TESTING.md. Underruns remain at 16 Dual notes in both rates on repeat. No guaranteed hardware throughput.

**Native follow-up · work/wp01** — Pages 68e6681 passed curl/cmp and live Chrome. Native allocation, hostcheck, mobilecheck, standalone null device and three-rate parity passed. VST3 validator 47/47, MPC rebuild 0 warnings/errors and host sim 19/19. See native/README.md. 16-note Dual stress underruns remain at both rates.
**Next** — Attempt Windows cross-compilation and check artifacts. No Windows host here. Continue independent work on native editing and browser reliability. Apple builds and physical devices pending. No merge.

**Browser entry checkpoint · work/wp01** — Classic preview gains a direct Studio link. CHROME wrapper sh scripts/check.sh passed 41 checks including 30 browser cases. Publication script stages both tested surfaces. Windows cross-build in progress, no host results yet.
**Next** — Verify root-to-Studio navigation after publication and inspect Windows x64 cross-build logs and VST3 exports. Keep physical checks pending.

**Windows cross-build · work/wp01** — native/windows.sh produced PE32+ standalone and VST3 with three expected exports. Native Windows runtime and macOS not verified. Classic root link deployed on gh-pages 6ded4c0.
**Next** — Verify live entry and improve lossless DX7 re-export from the Studio editor. Keep raw metadata with local part edits and test bank round trips.
