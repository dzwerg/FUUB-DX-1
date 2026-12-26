#!/bin/sh
set -eu
sdk=${1:?pass path to inMusic SDK 1.2}
shift
test "$(git -C "$sdk" rev-parse HEAD)" = 0e1866d2bb7d7527b4a1bde532aa754516bd0544
work=$(mktemp -d)
echo "Build directory $work"
cp -R native/mpc "$work/Fuub"
node native/mpc-presets.mjs "$work/Fuub"
cp native/random.hpp native/controls.hpp native/core.hpp native/layer.hpp native/effects.hpp native/generated.inc "$work/Fuub/src/"
python "$sdk/tools/build.py" "$work/Fuub" "$@"
python native/mpc-dice.py "$sdk" "$work/Fuub"
python "$sdk/tools/validate.py" "$work/Fuub" --strict
