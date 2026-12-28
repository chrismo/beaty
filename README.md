# beaty

A mobile-first groove builder: a step sequencer with groove channels in the
style of Reason's ReGroove mixer, editable drum and synth patches, effects and
a mixer.

The app is a page and a few small scripts using plain Web Audio, with no dependencies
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
stamps it on each commit that changes the app, along with the `?v=` on each file
so browsers never mix old and new ones. Turn the hook on once per clone:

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

There are two layouts over the same groovebox, sharing saved grooves:
`index.html` is the classic one with five tabs, and `zoom.html` makes the timeline
the whole screen, so you dive from the groove into a track, a bar and a step.

`js/core/` is the groovebox itself. `js/ui/` is the classic screens, most of which
the zoom layout reuses in its slide-up panels. `js/zoom/` is what only the zoom
layout needs. In both, new controls go where the thing they act on is; in the zoom
layout, a level's main screen only gets what you'd use while the beat is playing.
A panel opened from a track only changes that track, and what tracks share, such as
the delay and reverb, is opened from the top level. The exception is shaping a groove
other tracks use, where the panel says which ones.

| What | Where |
| --- | --- |
| Samples and whole kits | `DR`, `TN` and `KITS` in `core/sounds.js`; sources and licences in [samples/README.md](samples/README.md) |
| Drum and synth patches | `PRE` in `core/sounds.js`, with parameters in `DP` and `SP` |
| Extra waveforms (organ, tine, vocal, pulse) | `HARM` in `core/sounds.js` |
| Groove templates and timing | `TPL` and `feel()` in `core/groove.js` |
| Starter grooves | `STARTERS` in `core/starters.js` |
| Loading saved or shared grooves safely | `fix()` in `core/state.js` |
| Sound engine and effects | `class Engine` in `core/engine.js` |
| Scheduling | `tick()` and `play()` in `core/transport.js` |
| Screens | `PANEL` in `ui/screens.js`, and what buttons do in `ui/actions.js` |
| Sliders that don't fight scrolling | `ui/controls.js` |
| Notes, scales and chord types | `js/core/notes.js` |
| The piano keyboard | `js/ui/keyboard.js` |
| Zoom levels and what each one offers | `LEV` and `SHEET` in `zoom/levels.js` |
| Zoom drawing, pinching and tapping | `place()`, `lane()` and `hit()` in `zoom/timeline.js` |

There is no build step. These are plain scripts, not modules, so the page still
opens straight from a file. They share one set of names, and `index.html` loads
them in order: `state.js` builds a starter groove as it loads, so everything it
needs comes first. `core` still touches the page in a few places (the Play, tempo, Undo
and Redo controls, the message box, `draw()` and `marks()`), so other screens
need to provide those.

## To do

Planned work is tracked in the [issues](https://github.com/chrismo/beaty/issues).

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
