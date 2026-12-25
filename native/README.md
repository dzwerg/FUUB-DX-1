# Native development build

The initial VST3 plays Studio's two factory parts in Dual mode, 16 notes,
stereo dual mono, 32-bit samples. Note offsets and Blend automation use
sample offsets. State version 1 stores Blend. No custom editor, patch
loading, effects, full controller support or complete Studio parity yet.

Use CMake 3.25+, C++17 and Node 22+. The official Steinberg SDK revision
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
