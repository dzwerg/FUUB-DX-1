# WP04 · Browser engine decision

Use original JavaScript for the reference renderer. Keep preview/ independent
until the replacement passes the listening and input checks. No external
code, tables or banks imported. Project distribution terms still need owner
review before a release. Original code avoids bundling a runtime or compiler
but needs its own routing and timbre verification and a later native port.

| Alternative reviewed | Redistribution review | Resource and platform implications |
| --- | --- | --- |
| [Dexed](https://github.com/asb2m10/dexed/tree/6b85c8e3f81e461b32372007660156bf88479ed8) | GPLv3 project. Distribution of a combined derivative requires compatible licensing, notices and corresponding source under GPL terms. The Apache header in source/msfa/fm_core.cc alone cannot clear the whole dependency tree. | Mature desktop editor and engine. A browser port would need to isolate DSP from JUCE and budget for WebAssembly startup, memory and audio buffer transfer. |
| [Google Music Synthesizer for Android](https://github.com/google/music-synthesizer-for-android/tree/f67d41d313b7dc85f6fb99e79e515cc9d208cfff) | Apache 2.0 in COPYING and app/src/main/jni/fm_core.cc. Retain license, applicable notices and attribution, mark modifications and audit dependencies before use. | Native C++ potentially reusable across ports. Check block sizes, platform optimizations and table initialization before adapting to browser render quanta. |

Six oscillators at 32 paths and 48 kHz imply 9,216,000 operator steps/s
before effects. A 128-frame quantum allows 2.67 ms for the entire graph.
These are budgets. WP09 must measure CPU and dropouts on actual devices.

## One part and one path

Run `node tests/patch.mjs`. Pass JSON through `snapshot` in engine/patch.mjs
before scheduling. Version 1 has algorithm 1–32, feedback 0–1 and six
operators ordered OP1 through OP6. Frequency is a multiplier (0.001–64)
or fixed Hz (0.001–20000). Level and sustain are linear 0–1. Attack,
decay and release are linear segments in seconds (0–60). No DX7 file
compatibility implied. Unknown properties are discarded.

WP05 implements `createVoice(patch, noteHz, sampleRate)` with private
phase, feedback and envelope state. `render(float32Array)` overwrites
one mono block, preserving state across arbitrary block sizes without
per-sample allocation. Schedule events by splitting blocks at sample
offsets. `release()` starts once from current levels. `done` means all
future samples are zero. Mix and gain staging belong to the caller.

## WP05 · Reference voice

[32 routing diagrams](ROUTES.md) are generated from the same paths used
by engine/voice.mjs. To independently check inputs, carriers and feedback
endpoints, download Google's Apache 2.0 reference outside the checkout.

```sh
curl -fsS https://raw.githubusercontent.com/google/music-synthesizer-for-android/f67d41d313b7dc85f6fb99e79e515cc9d208cfff/app/src/main/jni/fm_core.cc -o /tmp/fuub-reference.cc
node scripts/routes.mjs /tmp/fuub-reference.cc > /tmp/fuub-routes.md && cmp ROUTES.md /tmp/fuub-routes.md
node tests/patch.mjs && node tests/voice.mjs
```

The renderer sums modulator outputs in cycles, uses one previous sample
for feedback and averages carriers. Frequencies above Nyquist alias.
This checks topology only. The linear envelope and modulation scales
are FUUB choices. The public preview still uses its original signal path.

## WP06 · Instrument API

Run `node tests/instrument.mjs`. Construct `instrument(a,b,sampleRate)`.
Read or replace a snapshot with `part('A', patch)` or `part('B', patch)`.
Use `configure(mode, splitKey)` for future notes. Single uses A, Dual
adds A and B, Split uses B at and above the boundary (default MIDI 60).
The oldest whole note including its release tails is evicted first.
The 32-path cap is a logical allocation limit, not measured throughput.

Retain the unique handle from `on(key, velocity)` for `off(handle)`
and `pressure(handle, value)`. Map MIDI zero velocity to off upstream.
Velocity scales linearly, pressure raises gain from 75% to 100%.
`bend(semitones)` affects active and future ratio operators within ±24.
`sustain(boolean)` defers releases. `panic()` clears voices and controllers.
`render(out)` replaces the mono buffer with the sum divided by 32.
This reference mixer needs profiling before real-time deployment.

## WP07 · Optional hybrid path

Add a `hybrid` object to either part. Modern passes the voice through.
Vintage approximates reduced resolution by rounding to steps of 1/2047
before filtering. This is an original software model. Each path owns a
state-variable high-pass and low-pass (`highPass`, `lowPass` in Hz,
zero bypasses, capped at 45% of sample rate). Low-pass `slope` 12 or 24
selects one or two stages. `resonance` 0–1 affects the first low-pass.
`contour` and optional VCA `amp` take the operator ADSR fields.
`depth` scales contour in octaves, `rate` in Hz and `amount` in octaves
control sinusoidal low-pass modulation. Operator lifetimes cap VCA
release and filter ringing. For a smooth tail set amp release shorter
than the longest operator release. No analog or DAC equivalence claim.

Run `node tests/filter.mjs` and `node tests/hybrid.mjs`. With a 500 Hz
cutoff and zero resonance the 2–4 kHz attenuation increments were
12.39/24.77 dB at 44.1 kHz and 12.33/24.66 dB at 48 kHz. A full-scale
440 Hz sine at 48 kHz yielded 0.0001442 RMS level-matched converter
difference. Silence stayed zero. A second silent note left the first
note sample-identical during both attack and release.
