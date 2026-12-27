# beaty

A mobile-first groove builder: a step sequencer with groove channels in the
style of Reason's ReGroove mixer, editable drum and synth patches, effects and
a mixer.

It's one file, `index.html`, using plain Web Audio. There are no dependencies
and there's no build step. The only thing it loads is the Archivo font, and it
falls back to a system font offline.

## Running it

Open `index.html` in a browser. To try it on a phone, host it anywhere static,
such as GitHub Pages (Settings → Pages → deploy from the `main` branch).

Grooves and patches are saved in the browser's local storage. Menu → Copy link
puts the whole groove in the URL after `#g=`.

## How the groove timing works

Notes stay on the grid. Groove is applied at playback, so changing it never
alters the pattern. For each hit, `feel()` works out, in 16ths:

    offset = template × amount × timing impact
           + shuffle (every second 16th)
           + slide / 240 ticks

- Velocity and note length are scaled by the template in the same way, each with
  its own impact control.
- Random timing is added when the note is scheduled.
- Shuffle and slide are independent of the groove amount.
- Slide can be negative, so notes can play before their step. Each track keeps
  its own place in the pattern, and `tick()` schedules a note once its *grooved*
  time is near.

Every track's drive stage is oversampled even when drive is off. Oversampling adds
a tiny delay, so all tracks have to share it or the groove would smear.

## Finding your way around the code

| What | Where in `index.html` |
| --- | --- |
| Drum and synth patches | `PRE`, with parameters in `DP` and `SP` |
| Groove templates | `TPL` |
| Extra waveforms (organ, tine, vocal, pulse) | `HARM` |
| Starter grooves | `STARTERS` |
| Sound engine and effects | `class Engine` |
| Scheduling | `tick()` and `play()` |
| Screens | `PANEL` |
| Loading saved or shared grooves safely | `fix()` |
