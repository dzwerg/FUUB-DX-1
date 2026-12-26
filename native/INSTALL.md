# FUUB DX-1 · Desktop preview 0.5.0

Extract the archive into a new folder. Keep the notices. The standalone opens the instrument panel. Use --console for the existing
terminal controls and preset exchange. The VST3 includes the same editor.
On Linux the graphical build requires X11 and the host's IRunLoop.
The console and batch modes do not open a window.
Windows and Linux builds target x86-64. macOS targets Apple Silicon on macOS 15.5 or later. Keep existing versions backed up.

## Windows

Run `.\FuubStandalone.exe --self-test` in PowerShell in the extracted folder.
Status 0 means the internal virtual callback passed. Start at low volume
and run `.\FuubStandalone.exe` without arguments for playback. Double-clicking
the standalone in Explorer releases its private console. Click Engine B to switch
parts. Drag a rotary control upward or right to increase its value. If Windows
reports a missing MSVC runtime, use the Microsoft Visual C++ x64 runtime.

For the plug-in, close the host and copy the **whole Fuub.vst3 directory**
to a VST3 location supported by the host, typically
`C:\Program Files\Common Files\VST3` (may require administrator rights).
Rescan and load **FUUB DX-1** as an instrument on a MIDI track.

## macOS Apple Silicon

Use only a build you trust. Local test signing does not provide Developer
ID distribution or notarization. Place Fuub.vst3 under
`~/Library/Audio/Plug-Ins/VST3/` or, if included, FuubAU.component under
`~/Library/Audio/Plug-Ins/Components/`. Keep the embedded plug-in inside
the component. Rescan in the host. Run `./FuubStandalone --self-test`
from the extracted directory in Terminal. If Gatekeeper blocks a build,
wait for a signed distribution. Do not disable system security.

## Linux

Use `tar -xzf` to extract the archive. From the extracted folder run
`./FuubStandalone --self-test`, then `./FuubStandalone` for playback.
Copy the whole Fuub.vst3 directory to `~/.vst3/` and rescan your host.
Built on Ubuntu with GCC 13.3. The binaries reference GLIBC_2.38 and
the standalone also references GLIBCXX_3.4.32. Test the actual audio route independently.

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
Use Export .fuub in Studio to transfer both parts. In the console run
`load "FUUB-DX-1.fuub"` from the download directory or give the full path.
Studio can load a saved standalone preset. It rounds effect levels and blend
to whole percentages and retains active tuning only. Keep the original file.
MIDI links, DX7 metadata and VST3 state are separate. Use the startup flag
`--check-preset FILE` to validate and print a preset without opening audio.
The VST3 automation controls use the same order as PARAMETERS.txt. VST3 also maps CC1 to Blend, CC64 to sustain, pitch bend to two semitones
in each direction, and CC120/123 to Panic. These depend on host MIDI routing.
The host must support 32-bit sample processing.
In a host supporting VST3 IMidiLearn, adjust the desired control, check
the parameter name above MIDI Learn, click MIDI Learn and move a hardware
controller. Click Cancel to stop listening or Unlink to clear all mappings
for the displayed control. Channel-specific links are stored with host
state v4. Without links the plug-in continues writing v3. Bank select,
modulation wheel, sustain and channel-mode messages remain reserved.
Hosts without live CC callbacks can use their own automation mapping.

To uninstall, close the host, remove only the installed Fuub.vst3 bundle
and the extracted standalone folder, and rescan. Save your presets first.
Run the host at 44.1 and 48 kHz, reopen a saved project and check audio,
automation and release on your own system before relying on this preview.

## DX7 single and bank files in the console

Use a separate output filename. Export and bank commands replace the named
file. Only open files you are authorized to use.

```text
import A "my bank.syx" 12
copy A
set 68 0.3
export A "edited voice.syx"
bank A "edited bank.syx"
```

The optional slot is one-based. Single files use slot 1. Import validates
the whole dump before replacing a part. Export writes one voice. Bank
replaces the selected voice in the imported bank, or repeats the part if
there is no source bank. Original metadata travels with copy and undo in
the current session. Save the original .syx separately. FUUB1 stores the
synthesis controls only. DX7 files omit the second part, filters, VCA,
effects and performance controls. Tuning and envelope mapping are approximate.

The startup flag `--batch` reads one editor command per line from standard
input and prints the final FUUB1 state without opening an audio device.
It accepts set, copy, undo, import, export, bank, save and load.

### Standalone memory
Use the arrows beside S1 to select one of 16 disk slots. Press Save and
then Confirm to replace that slot. Press Load to recall it and Undo to
restore the previous settings. Files live under `FYUB DX-1` in your home
folder as `Slot-1.fuub` through `Slot-16.fuub`. Copy a Studio desktop
preset there to load it on the panel. Back up existing files first.
In plug-ins use host state storage.

### Computer keyboard
The standalone plays C4 through C5 on A W S E D F T G Y H U J K, like Studio.
Hold A D G together for a chord. Escape silences all notes. Focus loss
releases held keys. Plug-in editors leave letter shortcuts to the host.

### Standalone MIDI input
Connect your controller before launching. Run `FuubStandalone --midi-list`
to see numbered sources. Run `FuubStandalone --midi 0` for the first one,
or substitute another listed number. The default opens no MIDI source.
Linux uses accessible raw MIDI devices in /dev/snd. Windows uses WinMM and
macOS uses CoreMIDI. If the device is unavailable, close other raw MIDI
clients and check your OS permissions. Restart after changing devices.
Channel and pitch identify notes. CC1, sustain, pitch bend and Panic act
on the instrument. Live SysEx is ignored. Use the console for DX7 files.

When launched with a MIDI source, the MIDI button beneath FX Bypass switches
the slot display to MIDI Learn. Adjust a control, click MIDI Learn and move
an assignable CC. The first matching channel and controller are linked.
Show Slots cancels pending learning. Unlink removes the target's assignments.
Standalone links last for the session and do not alter the FUUB1 file format.

Use the arrows beside the logo to load adjacent factory sounds. The
category button jumps to the first sound in the next family. Existing
slots and host project states remain available. Save edits before browsing.
