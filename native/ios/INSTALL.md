# FYUB DX-1 · 0.4.0 iOS Simulator preview

This package is for the arm64 iPhone and iPad simulators in Xcode on
Apple Silicon. It contains FuubMobile.app and an embedded FuubInstrument
Audio Unit extension. It cannot be installed on a physical iPhone or iPad.

1. Extract the entire ZIP into a new directory. Keep the .appex inside the app.
2. In Xcode launch one compatible iOS Simulator (iOS 16 or newer).
3. From Terminal in the extracted folder run
   `xcrun simctl install booted FuubMobile.app` and
   `xcrun simctl launch booted io.github.dzwerg.fuubmobile`.
   Use a simulator identifier instead of booted if several are running.
4. Open i-DX1, start at low volume and tap Start audio. Play the keys,
   test Panic and open Edit sound. Use Presets / values for the numeric
   controls. Close the editor to resume audio after interruptions.
5. To remove the app and its simulator data, use the simulator Home Screen.
   Back up any work you want to keep first.

For a physical device the developer must build and sign the application
and extension with a valid team, bundle identifiers and provisioning.
The separate unsigned device IPA needs signing for both targets before installation. No credentials are included.
The automated smoke test exercises the shared AU implementation, its
factory and view in the containing app. External host discovery, hardware
MIDI and audio, real multitouch and background recovery still need testing.
