#!/bin/bash
# CI-only checks on an ephemeral Apple Silicon machine.
set -euo pipefail
[[ "${RUNNER_OS:-}" == macOS && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]]
root=$RUNNER_TEMP
build=$root/build
vst=$root/vst
au=$root/ausdk
checkout() {
  git init -q "$2"
  git -C "$2" remote add origin "https://github.com/$1.git"
  git -C "$2" fetch -q --depth=1 origin "$3"
  git -C "$2" checkout -q --detach FETCH_HEAD
  test "$(git -C "$2" rev-parse HEAD)" = "$3"
}
case "$1" in
desktop)
  uname -m
  xcodebuild -version
  checkout steinbergmedia/vst3sdk "$vst" 3cdf9ca5d1f5b1b21e0a86832aa4abe55607bd96
  git -C "$vst" submodule update --init --depth=1 base cmake pluginterfaces public.sdk
  mkdir -p "$root/ma"
  for f in miniaudio.h LICENSE; do
    curl -fsSL "https://raw.githubusercontent.com/mackron/miniaudio/0.11.23/$f" -o "$root/ma/$f"
  done
  cmake -S native -B "$build" -G Xcode -DVST3_SDK="$vst" -DMINIAUDIO_DIR="$root/ma" \
    -DSMTG_CREATE_PLUGIN_LINK=OFF -DSMTG_CODE_SIGN_IDENTITY_MAC=- -DCMAKE_OSX_ARCHITECTURES=arm64
  cmake --build "$build" --config Release --target Fuub compare allocation midicheck mobilecheck portraitcheck hostcheck panelcheck FuubStandalone -- -quiet
  for test in allocation midicheck mobilecheck portraitcheck hostcheck; do "$build/Release/$test"; done
  "$build/Release/FuubStandalone" --self-test
  "$build/Release/panelcheck" "$root/test-bank"
  "$build/Release/FuubStandalone" --check-preset "$root/test-bank/Slot-2.fuub" | cmp "$root/test-bank/Slot-2.fuub" -
  node native/compare.mjs "$build/Release/compare"
  out="$root/FUUB"
  mkdir -p "$out/notices" "$HOME/Library/Audio/Plug-Ins/Components"
  ditto "$build/VST3/Release/Fuub.vst3" "$out/Fuub.vst3"
  cp "$build/Release/FuubStandalone" "$out/"
  cp "$root/ma/LICENSE" "$out/notices/miniaudio.txt"
  cp "$vst/LICENSE.txt" "$out/notices/vst3sdk.txt"
  for dir in base cmake pluginterfaces public.sdk; do
    cp "$vst/$dir/LICENSE.txt" "$out/notices/$(basename "$vst/$dir" | tr . _).txt"
  done
  cp native/ui/FONT-LICENSE.txt "$out/notices/panel-font.txt"
  cp native/INSTALL.md "$out/"
  "$out/FuubStandalone" --list > "$out/PARAMETERS.txt"
  ditto -c -k --keepParent "$out" "$root/fuub-mac-desktop.zip"
  ditto -x -k "$root/fuub-mac-desktop.zip" "$root/verify"
  staging="$root/verify/FUUB"
  "$staging/FuubStandalone" --self-test
  node tests/desktop.mjs "$staging/FuubStandalone"
  node tests/native-sysex.mjs "$staging/FuubStandalone"
  validator=$(find "$build" -type f -name validator -perm -111 -print -quit)
  "$validator" "$staging/Fuub.vst3" | tee "$root/validator.log"
  grep -F '47 tests passed, 0 tests failed' "$root/validator.log"
  ;;
au)
  checkout apple/AudioUnitSDK "$au" bd98b31feff57a15989fcfab4cd86dc63382b1ac
  xcodebuild -quiet -project "$au/AudioUnitSDK.xcodeproj" -target AudioUnitSDK \
    -configuration Release SYMROOT="$root/au-build" ARCHS=arm64 CODE_SIGNING_ALLOWED=NO build
  cmake -S native -B "$build" -DFUUB_AUDIOUNIT_SDK="$au" \
    -DFUUB_AUDIOUNIT_LIB="$root/au-build/Release/libAudioUnitSDK.a"
  cmake --build "$build" --config Release --target FuubAU -- -quiet
  out="$root/FUUB"
  ditto "$build/Release/FuubAU.component" "$out/FuubAU.component"
  cp "$au/LICENSE.txt" "$out/notices/Apple.txt"
  # CMake may replace the Xcode plist for a MODULE target. Stage the
  # component registration explicitly before signing the extracted product.
  contents="$out/FuubAU.component/Contents"
  test -x "$contents/MacOS/FuubAU"
  sed -e 's/$(EXECUTABLE_NAME)/FuubAU/g' \
      -e 's/$(PRODUCT_BUNDLE_IDENTIFIER)/io.github.dzwerg.fuubdx1.au/g' \
      -e 's/$(PRODUCT_NAME)/FuubAU/g' native/AudioUnit.plist > "$contents/Info.plist"
  plutil -lint "$contents/Info.plist"
  plutil -p "$contents/Info.plist"
  nm -gU "$contents/MacOS/FuubAU" > "$root/au-symbols"
  grep _AUWrapperFactory "$root/au-symbols"
  codesign --force --sign - "$out/FuubAU.component"
  codesign --verify --deep --strict "$out/FuubAU.component"
  target="$HOME/Library/Audio/Plug-Ins/Components/FuubAU.component"
  test ! -e "$target"
  ditto -c -k --keepParent "$out" "$root/fuub-mac-preview.zip"
  ditto -x -k "$root/fuub-mac-preview.zip" "$root/check-au"
  ditto "$root/check-au/FUUB/FuubAU.component" "$target"
  codesign --verify --deep --strict "$target"
  # Wait for the ephemeral runner’s registrar after installing the component.
  for attempt in {1..10}; do
    auval -a > "$root/units.log"
    if grep -E 'aumu +Fdx1 +Fuub' "$root/units.log"; then break; fi
    sleep 2
  done
  auval -v aumu Fdx1 Fuub
  xcrun clang++ -std=c++17 -fobjc-arc native/ui/auhost.mm -framework Cocoa -framework AudioToolbox -framework AudioUnit -o "$root/auhost"
  "$root/auhost" "$root/AU-panel.png"
  ;;
mobile)
  command -v xcodegen || brew install xcodegen
  cp -R native "$root/mobile"
  cd "$root/mobile/ios"
  xcodegen generate
  xcodebuild -quiet -project FuubMobile.xcodeproj -target FuubMobile -sdk iphonesimulator \
    -configuration Release ARCHS=arm64 SYMROOT="$root/ios" CODE_SIGNING_ALLOWED=NO build
  app="$root/ios/Release-iphonesimulator/FuubMobile.app"
  test -x "$app/FuubMobile"
  test -x "$app/PlugIns/FuubInstrument.appex/FuubInstrument"
  test -n "$(plutil -extract CFBundleDisplayName raw "$app/PlugIns/FuubInstrument.appex/Info.plist")"
  # Install and launch the actual archived payload, not the build tree.
  preview="$root/FYUB-Simulator"
  mkdir -p "$preview"
  ditto "$app" "$preview/FuubMobile.app"
  cp INSTALL.md ../ui/FONT-LICENSE.txt "$preview/"
  ditto -c -k --keepParent "$preview" "$root/fuub-ios-simulator.zip"
  ditto -x -k "$root/fuub-ios-simulator.zip" "$root/verify-ios"
  app="$root/verify-ios/FYUB-Simulator/FuubMobile.app"
  test -x "$app/FuubMobile"
  test -x "$app/PlugIns/FuubInstrument.appex/FuubInstrument"
  for kind in iPhone iPad; do
    device=$(xcrun simctl list devices available -j | python3 -c '
import json,sys
available=json.load(sys.stdin)["devices"]
print(next(d["udid"] for runtime in sorted(available,reverse=True) if ".iOS-" in runtime
           for d in available[runtime] if d["name"].startswith(sys.argv[1])))' "$kind")
    xcrun simctl bootstatus "$device" -b
    xcrun simctl install "$device" "$app"
    bundle=io.github.dzwerg.fuubmobile
    xcrun simctl launch "$device" "$bundle" --probe
    probe="$(xcrun simctl get_app_container "$device" "$bundle" data)/Documents/probe.txt"
    for attempt in {1..60}; do [[ -s "$probe" ]] && break; sleep 1; done
    cat "$probe"; echo
    grep -qx PASS "$probe"
    for screen in panel values keyboard; do
      cp "$(dirname "$probe")/$screen.png" "$root/$kind-$screen-panel.png"
    done
    echo " PASS $kind Simulator AU state, events and audio at 44100/48000"
    xcrun simctl shutdown "$device"
  done
  ;;
*) exit 2 ;;
esac
