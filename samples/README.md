# Recorded sounds

These files were made by other people and keep their own licences. The CC0 ones
need no credit. **The Rhodes and Wurlitzer must be credited wherever they're
used**; beaty does that under Menu → Credits.

| Files | Source (commit) | What it is | Licence |
| --- | --- | --- | --- |
| `drums/dusty-*` | [sfzinstruments/karoryfer.gogodze-phu-vol-ii](https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-ii) (`69a0274cdc39`) | Gogodze Phu Vol II, "retro" mic | CC0 1.0 |
| `drums/jazz-*` | [sfzinstruments/virtuosity_drums](https://github.com/sfzinstruments/virtuosity_drums) (`9f04cf9a7345`) | Virtuosity Drums, "lofi" set and close-mic percussion | CC0 1.0 |
| `drums/x0xproc1-*`, `x0xproc2-*`, `synthkit-*`, `distkit-*`, `sdbkit-*` | [stargatedaw/stargate-sample-pack](https://github.com/stargatedaw/stargate-sample-pack) (`dbfd6ec52d4e`) | Fugue State Audio drums, from the Stargate sample pack | CC0 1.0 |
| `drums/vcsl-*`, `tones/piano-*`, `vibes-*`, `marimba-*`, `kalimba-*` | [sgossner/VCSL](https://github.com/sgossner/VCSL) (`7f9e4b50cf48`) | Versilian Community Sample Library | CC0 1.0 |
| `tones/swagbass-*` | [sfzinstruments/karoryfer.swagbass](https://github.com/sfzinstruments/karoryfer.swagbass) (`9d10fcae71af`) | Swagbass | CC0 1.0 |
| `tones/upright-*` | [sfzinstruments/karoryfer.meatbass](https://github.com/sfzinstruments/karoryfer.meatbass) (`ac9e859564bd`) | Meatbass, pizzicato | CC0 1.0 |
| `tones/rhodes-*` | [sfzinstruments/jlearman.jRhodes3c](https://github.com/sfzinstruments/jlearman.jRhodes3c) (`a61459a0cbf9`) | jRhodes3c by Jeffrey Learman, based on [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `tones/wurlitzer-*` | [sfzinstruments/GregSullivan.E-Pianos](https://github.com/sfzinstruments/GregSullivan.E-Pianos) (`8c3e581acda3`) | Wurlitzer EP200 by Greg Sullivan | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

**Changes made:** a few notes and hits picked from each source, mixed to mono,
trimmed, faded, level-matched and converted to MP3. Soft drum hits are stored at
40% of the hard level. The Rhodes and Wurlitzer loops were rendered out to about
four seconds with a fade.

## Adding a sound

Add the file here and a line at the **end** of `DR` (drums) or `TN` (tones) in
`js/core/sounds.js`. Saved and shared grooves store a position in those lists, so
reordering or removing a line changes what existing grooves play.
