# beaty

A mobile-first groove builder: a step sequencer with groove channels in the
style of Reason's ReGroove mixer, editable drum and synth patches, effects and
a mixer.

The app is one file, `index.html`, using plain Web Audio, with no dependencies
and no build step. Synthesised patches need nothing else. Sampled drums, basses
and keys come from `samples/` and are fetched the first time a patch uses them.

## Running it

Run `python3 -m http.server` in this folder and open http://localhost:8000.
Opening `index.html` directly also works, but without the samples. To try
it on a phone, host it anywhere static,
such as GitHub Pages (Settings → Pages → deploy from the `main` branch).

Grooves and patches are saved in the browser's local storage. Menu → Copy link
puts the whole groove in the URL after `#g=`.

The Menu shows the date and time of the version you have loaded. A git hook
stamps it on each commit that touches `index.html`. Turn the hook on once per
clone:

    git config core.hooksPath .githooks

## How the groove timing works

Notes stay on the grid. Groove is applied at playback, so changing it never
alters the pattern. For each hit, `feel()` works out, in 16ths:

    offset = template × amount × timing impact
           + shuffle (every second 16th)
           + slide / 240 ticks

- A template holds a timing, volume and length value for each of the 16 steps. The
  graph on the Groove tab shows the result with the sliders applied. Dragging a
  step copies the preset into the groove (`g.cus`), so edits travel with saved and
  shared grooves.
- Velocity and note length are scaled by the template in the same way, each with
  its own impact control.
- Random timing is added when the note is scheduled.
- Shuffle and slide are independent of the groove amount.
- Slide can be negative, so notes can play before their step. Each track keeps
  its own place in the pattern, and `tick()` schedules a note once its *grooved*
  time is near. It looks a few steps ahead, because a strong groove can push
  one step past the next.

Every track's drive stage is oversampled even when drive is off. Oversampling adds
a tiny delay, so all tracks have to share it or the groove would smear.

## Finding your way around the code

| What | Where in `index.html` |
| --- | --- |
| Samples and whole kits | `DR`, `TN` and `KITS`; sources and licences in [samples/README.md](samples/README.md) |
| Drum and synth patches | `PRE`, with parameters in `DP` and `SP` |
| Groove templates | `TPL` |
| Extra waveforms (organ, tine, vocal, pulse) | `HARM` |
| Starter grooves | `STARTERS` |
| Sound engine and effects | `class Engine` |
| Scheduling | `tick()` and `play()` |
| Screens | `PANEL` |
| Loading saved or shared grooves safely | `fix()` |

## To do

- **Change modes during the groove**, such as Dorian to Phrygian partway through.
  The key and scale are currently set once for the whole groove. Notes are stored
  as scale degrees, so they would follow a change; it needs a scale per pattern
  or bar, and `midi()` to look it up by position.
- **All twelve notes, not just the ones in the mode**, alongside mode changes or
  instead of them. beaty isn't aimed at novices, so the scale should guide, not
  restrict: show a full keyboard with the mode's notes marked. Storing an
  outside note as a scale degree plus a sharp or flat would let it follow a mode
  change too. Today the only way is the Chromatic scale, which loses the mode
  and limits the chord buttons to minor shapes.

## Alternatives

Other free tools that overlap with beaty, checked in December 2026. We found no
free phone tool with ReGroove-style channels: shared grooves you assign to
tracks, with separate control over timing, velocity and note length. That's
"none found", not proof there isn't one, and app stores got a lighter look than
the web.

Nothing here was tried hands-on. Tools marked * were checked only through search
summaries, because their sites couldn't be reached. The rest come from the
project's own docs or source.

| Tool | Runs on | Groove controls | Worth knowing |
| --- | --- | --- | --- |
| [Shuffle Drummer](https://shuffledrummer.com/online-drum-machine.html)* | Browser, including phones | Swing, per-track time shift (±50 ms), ready-made grooves, single hits dragged off the grid | Closest overall. Has a synth and effects. Saving and WAV export may need an account |
| [orDrumbox v2](https://github.com/cadeli/ordrumbox-v2) | Browser, with a phone layout; installs offline | Per-track swing and variation; no templates found | MIT. WAV and MIDI export |
| [Driftbox](https://github.com/emmettl/driftbox) | Browser; phones open to visuals, with the editor behind a button | Master swing, with an offset per voice | MIT. Synthesised 808, 909 and two 303s. Shares by link |
| [openDAW](https://github.com/andremichelle/openDAW) | Desktop browser only | Shared grooves assigned to instruments, clips or patterns: shuffle, time-bending curves, random, tick offset, and stacks of these | Closest on groove, but timing only. AGPL. Full DAW |
| [Super 909](https://audiokitpro.com/super909/)* | iPhone, iPad, Mac | Swing per drum | Drums only. Check for in-app purchases |
| [DBR-1](https://www.kvraudio.com/forum/viewtopic.php?p=9345765)* | Android | Swing; per-track control unconfirmed | 16 sample tracks and 4 synth parts. Reported as free with no ads or account |
| [Dubspot Groove](https://www.dubspot.com/groove)* | Browser; phone use unconfirmed | Swing, plus nudge per hit (up to 30 ms) | Appears to be drums only. Shares by link, WAV and MIDI export |

Ideas worth borrowing:

- **Drag a single hit off the grid** (Shuffle Drummer). beaty only shifts whole
  tracks.
- **Show which tracks share a groove, and split one off in a tap** (openDAW).
- **One master swing with an offset per track** (Driftbox), to move the whole
  feel at once.
