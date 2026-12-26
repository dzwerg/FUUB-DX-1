#!/usr/bin/env bash
set -euo pipefail
out=${1:?pass output directory}
sdk=041be7666ac4af27afc825a70586c61ac8870213
work=$(mktemp -d)
echo "Build directory $work"
mkdir -p "$out" "$work/fuub-dx-1" "$work/test"
module="$work/fuub-dx-1"
url=https://raw.githubusercontent.com/charlesvestal/schwung/$sdk
curl -fsSL "$url/src/host/plugin_api_v1.h" -o "$work/plugin_api_v1.h"
echo "10762d1951aaa55b4c3f6db46988a45cb308ca857fb7c8760b5d87cbfc549812  $work/plugin_api_v1.h" | sha256sum -c -
curl -fsSL "$url/LICENSE" -o "$module/Schwung-LICENSE.txt"
python3 move/metadata.py "$module/module.json" >"$work/metadata.hpp"
flags=(-std=c++17 -O2 -I"$work")
g++ "${flags[@]}" -fPIC -shared move/module.cpp -o "$work/local.so"
g++ "${flags[@]}" move/check.cpp -ldl -o "$work/check"
"$work/check" "$work/local.so"
aarch64-linux-gnu-g++ "${flags[@]}" -static-libstdc++ -static-libgcc -Wl,--exclude-libs,ALL -Wl,--no-undefined -fvisibility=hidden -fPIC -shared -s move/module.cpp -o "$module/dsp.so"
readelf -h "$module/dsp.so" | grep AArch64
readelf -V "$module/dsp.so" | grep "Name: GLIBC_"
if readelf -V "$module/dsp.so" | grep -E "Name: GLIBC_2\.(3[5-9]|[4-9][0-9])"; then exit 1; fi
readelf --dyn-syms -W "$module/dsp.so" | grep ' move_plugin_init_v2$'
cp move/INSTALL.md "$module/"
file=fuub-dx-1-module.tar.gz
tar -C "$work" -czf "$work/$file" fuub-dx-1
tar -C "$work/test" -xzf "$work/$file"
aarch64-linux-gnu-g++ "${flags[@]}" move/check.cpp -ldl -o "$work/armcheck"
qemu-aarch64 -L /usr/aarch64-linux-gnu "$work/armcheck" "$work/test/fuub-dx-1/dsp.so"
cp "$work/$file" "$out/"
