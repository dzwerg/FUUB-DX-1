# FUUB DX-1 · Desktop preview 0.3.0

Extract the archive into a new folder. Keep the notices. The standalone
is a console program and the VST3 uses your host’s parameter editor.
These unsigned test builds target x86-64. Keep existing versions backed up.

## Windows

Run `FuubStandalone.exe --self-test` in a terminal in the extracted folder.
Status 0 means the internal virtual callback passed. Start at low volume
and run `FuubStandalone.exe` without arguments for playback. If Windows
reports a missing MSVC runtime, use the Microsoft Visual C++ x64 runtime.

For the plug-in, close the host and copy the **whole Fuub.vst3 directory**
to a VST3 location supported by the host, typically
`C:\Program Files\Common Files\VST3` (may require administrator rights).
Rescan and load **FUUB DX-1** as an instrument on a MIDI track.

## Linux

Use `tar -xzf` to extract the archive. From the extracted folder run
`./FuubStandalone --self-test`, then `./FuubStandalone` for playback.
Copy the whole Fuub.vst3 directory to `~/.vst3/` and rescan your host.
Built on Ubuntu with GCC 13.3. Other distributions need compatible libc
and libstdc++ versions. Test the actual audio route independently.

## First play

Enter each command on a new line. With a low monitor level try
`+60 +64 +67`, then `b75`, then `-60 -64 -67`. Use `!` for Panic and
`q` to quit. The following controls are available.

| Console command | Action |
|---|---|
| `m0`, `m1`, `m2`, `s66` | Single A, Dual, Split, split at MIDI 66 |
| `p1`, `p0` | Sustain, lift |
| `v 60 90`, `a 60 110`, `w -2` | Trigger with velocity, apply pressure, bend in semitones |
| `list` or startup flag `--list` | IDs, current or initial values and limits |
| `set 7 32`, `set 4 0.4` | Part A algorithm 32, chorus 40% |
| `copy A`, `copy B`, `undo` | Copy the named part to the other, swap with last edit |
| `save "my sound.fuub"`, `load "my sound.fuub"` | Write or recall a standalone preset. Save replaces the named file. |

Blend and effects respond immediately. Play a new note after editing a part.
The standalone format is separate from browser slots, SysEx and VST3 state.
The generic VST3 controls use the same order as PARAMETERS.txt. The host
must support 32-bit sample processing. No MIDI Learn or custom editor yet.

To uninstall, close the host, remove only the installed Fuub.vst3 bundle
and the extracted standalone folder, and rescan. Save your presets first.
Run the host at 44.1 and 48 kHz, reopen a saved project and check audio,
automation and release on your own system before relying on this preview.
