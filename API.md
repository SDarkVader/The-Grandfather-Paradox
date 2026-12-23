# Meridian Works V · Engineering notes

**Spoilers ahead.** This document describes the mechanisms, consequences and test harness for The Last Crossing.

## Running and packing

The game runs from classic scripts loaded in the order listed in [index.html](index.html). Three.js is vendored. The runtime has no network dependency. `python3 pack.py` inlines the scripts and Three.js license into both HTML files in `dist/`. The Core edition injects [bench.json](bench.json), a checkpoint after carriage construction, before game initialization. Both editions use the same simulation. To reproduce the checkpoint and testing images see the checks below.

The main browser entry point is [game.js](game.js). [engine.js](engine.js) owns the mutable save object `S`. Calls to `init(defaults)` preserve existing fields. Normal saves use `meridian.v.01` and the workbench edition uses `meridian.v.01.bench`. Persistence depends on browser storage permissions and origin. Private sessions and some local file viewers can discard progress.

## From a hand movement to a crossing

1. Each station registers geometry with `station` and movable pieces with `bind`. The game raycasts against the scene, projects pointer motion onto a local axis or plane, and calls the part's constraint and release handlers. Its station tick updates dependent geometry, load, sound and interlocks. Focus changes the view direction and lens while keeping the player's floor position.
2. [water.js](water.js), [foundry.js](foundry.js), [orrery.js](orrery.js) and [race.js](race.js) supply the workshop mechanisms. [rigging.js](rigging.js) handles construction of the carriage. [assembly.js](assembly.js) tracks the two flyweights independently, the leaf saddle and the return fitting. The over-centre lever tests the assembly. An unbalanced pair cannot be pressed into the carriage.
3. [core.js](core.js) governs the spindle flats, windings, seals, sleeve, proof traces and transfer stroke. [chronology.js](chronology.js) snapshots the fitted engine in `S.incident` at `commitBuild()`. [passage.js](passage.js) handles the pilot sequence.
4. The survey station in 2140 uses each fault independently. [tide.js](tide.js) handles fluid transfer, [membrane.js](membrane.js) the folded shade, [cell.js](cell.js) the thermal wick and [optics.js](optics.js) the delayed signal. Relevant repairs must be complete before [forensics.js](forensics.js) can register the survey and recover a new sample from three wavefronts. `recordEvidence()` archives the build and remembers calibrations.
5. The return field opens after evidence is collected. In [present.js](present.js) a short stroke of the time brake rewinds the approach. A full stroke plays out the crossing. `observeNow()` marks the record witnessed. The dated ticket reopens the workbench. Combined heat and water damage diverts the first affected return through the 1847 foundation well.
6. `backToWorks()` preserves fitted choices, previous investigations and completed construction. The governor carries the previous trace for comparison. [notes.js](notes.js) reads these records for the journal. A successful crossing completes the chapter but still allows an experimental refit.

The internal era names predate the current story. `now` means the **1890 workshop**, `future` the **2140 survey station**, `home` **Now in 2026** and `past` the **1847 well**.

## Response model

Each three-digit test case selects a column for each successive row. These are test identifiers, never an input accepted by the player interface.

| Physical choice | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Flyweight radius | 0.18 m | 0.29 m | 0.40 m |
| Spring free span | 0.47 m | 0.40 m | 0.33 m |
| Return route | Bypass | Single | Double |

The two 8 kg masses contribute `16 r²` to hub inertia. Relative spring rate scales with inverse span cubed. The normalized shock, heat and lag curves in `stress()` are tuned gameplay approximations. A channel over 1 leaves corresponding damage. Shock ruptures a pier, heat burns the relay and lag admits a second train. Several faults create a cascade. With all three within tolerance, the train clears. This is a deterministic physical puzzle with multiple viable solutions. Repeating the same build reproduces the same incident.

There are 27 usable configurations, seven combinations of fault flags including the clear state, five crossing outcomes and three clear builds. The last expression in [validation.wl](validation.wl) independently enumerates the responses in Wolfram Language.

## Verification

Use a recent Node.js with npm and Python 3. The capture scripts target Linux with a writable `/tmp` and Chromium installed. Override `CHROMIUM` if the browser is outside `/usr/bin/chromium`.

```sh
npm install
npm test
npm run build
npm run shots
```

- `audio-test.cjs` exercises the Web Audio graph with an instrumented audio context. [audio.js](audio.js) synthesizes room ambience, motion and impacts. The speaker control changes the mix after a user gesture. Story dialogue appears as captions.
- `matrix.cjs` drives three sequences of nine trips, split between desktop, portrait and landscape. `simulate.cjs` uses real Three.js transforms and hit tests with a stub renderer. Tests place the player at valid floor locations, then issue synthetic pointer events. They cover two workshop orders, the Core checkpoint, rejected moves, sampling, short and full brake strokes and a return with the previous settings intact.
- To repeat a collision, cascade and safe crossing in one journal, run `node simulate.cjs --quick 111 120 021`.
- `npm run shots` captures scripted save states, repacks the game and runs [check.cjs](check.cjs) in headless Chromium. It samples the live audio mix before, during and after mute, checks walking and fixed-position focus, drags the brake and return strip and seats a flyweight at portrait size. It uses controlled frame steps for reproducible images. These checks do not measure real-device performance.
- The README images are the captures `/tmp/mwv-{bed,breach,solar,glass,crossing}.jpg` copied to `screenshots/` as `core-1890.jpg`, `breach-2140.jpg`, `shield-2140.jpg`, `archive-2140.jpg` and `crossing-2026.jpg`, respectively.
