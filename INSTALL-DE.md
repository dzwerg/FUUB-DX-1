# FYUB DX-1 · Installation und Abnahme

**0.4.0 Preview** · [GitHub-Releases · Entwurf v0.4.0-preview mit Zugriffsberechtigung](https://github.com/dzwerg/FUUB-DX-1/releases)

Die Binärpakete sind unveröffentlicht. Das [Web-Studio](https://dzwerg.github.io/FUUB-DX-1/studio/)
ist öffentlich spielbar. Die Nummern 003 und 002 bezeichnen die beiden Web-Oberflächen.

| Plattform | Datei |
| --- | --- |
| Web | `FYUB-DX-1-Web-0.4.0.zip` |
| Windows x64 | `FUUB-DX-1-0.4.0-preview-windows-x64.zip` |
| Linux x64 | `FUUB-DX-1-0.4.0-preview-linux-x64.tar.gz` |
| macOS ab 15.5 auf Apple Silicon | `FUUB-DX-1-0.4.0-preview-macOS.zip` |
| iOS und iPadOS ab 16 inkl. AUv3, unsigniert | `FUUB-0.4.0-unsigned.ipa` |
| iPhone- und iPad-Simulator auf Apple Silicon | `FYUB-DX-1-0.4.0-iOS-Simulator.zip` |
| MPC ARM32 und ARM64 | `fuub-dx-1-0.4.1-mpc.zip` |
| Ableton Move mit Schwung | `fuub-dx-1-0.4.0-move-schwung.tar.gz` |

Vor dem Entpacken den SHA-256-Wert der jeweiligen Datei mit der Zeile
in `SHA256SUMS.txt` vergleichen. Bei Abweichung die Datei erneut laden.
Im Downloadordner unter Windows mit PowerShell `Get-FileHash -Algorithm SHA256 -LiteralPath .\FUUB-DX-1-0.4.0-preview-windows-x64.zip`
ausführen. Unter Linux `sha256sum DATEINAME` und auf dem Mac
`shasum -a 256 DATEINAME` verwenden. Den Platzhalter durch den Paketnamen ersetzen.

## Web DX-1

[Studio 003 öffnen](https://dzwerg.github.io/FUUB-DX-1/studio/) oder
[Classic 002 spielen](https://dzwerg.github.io/FUUB-DX-1/). Es ist keine
Installation erforderlich. Bei niedriger Lautstärke **Start audio** wählen,
A D G halten und loslassen. **Esc** und **Panic** beenden alle Stimmen.
Der [Spielerleitfaden](https://dzwerg.github.io/FUUB-DX-1/studio/guide.html)
erklärt die Klangerzeugung, Teacher, MIDI und den Dateiaustausch.

Für den lokalen Betrieb das Web-ZIP entpacken und im Ordner
`FYUB-Web` mit vorhandenem Python 3 einen lokalen Server starten.

- Windows — `py -3 -m http.server 8111 --bind 127.0.0.1`
- macOS oder Linux — `python3 -m http.server 8111 --bind 127.0.0.1`

Dann [lokales Studio](http://127.0.0.1:8111/studio/) öffnen. Strg+C
im Terminal beendet den Server. Studio benötigt eine sichere Webadresse
oder localhost. Ein Doppelklick auf die HTML-Datei reicht dafür nicht.

**Eigene Klänge sichern.** Lokale Browser-Speicherplätze gehören zum
Browserprofil und zur Webadresse. Vor dem Wechsel .fuub exportieren und
ursprüngliche .syx-Dateien aufheben. Das Desktop-Format speichert beide
Klänge mit Syntheseparametern. Studio rundet Blend und Effekte auf ganze
Prozentwerte und übernimmt die aktive Stimmung. MIDI-Zuordnungen und
DX7-Metadaten gehören nicht zum .fuub-Format.

## Würfel in Studio und im nativen Editor

Im freien Spiel ändert der Würfel neben A oder B nur diese Engine.
Der türkise Würfel **Everything** wählt eine von acht Klangfamilien.
Der rote Würfel **Chaos** erlaubt extremere Klänge bei höchstens
0,5 s Attack und 3 s Release. Beide ändern beide Engines, die Effekte
und den A/B-Mix.
**OP** wirkt auf den im Diagramm gewählten Operator, **All OP** auf alle
sechs der gewählten Engine. Der Würfel an der Algorithmusnummer ändert
nur die Verschaltung. **Filter** umfasst auch die Filterhüllkurve.
**LFO** ändert Geschwindigkeit und Tiefe. **FX** würfelt Bypass und
die Anteile von Chorus und Hall. Mit **Undo** jeweils einen Wurf zurücknehmen.
Nach der Änderung eine neue Note spielen. Single spielt immer Engine A.

## Desktop 0.4.0 · Testversionen

Die macOS-Version ist nicht notarisiert. Der Ordner `FUUB` im Mac-ZIP
enthält Standalone, VST3 und AUv2. Standalone und AUv2 benötigen Apple
Silicon. Die VST3 enthält arm64 und x86_64. Die CI prüfte Apple Silicon.

Jedes Paket in einen neuen Ordner entpacken. Vorhandene Installationen
und Presets vorher sichern. Für das Plug-in die DAW schließen, das
**gesamte Verzeichnis Fuub.vst3** kopieren und den Suchlauf in der DAW
wiederholen. Der Instrumentenname kann wegen der bestehenden Kennungen
als FUUB DX-1 erscheinen. 32-Bit-Audiosamples in der DAW verwenden.

| Paket | Standalone im entpackten Ordner | Ziel für das Plug-in |
| --- | --- | --- |
| Windows x64 | `FuubStandalone.exe` | `C:\Program Files\Common Files\VST3\` oder VST3-Ordner der DAW |
| macOS Apple Silicon | `./FuubStandalone` | `~/Library/Audio/Plug-Ins/VST3/` |
| Linux x86-64 | `./FuubStandalone` | `~/.vst3/` |

- Unter Windows kann die Visual-C++-Laufzeit x64 erforderlich sein.
  Linux benötigt X11 und eine kompatible Laufzeit mit GLIBC_2.38 sowie GLIBCXX_3.4.32. Der getestete
  Linux-Build stammt aus Ubuntu 24.04.
- Unter macOS die vollständige `FuubAU.component` nach
  `~/Library/Audio/Plug-Ins/Components/` kopieren. Die eingebettete
  VST3 bleibt darin. Bei einer Sperre durch Gatekeeper auf eine signierte
  Version warten. Sicherheitseinstellungen unverändert lassen.
- Im Terminal mit `--self-test` den virtuellen Audiotest aufrufen.
  Für die grafische Oberfläche ohne Argumente starten. `--midi-list`
  listet Geräte auf, `--midi 0` öffnet den ersten Eingang.
  `--console` öffnet die Befehlsoberfläche mit DX7-Dateiaustausch.
  Weitere Beispiele stehen in INSTALL.md im Paket.
- Die 16 Standalone-Speicherplätze liegen im persönlichen Ordner unter
  `FYUB DX-1/Slot-1.fuub` bis `Slot-16.fuub`. Die DAW verwaltet
  Plug-in-Zustände. Zum Entfernen DAW schließen, nur die kopierten
  Plug-ins und den Programmordner entfernen und neu scannen.

## MPC ARM32 und ARM64

Der Eigentümer hat MPC 0.4.1 auf der Live II freigegeben. Vorher
erreichten 2–3 Single-Noten 80–90 % CPU. Mit 0.4.1 waren 6–8 Dual-Noten
spielbar. Überlappende Release-Phasen brachten die CPU kurz über 90 %.
Bei langen Ausklängen daher Reserven einplanen.

MPC OS ab 3.10.1 verwenden. Unter **Preferences → Enhancements (Beta)**
die Optionen **Enable Enhancements** und **External Plugin Support**
aktivieren. Das ZIP entpacken. Den vollständigen Ordner
`FUUB - VST - FUUB DX-1` in `VST2 Plugins` im Stammverzeichnis
einer SD-Karte oder eines USB-Laufwerks kopieren. Beide ARM-Bibliotheken,
Skins und Manifest zusammenlassen. Unter **External Plugins** laden.
MPC Sample unterstützt dieses Instrument nicht. Auf einem echten Gerät
die Erreichbarkeit aller elf Seiten prüfen, besonders der Seiten 7–11.
Zum Entfernen das Projekt schließen und nur diesen Plug-in-Ordner entfernen.

Auf **MAIN** liegen die globalen Würfel, FX und Undo. Auf **SOUND** sind
Algo, Filter und LFO direkt erreichbar. Auf den Operatorseiten hat jeder
Operator seinen eigenen Würfel. **All OP** betrifft die zugehörige Engine.
Zum Testen einen Klang speichern, würfeln und Undo drücken. Danach Klang,
Lautstärke, Splitpunkt und die Anzeige aller Regler vergleichen.

## Ableton Move mit Schwung / Move Anything

Das Archiv `fuub-dx-1-0.4.0-move-schwung.tar.gz` ist für den Schwung-Modulhost
mit API v2 bestimmt. Es setzt eine vorhandene kompatible Installation
voraus. Projekte sichern. Den Ordner `fuub-dx-1` aus dem Archiv unter
`modules/sound_generators/` ablegen. Schwung neu laden und in einer
Chain **FUUB DX-1** wählen. Über die Host-Aktionen **Everything**,
**Chaos** und **Undo** aufrufen. Nach jedem Wurf eine neue Note spielen.
Die Datei `fuub-dx-1/INSTALL.md` im Paket beschreibt auch die Deinstallation.

## iPhone und iPad mit AUv3

App und Erweiterung tragen Version 0.4.0, Build 2. Die IPA enthält
`Payload/FuubMobile.app` mit `PlugIns/FuubInstrument.appex`.
Die Geräte-IPA ist **unsigniert**. App und eingebettete
Erweiterung benötigen jeweils gültige Signaturen und passende Profile.
Ohne diese lässt sich die IPA nicht direkt installieren. Für einen
eigenen Xcode-Build unter `native/ios` mit XcodeGen das Projekt erzeugen,
für beide Targets das eigene Team und eindeutige Bundle-IDs einrichten,
dann auf ein verbundenes Gerät bauen.

Das separate Simulator-ZIP enthält eine arm64-Simulator-App und die eingebettete Erweiterung.
Es ist keine Geräte-IPA. Auf einem Mac mit Apple Silicon in Xcode einen
iPhone- oder iPad-Simulator ab iOS 16 starten. Im entpackten Verzeichnis
`FYUB-Simulator` die folgenden Befehle verwenden.

```sh
xcrun simctl install booted FuubMobile.app
xcrun simctl launch booted io.github.dzwerg.fuubmobile
```

Die App heißt i-DX1. **Start audio** und **Edit sound** öffnen den
Spielbetrieb und den Editor. **Presets / values** führt zu den Zahlenwerten.
Ein Gerätebuild erfordert gültige Apple-Signierung und Provisioning für
App und Erweiterung. Der Test der AUv3-Factory innerhalb der App deckt
die Erkennung durch eine externe Host-App nicht ab.

## Softwareprüfung

Die Paketprüfungen umfassen Web im Browser, Desktop-Hosttests, VST3-Validator,
macOS auval, iPhone- und iPad-Simulator, MPC-Simulation und den Live-II-Spieltest und das Move-Modul
in AArch64-Emulation. An der Geräte-IPA wurden Paketstruktur, Zielplattform,
App und Erweiterung geprüft. Die iOS-Laufzeittests liefen im Simulator.
[Prüfnachweise](https://github.com/dzwerg/FUUB-DX-1/blob/work/wp01/TESTING.md)

## Noch durch den Eigentümer zu prüfen

1. Web auf einem echten iPad in Chrome und mit echtem Audioausgang testen.
   Mehrfingerakkord, Abbruch, Tabwechsel, Sperren, Rückkehr und Neustart prüfen.
2. Physische MIDI-Geräte, Sustain, Pitch Bend, Druck, MIDI Learn und
   Panic testen. Bei 44,1 und 48 kHz mit wenigen Noten beginnen, die
   Last steigern und hörbare Aussetzer mit Puffergröße dokumentieren.
3. Standalone und Plug-ins in den gewünschten DAWs prüfen. Projekt
   speichern, erneut öffnen und Klang, Automation, Offline-Export,
   Sample-Rate-Wechsel und Notenende vergleichen.
4. Auf der MPC Live II noch Q-Links, die neue Single-Grenze,
   Speicherabruf und Wechsel der Touch-Seiten festhalten.
5. Signierte iPhone- und iPad-App, AUv3 in externer Host-App, Zoom,
   Multitouch, Unterbrechungen und Zustandsabruf prüfen.
6. Auf Ableton Move unter Schwung das Modul laden, MIDI, Stereoausgang,
   beide Würfel, Undo, Projektabruf und Last bei Akkorden prüfen.

Die automatisierten Prüfungen belegen Softwareverhalten unter den
beschriebenen Testbedingungen. Die maximale aussetzerfreie Stimmenzahl
hängt vom Gerät und seiner Auslastung ab.
