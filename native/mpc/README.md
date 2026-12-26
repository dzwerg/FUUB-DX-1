# FUUB DX-1 · MPC instrument preview 0.5.0

This experimental build contains both ARM32 and ARM64. Keep them together.
Use MPC OS 3.10.1 or later and enable Enhancements and External Plugin Support
in Preferences under Enhancements (Beta). MPC Sample only accepts effects,
so this instrument cannot run there.

Back up any previous FUUB version first. Extract the ZIP and copy the
complete **FUUB - VST - FUUB DX-1** folder into **VST2 Plugins** at the
root of an SD card or USB drive. Load from External Plugins. Leave both
libraries, the manifest, notices and skins in place. To uninstall, close
the project and remove the copied folder from the drive.

Start at low volume with a single pad. MAIN contains Blend, Volume, Mode,
Split, Chorus, Reverb and FX bypass. SOUND selects the part algorithm,
feedback, filters, converter and modulation. ENV sets amplitude and filter
ADSR. The remaining pages edit pairs of operators. Switch on Fixed to
use Hz instead of Ratio. Play a new note after editing a part.

Tap Random A or B on MAIN for one part, the turquoise Everything die or the red Chaos die for both parts,
effects and blend, or FX for effects only. On SOUND use Algo, Filter or
LFO. Filter includes its envelope. On paired operator pages use the die
below the desired operator or All OP for all six in that part. Undo
restores one roll at a time (up to 64 until reset). Commands run on the
next processing block and do not change Volume, Mode, Split or Q-Links.
Use the supplied skins together with these two binaries.

Owner-approved Live II test with 0.4.1: 6–8 Dual notes were playable.
Allow for brief CPU peaks above 90% when releases overlap. See PERFORMANCE.md
in the repository for the test conditions and software comparisons.

0.5.0 adds 128 named Factory XPLs to the MPC preset browser. Browse by
folder or step through the list. Save changes in User. The hardware result
above applies to the earlier 0.4.1 renderer, retained here unchanged.
