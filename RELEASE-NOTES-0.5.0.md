# FYUB DX-1 0.5.0 · Freigabekandidat

[Studio spielen](https://dzwerg.github.io/FUUB-DX-1/studio/) · [Installation](https://github.com/dzwerg/FUUB-DX-1/blob/work/wp01/INSTALL-DE.md) · [Prüfprotokoll](https://github.com/dzwerg/FUUB-DX-1/blob/work/wp01/TESTING.md)

## Neu in 0.5.0

- Die Factory-Bank bietet 128 eigene Klänge in zehn Kategorien mit 99 Single-, 19 Dual- und zehn Split-Programmen. Eigene Änderungen vor dem Wechsel speichern.
- Im WEB-Studio sitzen MIDI-Eingang und REC WAV in der Kopfzeile. Make MPC Pack exportiert einzelne Klänge, Kategorien, belegte User-Slots oder die vollständige Bank als gesampelte Keygroups. Die ganze Bank braucht rund 3 GB.
- Die FM Academy enthält 123 Lektionen auf Deutsch, Englisch und Tagalog. Wer alle regulären Lernziele abschließt, schaltet die satirischen Bonuslektionen 399 und 400 frei.
- Die bestehende Klangerzeugung, die beiden Randomizer und der optimierte MPC-Renderer aus 0.4.1 bleiben erhalten. Die bestehenden FUUB-Kennungen bleiben aus Kompatibilitätsgründen bestehen.

## Downloads

Im Entwurf liegen die WEB-Version, Windows x64 und Linux x86-64 mit Standalone und VST3, ein gemeinsames ARM32/ARM64-Paket für MPC, das Schwung-Modul für Ableton Move sowie zwei iOS-/iPadOS-Pakete mit AUv3. Das separate Mac-mini-Quellpaket bereitet Standalone, VST3 und AUv2 für die lokale Kompilierung vor. Die genauen Dateinamen und Schritte stehen in INSTALL-DE.md. Vor dem Entpacken die Dateien mit SHA256SUMS.txt vergleichen.

## Stand der Prüfung

Die öffentliche WEB-Version, die entpackten Desktop-Pakete für Windows und Linux, die Simulatoren für iPhone und iPad, die MPC-Softwaretests und die Schwung-Emulation haben ihre Prüfungen bestanden.

Die Geräte-IPA braucht gültige Signaturen und Profile für App und Erweiterung. Der Mac-Build, auval und die Tests auf echten Geräten und in externen Hosts stehen aus. Die Messung auf der MPC Live II gilt für 0.4.1. Lange überlappende Ausklänge führten dabei zu CPU-Spitzen über 90 %. Für den Betrieb mit der neuen Bank die Auslastung auf dem Gerät prüfen.

Die Binärpakete warten auf die Freigabe durch den Eigentümer.
