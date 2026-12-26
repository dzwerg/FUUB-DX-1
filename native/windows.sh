#!/bin/sh
# Experimental x64 cross-build against the pinned SDK with Zig 0.17.1.
set -eu
sdk=${1:?VST3 SDK checkout}
out=${2:?output directory}
compiler=${ZIG:-zig}
test "$(git -C "$sdk" rev-parse HEAD)" = 3cdf9ca5d1f5b1b21e0a86832aa4abe55607bd96
dest="$out/Fuub.vst3/Contents/x86_64-win"
mkdir -p "$dest"
set -- -DFUUB_GUI native/ui/panel.cpp native/ui/windows.cpp native/plugin.cpp
for unit in base/source/baseiids base/source/fbuffer base/source/fdebug \
  base/source/fobject base/source/fstreamer base/source/fstring base/source/updatehandler \
  base/thread/source/flock pluginterfaces/base/conststringtable pluginterfaces/base/coreiids \
  pluginterfaces/base/funknown pluginterfaces/base/ustring public.sdk/source/main/dllmain \
  public.sdk/source/main/pluginfactory public.sdk/source/main/moduleinit \
  public.sdk/source/common/commoniids public.sdk/source/common/pluginview public.sdk/source/vst/vstbus \
  public.sdk/source/vst/vstcomponentbase \
  public.sdk/source/vst/vstinitiids public.sdk/source/vst/vstparameters \
  public.sdk/source/vst/vstsinglecomponenteffect; do
  set -- "$@" "$sdk/$unit.cpp"
done
"$compiler" c++ -target x86_64-windows-gnu -shared -std=c++17 -O2 -DRELEASE=1 \
  -DUNICODE -D_UNICODE -DNOMINMAX -I"$sdk" "$@" -lole32 -luuid -luser32 -lgdi32 \
  -o "$out/Fuub.vst3.dll"
cp "$out/Fuub.vst3.dll" "$dest/Fuub.vst3"
if [ -n "${MINIAUDIO_DIR:-}" ]; then
  echo "7e4f3f13c8fe66df2080ac3dd12a89193e3c2463cb7f067c798abd7331cd8ee6  $MINIAUDIO_DIR/miniaudio.h" | sha256sum -c -
  "$compiler" c++ -target x86_64-windows-gnu -std=c++17 -O2 -I"$MINIAUDIO_DIR" \
    native/standalone.cpp -DFUUB_GUI native/ui/panel.cpp native/ui/windows.cpp -lwinmm -luser32 -lgdi32 -o "$out/FuubStandalone.exe"
fi
objdump -p "$dest/Fuub.vst3" >"$out/exports.txt"
for symbol in GetPluginFactory InitDll ExitDll; do
  grep -w "$symbol" "$out/exports.txt"
done
