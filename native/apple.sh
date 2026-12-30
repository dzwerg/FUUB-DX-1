#!/bin/bash
# Local desktop packaging is isolated from hosted mobile/validation jobs.
set -euo pipefail
local_build=0
if [[ ${1:-} == local ]]; then
  [[ $(uname -s) == Darwin && $(uname -m) == arm64 && -z ${GITHUB_ACTIONS:-} ]] || {
    echo 'Local macOS build requires a native Apple Silicon terminal.' >&2
    exit 2
  }
  for tool in xcodebuild cmake git curl node python3 codesign ditto shasum; do
    command -v "$tool" >/dev/null
  done
  cd "$(dirname "$0")/.."
  export MACOSX_DEPLOYMENT_TARGET=15.5
  root=$(mktemp -d "$PWD/FYUB-Mac.XXXXXXXX")
  echo "Build directory $root"
  local_build=1
  phases=(desktop au)
else
  [[ "${RUNNER_OS:-}" == macOS && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]]
  root=$RUNNER_TEMP
  phases=("$1")
fi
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
# CMake's generic MODULE plist can say APPL and omit the bundle ID.
# Keep the SDK and OS fields, correct the package identity before signing.
stage_vst() {
  local plugin="$1"
  python3 - "$plugin/Contents/Info.plist" <<'PY'
from pathlib import Path
import plistlib, sys
info=Path(sys.argv[1])
data=plistlib.loads(info.read_bytes())
data.update(CFBundlePackageType='BNDL', CFBundleName='Fuub',
            CFBundleIdentifier='io.github.dzwerg.fuubdx1.vst3',
            CFBundleVersion='0.5.0', CFBundleShortVersionString='0.5.0')
info.write_bytes(plistlib.dumps(data))
PY
  printf 'BNDL????' > "$plugin/Contents/PkgInfo"
  codesign --force --sign - "$plugin"
}
verify_vst() {
  local plist="$1/Contents/Info.plist"
  test "$(plutil -extract CFBundlePackageType raw "$plist")" = BNDL
  test "$(plutil -extract CFBundleIdentifier raw "$plist")" = io.github.dzwerg.fuubdx1.vst3
  test "$(plutil -extract CFBundleVersion raw "$plist")" = 0.5.0
  codesign --verify --deep --strict "$1"
}
for phase in "${phases[@]}"; do
case "$phase" in
desktop)
  uname -m
  xcodebuild -version
  test "$MACOSX_DEPLOYMENT_TARGET" = 15.5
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
  node tests/randomizer.mjs "$build/Release/panelcheck"
  node native/compare.mjs "$build/Release/compare"
  out="$root/FUUB"
  mkdir -p "$out/notices"
  ditto "$build/VST3/Release/Fuub.vst3" "$out/Fuub.vst3"
  stage_vst "$out/Fuub.vst3"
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
  verify_vst "$staging/Fuub.vst3"
  test "$(plutil -extract LSMinimumSystemVersion raw "$staging/Fuub.vst3/Contents/Info.plist")" = 15.5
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
  stage_vst "$contents/Resources/plugin.vst3"
  codesign --force --sign - "$out/FuubAU.component"
  codesign --verify --deep --strict "$out/FuubAU.component"
  ditto -c -k --keepParent "$out" "$root/fuub-mac-preview.zip"
  ditto -x -k "$root/fuub-mac-preview.zip" "$root/check-au"
  target="$root/check-au/FUUB/FuubAU.component"
  if (( ! local_build )); then
    mkdir -p "$HOME/Library/Audio/Plug-Ins/Components"
    installed="$HOME/Library/Audio/Plug-Ins/Components/FuubAU.component"
    test ! -e "$installed"
    ditto "$target" "$installed"
    target=$installed
  fi
  verify_vst "$root/check-au/FUUB/Fuub.vst3"
  verify_vst "$target/Contents/Resources/plugin.vst3"
  codesign --verify --deep --strict "$target"
  if (( local_build )); then
    test "$(plutil -extract CFBundleVersion raw "$target/Contents/Info.plist")" = 0.5.0
    test "$(plutil -extract AudioComponents.0.version raw "$target/Contents/Info.plist")" = 1280
    cmp "$out/FuubStandalone" "$root/check-au/FUUB/FuubStandalone"
    package=FYUB-DX-1-0.5.0-macOS-arm64.zip
    mv "$root/fuub-mac-preview.zip" "$root/$package"
    (cd "$root" && shasum -a 256 "$package" > SHA256SUMS.txt && shasum -a 256 -c SHA256SUMS.txt)
    echo "Local package $root/$package"
    echo "AU installation, auval and DAW checks pending."
    exit 0
  fi
  # Wait for the ephemeral runner’s registrar after installing the component.
  for attempt in {1..10}; do
    auval -a > "$root/units.log"
    if grep -E 'aumu +Fdx1 +Fuub' "$root/units.log"; then break; fi
    sleep 2
  done
  auval -v aumu Fdx1 Fuub
  xcrun clang++ -std=c++17 -fobjc-arc native/ui/auhost.mm -framework Cocoa -framework AudioToolbox -framework AudioUnit -o "$root/auhost"
  "$root/auhost" "$root/AU-panel.png"
  xcrun clang++ -std=c++17 -fobjc-arc -Inative/ui tests/macwindow.mm native/ui/mac.mm native/ui/panel.cpp -framework Cocoa -o "$root/macwindow"
  "$root/macwindow" "$root/Standalone-panel.png"
  ;;
device)
  command -v xcodegen || HOMEBREW_NO_AUTO_UPDATE=1 brew install xcodegen
  cp -R native "$root/mobile"
  cd "$root/mobile/ios"
  xcodegen generate
  xcodebuild -quiet -project FuubMobile.xcodeproj -target FuubMobile -sdk iphoneos -configuration Release ARCHS=arm64 SYMROOT="$root/device" CODE_SIGNING_ALLOWED=NO build
  deviceApp="$root/device/Release-iphoneos/FuubMobile.app"
  test -x "$deviceApp/PlugIns/FuubInstrument.appex/FuubInstrument"
  test -x "$deviceApp/FuubMobile"
  for bundle in "$deviceApp" "$deviceApp/PlugIns/FuubInstrument.appex"; do
    test "$(plutil -extract CFBundleShortVersionString raw "$bundle/Info.plist")" = 0.5.0
    test "$(plutil -extract CFBundleVersion raw "$bundle/Info.plist")" = 3
  done
  mkdir -p "$root/Payload"
  ditto "$deviceApp" "$root/Payload/FuubMobile.app"
  ditto -c -k --keepParent "$root/Payload" "$root/FUUB-0.5.0-unsigned.ipa"
  unzip -tq "$root/FUUB-0.5.0-unsigned.ipa"
  ;;
mobile)
  cd "$root/mobile/ios"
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
done
