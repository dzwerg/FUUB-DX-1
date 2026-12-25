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
