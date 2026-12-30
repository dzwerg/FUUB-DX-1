# Native development build

Standalone and VST3 expose both Studio synthesis parts, 138 shared controls,
Single, Dual and Split, a 32-path budget and mono synthesis on both output
channels. VST3 uses the shared graphical editor and 32-bit samples. Parameter
queues and notes use sample offsets. State version 4 stores learned CC links, reads versions 1–3
and rejects truncated input before applying changes. Host tests exercise
all four versions. Unmapped sessions still write version 3. Standalone uses a separate FUUB1 text preset.

See [installation and controls](INSTALL.md). The console reads and writes DX7 files. Teacher remains in Studio. Direct VST3 file import and physical MIDI verification remain open. No DAW or physical listening claim.

The dice in the shared panel run the Studio rules from engine/random.mjs.
Regenerate the checked-in header with `node native/generate-random.mjs`.
The engine dice affect one part each. Everything also changes the blend
and effects. OP targets the selected graph node and All OP targets all six.
The die next to the routing number changes only the algorithm. Filter
includes the filter envelope. LFO and FX operate separately. Each roll
takes one Undo. The panel retains up to 64 edits. No new preset fields.

Everything chooses one of eight equally weighted sound families. Both
parts share the family with independent routings and envelopes. A static
support filter and unity VCA keep the onset clear. Chaos allows extreme
settings on one in eight layer draws, with attacks up to 500 ms and
releases up to 3 s across all envelopes. Manual ranges are unchanged.
Single always plays A.


Use CMake 3.25+, C++17 (C++23 for AUv2), Node 22+ and X11 development headers on Linux. The official Steinberg SDK revision
below carries the MIT license. Keep its copyright and license in any
distribution and review submodule notices before shipping. Build outside
the checkout. No SDK code or binaries vendored.

```sh
git clone https://github.com/steinbergmedia/vst3sdk.git /tmp/vst
git -C /tmp/vst checkout 3cdf9ca5d1f5b1b21e0a86832aa4abe55607bd96
git -C /tmp/vst submodule update --init base cmake pluginterfaces public.sdk
node native/generate.mjs | cmp native/generated.inc -
cmake -S native -B /tmp/fbuild -DVST3_SDK=/tmp/vst -DCMAKE_BUILD_TYPE=Release
cmake --build /tmp/fbuild --target Fuub compare -j4
node native/compare.mjs /tmp/fbuild/compare
```

Linux x86_64 Release passed the SDK validator (47 passed, zero failed,
unsupported 64-bit processing skipped). Default Dual note with a Blend
change and release differed from Studio by less than 6e-9 peak at
44.1, 48 and 96 kHz. This checks the renderer independently of a DAW.

## Standalone and simulated host

Use miniaudio 0.11.23 under its MIT-0 alternative. The build verifies the
header hash. Keep the upstream license with packaging materials.

```sh
mkdir -p /tmp/ma
curl -fsSL https://raw.githubusercontent.com/mackron/miniaudio/0.11.23/miniaudio.h -o /tmp/ma/miniaudio.h
cmake -S native -B /tmp/fbuild -DMINIAUDIO_DIR=/tmp/ma
cmake --build /tmp/fbuild --target hostcheck FuubStandalone allocation panelcheck portraitcheck mobilecheck midicheck viewhost
/tmp/fbuild/hostcheck
/tmp/fbuild/allocation
/tmp/fbuild/panelcheck "/tmp/fuub-test-bank-$$"
/tmp/fbuild/portraitcheck
/tmp/fbuild/midicheck
/tmp/fbuild/mobilecheck
/tmp/fbuild/viewhost /tmp/fbuild/VST3/Release/Fuub.vst3/Contents/x86_64-linux/Fuub.so
/tmp/fbuild/FuubStandalone --self-test
```

With a real audio output use `FuubStandalone --console` for text input. Type
`+60 +64 +67` then Enter to hold a chord, `b75` to change blend,
`-60 -64 -67` to release, `!` for Panic and `q` to quit. The Linux
null-device callback test verified nonzero output, continuing frames and
silence after Panic. hostcheck compared event offset 37 and Blend offset
211 with the reference and loaded the resulting state in a new component
at all three rates. Physical playback and DAW tests pending.

## MPC instrument · WP14

Use the [inMusic MPC Plugin SDK](https://github.com/inmusic-software/mpc-plugin-builder-sdk/tree/0e1866d2bb7d7527b4a1bde532aa754516bd0544)
1.2. Its MIT terms require the copyright and permission notice in
distributions. Review generated asset notices before release. This
adapter uses only the inMusic framework and FUUB core. Keep the separate
Steinberg SDK out of this build. No vendor affiliation.

```sh
git clone https://github.com/inmusic-software/mpc-plugin-builder-sdk.git /tmp/mpcsdk
git -C /tmp/mpcsdk checkout 0e1866d2bb7d7527b4a1bde532aa754516bd0544
sh native/build-mpc.sh /tmp/mpcsdk
g++ -std=c++17 -O2 -shared -fPIC -I/tmp/mpcsdk/framework -Inative native/mpc/src/Fuub.cpp -o /tmp/fuub.so
g++ -std=c++17 -O2 /tmp/mpcsdk/tools/host-sim/host_sim.cpp -o /tmp/mpchost
/tmp/mpchost /tmp/fuub.so test --notes 60,64,67
```

The build script stages a temporary project and the SDK can install Zig
in its own environment. Local host simulation passed 19 tests with zero
warnings. Hardware requires MPC OS 3.10.1+ and External Plugin Support
according to the pinned SDK. Live II uses ARM32. See [the approved 0.4.1 test](mpc/PERFORMANCE.md).
The 0.5.0 bank still needs a device test. Start with one note and measure dropouts before
increasing polyphony. The MPC main page starts with Blend, Volume, Mode and Split.

Zig 0.17.1 built ARM EABI5 32-bit and AArch64 64-bit libraries. The SDK
package validator reported zero errors and zero warnings. The build tool
prints a conflicting model label for ARM64. Follow docs/supported-devices.md
and docs/plugin-folder-format.md from the same revision and keep both files
together. Sustained limits for the new bank are untested.

## Apple Audio Unit · WP13 in progress

AudioUnit.plist declares aumu/Fdx1/Fuub. The preferred target is
native/apple.cmake with FUUB_AUDIOUNIT_SDK and FUUB_AUDIOUNIT_LIB.
It embeds the built VST3 and writes only to the build tree. Leave the
legacy SDK installation option FUUB_INSTALL_AU off. It would replace
a user component with one linking to the build tree.

For 0.5.0 on the owner's Mac mini M4, use a native arm64 terminal,
full Xcode selected, macOS 15.5+, CMake 3.25+, Node 22+, Python 3 and Git.
From the unpacked source root run `bash native/apple.sh local`. Network
access is required for the pinned VST3 SDK, AudioUnitSDK and miniaudio.
The command creates a fresh FYUB-Mac.* directory, runs software checks
and writes FYUB-DX-1-0.5.0-macOS-arm64.zip plus SHA256SUMS.txt there.
Use only that final ZIP. The intermediate desktop ZIP lacks AUv2.
Local packaging uses ad hoc signatures, leaves plug-in folders untouched
and skips registrar tests. Do not start a hosted Mac desktop build.

For historical context, the earlier CI workflow checked the extracted
desktop archive separately, signed the AU locally, installed the
extracted component into the empty runner account and ran
`auval -v aumu Fdx1 Fuub`. Distribution signing, notarization and
a clean DAW session are still required for release.

Apple Silicon passed the desktop tests in run 51870145101,
including 47/47 VST3 checks, standalone preset and DX7 exchange, host
simulation, null playback, 64 edited DSP comparisons, auval and a Cocoa editor capture. Test coverage
applies to the runner architecture only.

## i-DX1 · WP15

native/ios/project.yml describes a UIKit iPhone/iPad app and an embedded
AUv3 music device with a graphical editor. Both use Unit.mm and Render.hpp, a 138-control
AUParameterTree and versioned fullState. Tap Start audio, hold keys,
adjust blend or tap Panic. Edit sound opens the panel. Presets / values opens Main, A and B.
Main includes mode, split, effects and a single local preset slot.
Each part includes all six operators and copy to the other part.
Undo swaps the last change while the editor is open. The extension
receives MIDI notes, pedal, pressure, pitch bend, CC1 and CC120/123.

Run `python native/ios/check_project.py` with PyYAML and build mobilecheck
for metadata and portable C++ checks. Copy native/ to a scratch directory,
run XcodeGen in ios/ and build FuubMobile for Simulator. The app and
embedded extension built and both Simulator probes passed in 51870145101.
See the [Simulator instructions](ios/INSTALL.md). The --probe argument
tests the in-process unit, editor mapping, recall and rendering. Configure signing
and bundle IDs for physical devices. Verify an external AUv3 host, real
touches, backgrounding and interruption recovery on both device families.

## Native allocation follow-up

The allocation target tests the 32-path budget, oldest-note replacement,
pedal, split boundary and release. Dual takes two paths per note. The VST3
exposes Mode and Split automation with note-on snapshots and poly pressure.
The standalone accepts m0, m1 and m2 for Single, Dual and Split, s66 for
the split key and p1/p0 for pedal. MPC handles pedal, bend and pressure.
SDK 1.2 revalidated both ARM builds and the simulator again passed 19/19.
The mobile MIDI adapter also accepts these controller messages. Mobile
mode selection still defaults to Dual. Hardware validation remains open.

## Windows x64 cross-build

```sh
ZIG=/path/to/zig MINIAUDIO_DIR=/tmp/ma sh native/windows.sh /tmp/vst /tmp/fuub-win
```

Zig 0.17.1 on Linux emitted a PE32+ standalone and VST3 DLL. GNU objdump
confirmed GetPluginFactory, InitDll and ExitDll. The SDK build emitted
integer conversion and GUID format warnings. Keep this experimental output
out of releases until tested with the Windows SDK validator, a real host
and an audio device. The cross-build uses the same MIT SDK revision.

## Windows MSVC and native DSP follow-up

Use an x64 Developer Command Prompt and absolute paths to the pinned
dependencies above. In this SDK the Windows bundle directory is set for
each configuration. Single-config Ninja misplaced the DLL outside the bundle.

```bat
cmake -S native -B ..\win64 -G "Ninja Multi-Config" -DCMAKE_CONFIGURATION_TYPES=Release -DVST3_SDK=C:/build/vst -DMINIAUDIO_DIR=C:/build/ma -DSMTG_CREATE_PLUGIN_LINK=OFF
cmake --build ..\win64 --config Release --target Fuub compare allocation mobilecheck hostcheck FuubStandalone midicheck panelcheck portraitcheck wincheck
..\win64\Release\midicheck.exe
..\win64\Release\panelcheck.exe ..\temporary-bank-%RANDOM%
..\win64\Release\portraitcheck.exe
..\win64\Release\wincheck.exe ..\Windows.bmp
node native/compare.mjs ../win64/Release/compare.exe
..\win64\Release\allocation.exe
..\win64\Release\mobilecheck.exe
..\win64\Release\hostcheck.exe
..\win64\Release\FuubStandalone.exe --self-test
```

MSVC 19.51 x64 Release passed Steinberg validator 47/47, simulated host
at three rates, mobile render, allocation and null-device playback.
The shared engine snapshots each part at note-on. It implements ratio
and fixed operators, ADSR, both filter slopes, HP, resonance, VCA,
contour, LFO, Vintage quantization and shared chorus and reverb.
The edited-patch comparison covers all routes at 44.1/48 kHz, controller
changes, zero-length stages, independent edits, effects and Panic.
Peak absolute error below 1e-9 in these 64 cases and below 2e-9 for
factory Dual at 44.1/48/96 kHz. Physical DAW and output tests remain open.

Ubuntu WSL x86_64, GCC 13.3 and CMake 3.28.3 also passed the 47 validator
cases, allocation, mobilecheck, hostcheck, null playback and the same
factory and edited comparisons. This run used the installed Linux Node
18.19.1 for compare.mjs only. Use Node 22+ for the browser test runner.

## Desktop preview archives

After the Release build and the host tests, run the following in the same
OS as the build, with Python 3.12+ and absolute or relative paths to the
build, pinned SDK, miniaudio and output directory.

```sh
python native/package.py ../win64 ../vst ../ma ../dist
python3 native/package.py ../linux ../vst ../ma ../dist
```

The first command targets Windows x64, the second Linux x86_64. Each archive
contains the complete plug-in payload, standalone, installation guide,
parameter list, file hashes and upstream licenses. The packager extracts
into a new temporary directory, verifies hashes and runs the extracted
standalone null-device test and the Steinberg validator before copying the
archive to its destination. Both passed again with the graphical editor and the updated runtime notes in b29b432. Keep these
unsigned preview archives outside Git. See the 0.5.0 preview draft for downloads.

## MPC install preview

The adapter preserves all 139 original control IDs and Q-Link slots on
11 pages. It appends 24 dice commands, Undo and Chaos (all non-automatable).
The first 139 parameters retain their order. Old states load by stable ID.
The SDK button actions run at a block boundary. Reset discards pending
commands and local history. Regenerate the committed graphics with
`python3 native/mpc-art.py` using Pillow and DejaVu Sans Bold. Zig 0.17.1 on Windows built
both ARM libraries. SDK 1.2 host_sim requires getline and did not compile
on this Windows setup. Using the Ubuntu WSL g++ commands above, the native
test passed 19/19 including a byte-identical recall of all 164 parameters.
GCC warned about possible SDK pin-label truncation for very large indices.
Use the same simulator for the parameter dump if the build host lacks it.

```sh
/tmp/mpchost /tmp/fuub.so dump > "$project/build/params.json"
g++ -std=c++17 -O2 -I"$sdk/framework" -Inative tests/mpc-dice.cpp -o /tmp/mpc-dice
/tmp/mpc-dice
python3 native/mpc-dice.py "$sdk" "$project"
python3 "$sdk/tools/preview_ui.py" "$project" --file TUI.json
python3 native/package-mpc.py "$sdk" "$project" ../dist
```

Here project is the temporary Fuub project printed by build-mpc.sh.
The UI preview reported zero problems. Strict validation passed both
before packaging and after ZIP extraction with zero warnings. The archive
includes [installation notes](mpc/README.md) and the SDK license covering
the adapter framework and UI kit. No installation on real hardware.


## Preset and SysEx verification

Run `node tests/desktop.mjs path/to/FuubStandalone` and
`node tests/native-sysex.mjs path/to/FuubStandalone`. Both Windows and
Linux passed the full Studio-to-console preset round trip, validation of
truncated files and native DX7 comparisons with synthetic single and bank
data. The tests retain metadata, verify byte-exact results after copy and
undo, edit one level and reject bad checksums and out-of-range data.

## Native routing browser
Press ALGORITHM on the active engine to see all 32 diagrams. Colored squares feed the output. The square with a dark center is the feedback source. Pick a tile to apply it or Close to cancel. The keyboard and engine selector remain active.

## Extracted Windows editor smoke test

From an x64 Visual Studio developer prompt at the repo root, set SDK
to the pinned SDK path, BUILD to the Release build directory and PLUGIN
to the absolute path of the **inner** extracted
Fuub.vst3/Contents/x86_64-win/Fuub.vst3 file.

```bat
cl /std:c++17 /EHsc /MD /O2 /DNDEBUG /I"%SDK%" tests\winview.cpp /Fo"%BUILD%\winview.obj" /Fe"%BUILD%\winview.exe" /link /LIBPATH:"%BUILD%\lib\Release" sdk.lib sdk_hosting.lib sdk_common.lib base.lib pluginterfaces.lib user32.lib ole32.lib
"%BUILD%\winview.exe" "%PLUGIN%"
```

This loads the built module in a disposable Win32 parent, checks both
1140 and 798 pixel editor widths, edits B independently, maps and
unlinks CC74 on channel 3, then closes the child and unloads the DLL.
Use the complete bundle when installing. No DAW registration is needed
for this smoke test.
