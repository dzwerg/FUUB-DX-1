# FYUB DX-1
## Back from the Future

*An independent synthesizer project by datenZWERG.*

[Play FYUB DX-1 in the browser](https://dzwerg.github.io/FUUB-DX-1/studio/).

The idea came from seeing the Behringer BX1 prototype and thinking about the Yamaha DX1. What if we could put two six-operator FM engines under our fingers, see both signal paths, and play them together on the instruments we already own?

Studio now runs two six-operator FM engines. The original eight-note experiment remains available below.

## Development · one agent at a time

[Work queue](PLAN.md) · [Current branch handoff](HANDOFF.md) · [Agent instructions](AGENTS.md) · [BX1 research](BX1.md)

### Start or resume

Give each new session the same prompt after the previous session stops.

> Work on dzwerg/FUUB-DX-1 as the only agent. Read AGENTS.md first. Fetch origin and check open PRs and unmerged work/wp* branches for a newer HANDOFF.md than main, including checkpoints pushed before a PR was opened. Resume the latest active checkpoint, verify its tests, then follow PLAN.md in order. Never restart completed work. Push code, tests and HANDOFF.md together after each small step, aiming for at most 10–15 minutes between pushes. Continue autonomously while capacity permits. Do not start another agent.

## 0.5.0 release candidate

[Release notes](RELEASE-NOTES-0.5.0.md) · [Installation and checksums](INSTALL-DE.md) · [Software verification and device checklist](TESTING.md)

Studio is live. The private draft contains the Web ZIP, Windows and Linux
standalone/VST3, MPC ARM32/ARM64, Move for Schwung and two iOS/iPadOS
packages with AUv3. The Simulator ZIP runs in Xcode. The unsigned IPA
requires provisioning and signing for the app and extension. The separate
[Mac mini M4 source kit](native/README.md) prepares a local desktop build.
The owner still needs to approve binary publication.

Choose from 128 original factory performances across ten categories.
The selector displays numbers and names. Save your changes before browsing.
Studio has 16 User slots. Native editors provide previous, next and category
buttons beside the logo, with user storage handled by slots or host state.
MPC uses Factory folders and the User bank. Schwung exposes a Preset
selector. Existing .fuub files, MIDI setup and DX7 exchange stay compatible.

[FM Academy](https://dzwerg.github.io/FUUB-DX-1/studio/) is part of the Web
Studio. Choose Teacher for 123 guided before/after experiments in German,
English or Tagalog. Each lesson starts with a playable patch. Mark it
understood to save progress locally. The course covers all 32 algorithms.
The live scope, spectrum, WAV recording and sampled Keygroup bank export
are browser functions. Use Make MPC Pack in Patch memory. A complete
bank takes about 3 GB and is best streamed to disk on a desktop browser.

The desktop Mac update awaits the owner's local build. The earlier MPC
0.4.1 renderer passed the owner's Live II playing test with brief CPU
peaks above 90% during release overlap. Retest the new factory bank on
hardware before relying on it live. See [measurements](native/mpc/PERFORMANCE.md).

[Draft packages · repository write access required](https://github.com/dzwerg/FUUB-DX-1/releases) · [Installation](INSTALL-DE.md) · [Move / Schwung](move/INSTALL.md)

The turquoise die selects one of eight sound families. The red Chaos die
allows wider variation with attacks up to 0.5 seconds and releases up
to 3 seconds. Play a new note after rolling. Undo restores the previous
patch. This release uses the approved rules from 34da569.

[Installation und Geräteprüfungen (Deutsch)](INSTALL-DE.md) · [Test evidence](TESTING.md) · [Desktop](native/INSTALL.md) · [MPC](native/mpc/README.md) · [iOS Simulator](native/ios/INSTALL.md)

Studio is the primary browser build. Hardware listening and DAW checks
remain pending. Native builds are test packages. The existing FUUB file
and plug-in names are retained for compatibility with the FYUB DX-1 panel.

[Play Studio 0.5.0](https://dzwerg.github.io/FUUB-DX-1/studio/) · Six operators, 32 algorithms, Dual and Split. Start audio, then use A W S E D F T G Y H U J K. Esc stops all sound. Use the classic preview below for live FM depth.

[Play FUUB DX-1 online](https://dzwerg.github.io/FUUB-DX-1/). Open the page, tap to start audio, play a chord and blend the two FM engines. No download or installation required.

[Track the browser release and listening tests](https://github.com/dzwerg/FUUB-DX-1/issues/1)

### First play · Preview 002

Open [preview/index.html](preview/index.html) in a local checkout, or run
`python -m http.server 8000 --bind 127.0.0.1` and visit
[the local preview](http://127.0.0.1:8000/preview/). Start at low volume.

1. Tap **Start audio**. Use **Retry audio** if the browser pauses sound.
2. Hold **A D G** or touch several keys. Slide **Blend** from Glass to Brass.
3. Raise Glass or Brass to change the corresponding FM depth while playing.
4. Release, press **Esc** or tap **All notes off**. The oldest of eight held notes gives way to the next press.

## First sound · 001

[Download the project ZIP](https://github.com/dzwerg/FUUB-DX-1/archive/refs/heads/main.zip), extract it and open [first-sound.html](first-sound.html) in a modern browser. Start at low volume. No installation or server required.

1. Hold **A** on your computer keyboard or press a key on screen.
2. Move **Blend** all the way left. Turn **Glass** down to zero, then slowly raise it. Listen for the bell-like overtones.
3. Move **Blend** right. Adjust **Brass** and compare the two timbres. Try a chord with **A D G**.
4. Press **Esc** to silence all notes.

The prototype uses eight playable notes and two layers. Each layer has three parallel modulator/carrier pairs. It uses native Web Audio oscillators with one fixed routing. Studio supports DX7 file exchange. The original experiment is unchanged.

## Where we want to take it

| Milestone | Target |
| --- | --- |
| FM core | Two independent six-operator engines, 32 algorithms per engine and a 32-voice budget. Document polyphony in layer and split modes. |
| Sound exchange | Import and export DX7 SysEx. Test round trips with original patches. |
| Performance | Polyphonic aftertouch, per-voice CS-80-inspired filters, chorus, delay and reverb. |
| Panel | A dark display strip inspired by the BX1 show panel, editable operator diagrams and visible envelopes for both engines. |
| Desktop | VST3, macOS Audio Unit and standalone builds. |
| Hardware and mobile | MPC Standalone and i-DX1 for iPad and iPhone with AUv3. |
| Teaching | A browser-based FM course inspired by [analogBEAST Lessons](https://analogbeast-web.pages.dev/?learn=1). |

The browser uses an [original FM core](ENGINE.md). See the [player guide and measured limitations](https://dzwerg.github.io/FUUB-DX-1/studio/guide.html).

## A question for Uli

> When are you going to ship my IGNITE? Or do I have to build and sell that one myself, too?

Independent project. No affiliation with or endorsement by Behringer, Yamaha or Akai.

## Development checks

Run `sh scripts/check.sh` with Node 22+ and Chrome. See [browser tests and listening checklist](TESTING.md).
