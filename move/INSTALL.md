# FUUB DX-1 0.4.0 · Ableton Move

Experimental Schwung / Move Anything sound generator, Linux AArch64 at
44.1 kHz. Requires an existing compatible Schwung installation with the
v2 plug-in API and write-only enum triggers. This is not stock firmware.

Back up your modules and projects. Use the Schwung module installer for
the archive, or extract the single fuub-dx-1 directory under the existing
Schwung modules/sound_generators directory. Reload Schwung, choose
FUUB DX-1 as the sound generator in a chain and start at low volume.
Use the host's Everything, Chaos and Undo actions. Play a new note after
rolling. CC1 controls blend and CC64 sustain. CC120 or CC123 stops notes.
Autosave stores the current patch. The 64 edits in Undo are session-only.
The adapter supports four simultaneous instances. Check load on your device
before using dense chords. Hardware performance is unverified.
To remove, first unload the module and then remove its directory.

Build from the repository root with Zig 0.17.1, g++, Python 3, curl,
binutils and an AArch64 Linux cross-toolchain with QEMU user emulation.
Run `bash move/build.sh /tmp/packages`. The SDK header and license come
from the pinned public charlesvestal/schwung revision in the script.
