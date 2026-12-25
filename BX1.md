# The BX1 at NAMM 2025

FUUB DX-1 is an independent software instrument. This document maps the public prototype demonstrations to implementation targets. The checks below are acceptance criteria, not claims that the current build has passed them.

## What was shown and described

The strongest evidence is [Hispasonic's on-site interview with Behringer's Luigi Scarano and Damien Egan](https://www.hispasonic.com/amp/reportajes/suena-behringer-bx1/48309). [Sonicstate's demonstration](https://www.youtube.com/watch?v=MqVBw6Zt774), [Bonedo's report](https://www.bonedo.de/artikel/namm-2025-behringer-bx1-dx-1-und-cs-80-in-einem-geraet/) and [Synth Anatomy’s interview coverage](https://synthanatomy.com/2025/01/behringer-bx-1-a-clone-of-the-yamaha-dx-1-fm-synthesizer-with-analog-filters.html) provide additional context. These are reports about a prototype. They establish neither a final specification nor a personal commitment by Uli Behringer.

| Evidence | FUUB target | How to check |
| --- | --- | --- |
| Hispasonic describes four DSPs handling eight voices each. Bonedo reports a filter per voice. | Budget 32 simultaneous voice paths and keep their filter and envelope states separate. | Hold 32 notes in Single, trigger a 33rd and check deterministic stealing. Release the stolen key and verify the replacement continues. |
| Synth Anatomy reports DX1 heritage. The visible [panel](https://files.soniccdn.com/images/articles/original/48309.jpg) labels Single, Dual and Split. | Two independently editable six-operator FM parts. Single plays one part, Dual layers both, Split routes by key. | Use different timbres. Play on each side of the split and on the split key. Confirm both parts sound in Dual. |
| Hispasonic describes modern and vintage converter settings. | Offer a clean path and a clearly labelled approximation of vintage conversion. | Render identical notes with each setting. Confirm a repeatable difference after level matching and no DC output at silence. |
| Hispasonic reports high-pass and low-pass filtering, with a CS-80-inspired 12 dB/octave low-pass and a 24 dB/octave option. | Provide both filters per voice. Label the software models and expose the low-pass slope. | With resonance down, sweep each cutoff independently. At frequencies well above the low-pass cutoff and below Nyquist, check that the steep mode attenuates faster. |
| Hispasonic and Sonicstate describe envelopes, VCA and modulation in the hybrid path. | Implement amplitude and filter envelopes plus an LFO with rate and amount. | Hold one note, play another and check that the first envelope does not restart. At zero modulation depth, changing LFO rate should have no audible effect. |
| Bonedo and Hispasonic highlight operator and routing displays. | Show the active part, algorithm and all six operators. Use direct selection and contextual details. | Select an operator, change its tuning and check that the graph stays visible and the other part remains unchanged. |
| Bonedo and Synth Anatomy name chorus and reverb. [Sonicstate](https://sonicstate.com/news/2025/01/24/namm-2025-behringers-bx1-synthesizer-and-csat-filter-banks/) reports that effects were unfinished at the show. | Treat chorus and reverb as planned features. | Compare dry and wet output, check reverb decay after note-off and verify that Panic silences tails. |

## Decisions that belong to FUUB

- Counting both layers against the same 32-voice budget gives 16 simultaneously layered notes. This follows the DX1 precedent described by Synth Anatomy. The precise BX1 allocator remains unverified.
- The reports do not establish exact FM tables, feedback scaling, filter transfer functions, converter resolution, or vintage DAC behaviour. A switch with a similar name cannot establish sonic equivalence.
- The full DX7 algorithm set, SysEx round trips, polyphonic MIDI pressure, delay, plug-in formats and lessons are independent project goals. Verify them separately before claiming compatibility.
- The 31 December 2026 browser preview is a FUUB milestone. Record measured polyphony separately for each browser and device.
