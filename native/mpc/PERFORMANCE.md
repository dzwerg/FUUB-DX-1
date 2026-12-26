# FUUB DX-1 MPC 0.4.1 · Live II test candidate

Baseline is 0.4.0 at cc3c2ff. Both ABIs ship together as
`fuub-dx-1-0.4.1-mpc.zip`. SHA-256
`e34e1ba34b317ea26368ca3b18a62b826c92d5182feb72f4b01718fe44d59e66`.
No device measurement or installation. The reported 80–90% at two to three
notes is the owner's observation. Neither desktop times nor emulation
predict an MPC CPU percentage.

## Where the time went

GCC 14.2 -O2 -pg with PROFILE_BASE on x86-64 recorded 14,950,400 calls
to Layer::render. It accounted for 85.6% of sampled self time, the driver
including note scanning for 9.0% and Effects::process for 0.9%. Dynamic
libm costs are incompletely attributed by gprof. The stage timings below
include them. The original loop scanned 32 notes per sample, scanned
modulator and carrier masks, evaluated six sine functions per layer,
and recalculated moving filter tuning per voice.

Single already assigned mask 1, with no B render. Mode changes leave
existing notes on their original paths until release. The MPC renderer
retains that behavior, the 32-path budget, chronological stealing, FIFO
note-offs, sustain, pressure and bend. Each layer stops at the earlier
of VCA release completion and its original longest operator release.
The note slot becomes free after the last such layer. This can change
which voice gets stolen under saturation by freeing silent voices first.
Shared chorus and reverb still process silence for their tails.

[dxsloop 42ed8e5](https://github.com/zvenson/dxsloop/blob/42ed8e5/firmware/src/dx7_core.c)
uses 32-sample blocks, Q24 phase and interpolated tables on an integer
target. [Dexed 7e7478a](https://github.com/asb2m10/dexed/blob/7e7478a/source/msfa/fm_op_kernel.cc)
uses per-operator buses, gain ramps and conditional NEON code. These were
design references only. No source, tables, assets or presets imported
from GPL-3.0-only sloopDX or Dexed's Apache-2.0 MSFA kernel.

The local Block.hpp uses existing FUUB patch, curve, layer and effect
types. It splits at MIDI offsets and 64 frames, with instance-owned
scratch space. Only feed-forward operators use a 2048-entry double sine
table plus cubic residual. Feedback paths retain libm sine, original
envelope arithmetic and phase multiply-add order. Pre-rounding the pitch
increment caused relative RMS error 0.279 at extreme feedback in an early
SDK compiler trial and was removed. Filter sweeps reuse coefficients
only within one block for matching age, release, cutoff, contour and LFO.
Filter histories stay independent. No rate reduction or 24 kHz trial
pending evidence that full-rate processing is insufficient on hardware.

## Incremental measurements

Xeon Platinum 8573C, Linux x86-64, Zig C++ 0.17.1 -O2, pinned CPU 2.
Median of five executions in ms per second of 48 kHz mono audio.
16 Single or 8 Dual notes start together, bend and pressure change,
key release at 0.5 s, pedal up at frame 25280. Moving adds HP, steep LP,
resonance, contour, LFO, 1.5 s operator releases and both effects.
The sweep cache benefits synchronized chords most. Staggered voices
may calculate every coefficient independently.

| Cumulative stage | Single | Dual | Moving Single | Moving Dual | Max absolute delta vs 0 |
|---|---:|---:|---:|---:|---:|
| 0 shared Synth |131.95|126.98|205.17|187.67|0|
| 1 block scheduling |121.46|121.15|197.89|189.04|0|
| 2 stop silent releases |119.79|121.88|179.95|169.74|0|
| 3 envelope buffers and unrolled operators |115.97|154.74|156.02|172.63|0|
| 4 specialize 32 routes |63.66|69.16|104.25|144.99|0|
| 5 sine lookup |39.53|40.47|77.87|121.52|3.73e-9|
| 6 static filter reciprocals |36.75|36.95|87.03|94.35|3.73e-9|
| 7 shared sweep coefficients |36.01|36.53|51.17|69.59|3.73e-9|
| 8 nonrecursive envelope slopes |36.51|36.30|59.59|57.23|3.73e-9|

Final speedups 3.61×, 3.50×, 3.44× and 3.28×. Maximum final RMS
difference 2.98e-11. Timings fluctuate on a shared machine. Another
-O2 run gave 37.13/38.43/48.16/46.64 ms. Small changes and individual
regressions should not be read as consistent gains. -O3 gave
37.39/48.00/44.09/63.97 ms and disabling loop and SLP vectorization
gave 37.52/38.13/45.39/48.05 ms in separate runs with the same peak
errors. Kept SDK -O2 and automatic SIMD without fast-math. Assembly
inspection confirmed ARM64 vector double and float multiplies, ARM32
NEON stores. ARMv7 NEON lacks packed double arithmetic. No hand-coded
float conversion in recursive paths. SDK targets Cortex-A17 hard float
and Cortex-A55.

Isolated 440 Hz, 44.1 kHz Q24 phase-only trial over 50 one-second runs
retained double sine. Time decreased from 1.246 to 1.190 ms without
feedback and 1.584 to 1.429 ms with feedback 0.9. RMS errors were
0.00186 and 0.941. Rejected for compatibility.

## Verification and reproduction

Use the SDK commit pinned in native/build-mpc.sh. Run from repo root
with SDK, PROJECT (printed temp directory plus /Fuub), and CXX set.

```sh
sh native/build-mpc.sh "$SDK"
python native/package-mpc.py "$SDK" "$PROJECT" /tmp/mpc-out
"$CXX" -std=c++17 -O2 -Inative tests/mpc-performance.cpp -o /tmp/perf-mpc
taskset -c 2 /tmp/perf-mpc
"$CXX" -std=c++17 -O2 -Inative tests/mpc-routing.cpp -o /tmp/routes-mpc
/tmp/routes-mpc
"$CXX" -std=c++17 -O2 tests/mpc-phase.cpp -o /tmp/phase-mpc
/tmp/phase-mpc
g++ -std=c++17 -Inative -I"$SDK/framework" tests/mpc-dice.cpp -o /tmp/dice-mpc
/tmp/dice-mpc
g++ -std=c++17 -O2 -pg -DPROFILE_BASE -Inative tests/mpc-performance.cpp -o /tmp/base-mpc
(cd /tmp && ./base-mpc && gprof -p base-mpc)
```

For Zig use `zig c++` in place of `"$CXX"`. Benchmark columns give moving
flag, notes, stage, milliseconds, peak and RMS difference. For ARM build
the routing test and SDK tools/host-sim/host_sim.cpp with Zig -O2 and
`-target arm-linux-gnueabihf.2.31 -mcpu=cortex_a17` or
`-target aarch64-linux-gnu.2.31 -mcpu=cortex_a55`, adding SDK framework
include path. Run matching host and extracted .so under qemu-arm or
qemu-aarch64 with -L pointing to the matching Debian trixie libc6 root.

* SDK strict validation before and after archive extraction passed.
  Identical full parameter dump except version 40 → 41, UID FbD1.
  25 dice actions, 64 undo steps, protected controls and 139/165 recall passed.
* host_sim test --notes 60,64,67 passed 19/19 native and ARM32. ARM64
  passed 18 with one emulated timing warning (55.5% average), zero failures.
* host_sim render --seconds 1.2 --24bit --set Mode=Single or Dual,
  44.1 kHz, 128 frames, 16 or 8 notes starting at MIDI 40 in semitone
  steps, 10 ms stagger, velocity 105, duration 0.5 s each. All six
  old/new WAV pairs were byte-identical including release. Peak/RMS
  Single −20.3/−34.4 dBFS, Dual −17.8/−33.4 dBFS. QEMU 10 guest
  render elapsed ratios old/new were 2.60×/2.03× on ARM32 and
  2.33×/2.92× on ARM64. Single runs include emulator overhead.
* 96 routing cases across 44.1/48/96 kHz, maximum feedback, high ratios,
  fixed Hz, Vintage, Split, nonuniform blocks, note reuse, sustain, bend,
  panic and stealing passed. Peak delta ARM32 2.33e-9, ARM64 7.45e-9.
  GCC AddressSanitizer and UndefinedBehaviorSanitizer passed.

## Live II check pending

Back up the previous folder and use the combined package as described in
README.md. Compare the same project and preset at low volume. Record OS,
buffer, idle load, held peak and release peak for 1, 3, 8 and 16 Single
notes and 1, 3 and 8 Dual notes. Repeat with staggered notes, sustained
chords, moving filters, FX and overlapping releases. Check dropouts,
pitch bend, preset recall and panic. Target below 70% including release
with no audible glitches. No hardware sign-off yet.
