# Meridian Works · Engineering notes

**Spoilers ahead.** This document describes the mechanisms, consequences and test harness for The Last Crossing.

## Running and packing

The launcher source is in `title/`. Edit the title composition in `menu.html`, controls in `menu.js`, local storage in `ledger.js`, the scene lighting in `light.js`, the instrument deck in `desk.py`, the bearing drawing in `drawing.js` and cut lettering in `wordmark.py`. The Three.js runtime loads the classic scripts listed in [game.html](game.html). `python3 pack.py` inlines the game, fonts, compressed scenery and licenses into `index.html`, emits `sw.js` and refreshes the two direct-play files under `dist/`. Serve the repository root. There is no CDN or API dependency at play time.

### Landscape rendering

The installed game requests landscape through the manifest and [landscape.js](landscape.js). If the OS refuses, [pack.py](pack.py) swaps the launcher dimensions and rotates the game frame and top-layer menus. The game receives landscape coordinates. The field journal freezes scene time until dismissed.

The title uses the open pod, workshop, glass hall and flooded works from the VTX blueprint plus the crossing. `backdrop()` derives the plate from the active timeline. Unrepaired heat, water and signal faults affect the glass hall separately. The trains under the lettering pass after a witnessed successful crossing.

On high-density WebGL 2 displays, [hall.js](hall.js) draws at up to 3.5 device pixels per CSS pixel and 4.35 million pixels total. The shadow map is 2048². [game.js](game.js) steps down resolution under sustained load and back up with headroom. Hit tests remain in CSS coordinates.

### Saving and continuing

The title page hosts the running game in a same-origin `srcdoc` frame. It starts the child with a snapshot and receives the full `S` state plus player pose through the per-session host. A stale frame cannot save over another slot. The pause control stops simulation and sound. On a cold load the camera restores to a valid saved position, with the pilot harness released, power at rest and transient gestures reset. Pending timed actions may have to be repeated. The game persists on pointer release, backgrounding and roughly every two seconds during play.

The device key is `grandfather.meridian.library.1` with schema version 1. The root stores active profile ID, sound, motion and profiles. Each profile owns its active slot and a list of independent saves. Each save has a stable ID, name, mode, modification time, game state and up to six pre-press snapshots. A new branch copies the selected state and leaves the source save unchanged. Profiles and slots can coexist without sharing evidence. Storage writes check the previous revision and read back the new value. A conflict or failed write is reported. Game releases use an independent build identifier. Future changes to mandatory fields require a migration before validation in `openLibrary()`.

Standalone V saves under `meridian.v.01` and `meridian.v.01.bench` on the same origin are copied into the initial profile when compatible. New workbench runs use [bench.json](bench.json). An installed app and a browser may have separate origins or storage partitions.

### Build and deploy

GitHub Pages serves `main` at `/(root)` over HTTPS. Keep `.nojekyll` and relative URLs. The release identifier covers the packed document, manifest, icons and worker source. The service worker checks the release identifier before caching the new document. A waiting update is offered on the menu and pause screen. The current page keeps running until the player chooses to reload or closes all tabs. Only this app's old caches are removed on activation. Browser saves live separately.

1. Edit the sources, bump the display version in `package.json` for a release and run `npm run check`.
2. Review the changes, including generated `index.html`, `sw.js` and both `dist/` files. Commit them together to `main`.
3. After GitHub Pages deploys the commit, run `npm run test:live` to check the HTTPS version in a clean browser context. Publication may lag the Git push.

## From a hand movement to a crossing

1. Each station registers geometry with `station` and movable pieces with `bind`. The game raycasts against the scene, projects pointer motion onto a local axis or plane, and calls the part's constraint and release handlers. Its station tick updates dependent geometry, load, sound and interlocks. Part contact preserves camera pose. The player can aim by dragging empty space, tap a grip for a framed inspection, and double-tap open floor to walk. The eye gives one temporary cue.
2. [water.js](water.js), [foundry.js](foundry.js), [orrery.js](orrery.js) and [race.js](race.js) supply the workshop mechanisms. [rigging.js](rigging.js) handles construction of the carriage. [assembly.js](assembly.js) tracks the two flyweights independently, the leaf saddle and the return fitting. The over-centre lever tests the assembly. An unbalanced pair cannot be pressed into the carriage.
3. [core.js](core.js) governs the spindle flats, windings, seals, sleeve, proof traces and transfer stroke. [chronology.js](chronology.js) snapshots the fitted engine in `S.incident` at `commitBuild()`. [passage.js](passage.js) handles the pilot sequence.
4. The survey station in 2140 uses each fault independently. [tide.js](tide.js) handles fluid transfer, [membrane.js](membrane.js) the folded shade, [cell.js](cell.js) the thermal wick and [optics.js](optics.js) the delayed signal. Relevant repairs must be complete before [forensics.js](forensics.js) can complete the investigation. The first passage uses the original survey. Later visits use `investigation(S)` in chronology.js and store a single route in `S.negative.instrument`. When all relevant repairs are calibrated, the `known` route goes straight to Now and records the build at transfer. `recordEvidence()` archives the build and remembers calibrations.
5. The return field opens after evidence is collected. In [present.js](present.js) a short stroke of the time brake rewinds the approach. A full stroke plays out the crossing. `observeNow()` marks the record witnessed. After failure the dated ticket reopens the workbench. Combined heat and water damage diverts the first affected return through the 1847 foundation well.
6. `backToWorks()` preserves fitted choices, previous investigations and completed construction. The governor carries the previous trace for comparison. [notes.js](notes.js) reads these records for the journal. A successful crossing completes the chapter in Now. Use a checkpoint to branch.

The internal era names predate the current story. `now` means the **1890 workshop**, `future` the **2140 survey station**, `home` **Now in 2026** and `past` the **1847 well**.

## Story and recovery in 0.9.2

The host sets `firstVision` on a new story. `passengerView` draws a separate ten-second prologue with the workshop underneath. A save during it resumes at the start of the vision. Finishing clears `S.premonition` and leaves the crossing records untouched. The home scene uses the real build and the archive. `backToWorks()` retains the recorded attempt and opens the bed. `reopenBed()` reverses only a pending proof. Governor withdrawal and pause share this path.

Large touch displays starting at 600 CSS pixels on the short side have a separate adaptive pixel budget, 1024 shadow maps and six shadow refreshes per second. Run `npm run test:density` for the phone and tablet checks. Emulated load verifies the policy. Measure frame pacing on device before tuning it further.

## Workshop mechanisms

**Waterworks.** The pans accept three weights each. Suspended weights do not load a pan. Head is the signed difference and flow the total. At 10 against 4 the correct readings are 6 and 14. The cap must unload to reset. The accumulator stroke releases the keel after the belt is transferred.

**Transit.** [orrery.js](orrery.js) integrates unequal pendulums at 240 Hz. Crosshead displacement sets the angle of each outer trunnion through a slotted lever. The two inner journals also advance on a clock. Capturing the shutters stores both angles and the clock phase. During the transfer, the two outer rings and their inner carriers wind through whole turns. The final angles and beam source are the same after playback, an interruption or a reload. The reflected beam starts at the world position of the current globe. Catching the first port releases four hinged leaves. Pushing the edge clears the second port. A deliberate return to the first port unloads the catch. A stationary tap preserves it. The second reflection reverses the casting. Two hinged handles unfold. Lifting the bar 245 mm releases the seat and restarts the train. A shorter pull drops back. The bar is reparented to the carriage in [rigging.js](rigging.js). A save between reflection and pickup restores an open grip. Completed saves keep the seat and park the fork up. Replaying a stroke sets `recheck` without spawning a second part.

**Framing.** [game.js](game.js) projects the eight corners of a working volume from the current eye. `frameVolume` finds angular limits and a lens scale for that screen. `inspectField` selects the working area at the tap height. `reveal` lists the fields, travel times and optional holds for the fork arrest, mirror turnover, release, pressure lift, casting, docking and canopy seal. `advanceAngles` interpolates the shortest yaw, pitch and log magnification. Working views preserve the player position. Back restores the pre-inspection direction and magnification.

**Transit transfer.** The fork arrest begins the climb along the right guide. In [orrery.js](orrery.js), `conduct` advances the two scale traces and guided contacts. Shaft travel sets the roller angle. A separate clutch phase turns the journals. `transitPass.t` also drives the temporary camera. In [game.js](game.js), `transitRail` stores time, lens position and aim in rack coordinates, vertical field of view in degrees and roll in radians. `railValue` interpolates the knots with a cubic Hermite curve. `travelLens` blends into the shot, passes the right contact, holds beneath the instrument and blends back into the mirror view at 10.72 seconds. The camera never writes its travelling coordinates to the player or the save.

A scene tap during the ride consumes that tap, stops its sound and hands control back at the mirror. Movement input stays disabled until the back arrow releases inspection. Only the physical state persists through reload. The fork must engage before the shot can start. An early fork rebounds, and a deliberate replay on a completed timeline keeps the earned seat. A routine grip pickup has no camera move.

**Foundry.** The bridge winch raises the ring by its bail. The centre moves to keep the lifting pin under the trolley as the casting tips upright. The carriage delivers it to the transfer well. The load appears at the bearing rail once the casting is below the floor. The underground route is implied. A reload after extraction restores the delivered part.

**Pod.** [rigging.js](rigging.js) controls delivery, while [pod.js](pod.js) models hull alignment, linked shoes and the hatch. [pod-seat.js](pod-seat.js) supplies the folding seat and [pod-lift.js](pod-lift.js) solves both gripper arms. At full stroke each arm has about 0.202 m of extension left. [pod-hall.js](pod-hall.js) builds the gallery. The launcher derives a new independent pod slot from the workbench snapshot with the hull catches, seat, canopy and core undone. Physical constraints govern assembly. The three core choices below determine the branching history.

**Installation camera.** `releaseShots` in [game.js](game.js) stores world-space camera position, aim, field of view and roll. The temporary lens blends back into the current player's view. The grip has already been released. A scene tap is consumed by the shot and cannot operate whatever is behind it. The four moments have separate causes.

| Release | Physical consequence | Camera |
| --- | --- | --- |
| `unship` | The unloaded pin clears, the collet closes, the drum carriage extends past the canopy and winds the block home. | Pull away from the lower block to reveal the transferred hull. |
| `interlock` | The last seated shoulder leads three staggered pairs of hooks. The toggle turns and the pads unload. | Travel along that shoulder, then cut to the central toggle. |
| `gasket` | The keys cross their slots, the joint compresses, vents open and the overhead grippers release. | Read the joint edge-on and then look down on the two lifting sockets. |
| `transfer` | Jacks lift the hull. The governor tips onto its journals. Running shoes take it under the hull, which lowers onto the engine. | First installation only. Descend alongside the travelling head. |

Only the shoulder order and earned assembly state persist. Saves from before the introduction of `lastShoulder` use the right-hand view if both shoulders were already fitted. The three shell shots can settle their fixtures on a skip. Skipping the engine shot leaves its mechanical stroke running with boarding locked until the jacks retract. The first stroke takes 2.26 seconds and a refit takes 1.42 seconds. The helm drums share the stable-running time of the two gauges. A rupture releases all four.

**Survey.** The receivers, siphon, seam and thermal cell have local motions in 2140. The relief in [forensics.js](forensics.js) takes its pier, signal and relay state directly from `S.incident`. Independent effects can coexist. The 1847 well opens the lantern port with the returning water. These effects introduce no new completion flags.

**Audio.** The launcher asks the browser for a Web Audio context on the play gesture and shares it with the game frame. The standalone build also retries on trusted gestures. The first air source starts immediately, heavier loops initialize later and the master gain approaches 0.79 with a 156 ms time constant. Unmuting and resuming do not trigger an entry impact. The transfer sound layers staggered scale impulses, roller contact and the two races on the Web Audio clock. Interruption fades the group. Cradle, hook and pressure sounds use their own timed envelopes and a separate cancellation group. The two AudioGen contacts in `audio/` are mono 24 kHz PCM embedded by the packer.

## Response model

Each three-digit test case selects a column for each successive row. These are test identifiers, never an input accepted by the player interface.

| Physical choice | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Flyweight radius | 0.18 m | 0.29 m | 0.40 m |
| Spring free span | 0.47 m | 0.40 m | 0.33 m |
| Return route | Bypass | Single | Double |

The two 8 kg masses contribute `16 r²` to hub inertia. Relative spring rate scales with inverse span cubed. The normalized shock, heat and lag curves in `stress()` are tuned gameplay approximations. A channel over 1 leaves corresponding damage. Shock ruptures a pier, heat burns the relay and lag admits a second train. Several faults create a cascade. With all three within tolerance, the train clears. This is a deterministic physical puzzle with multiple viable solutions. Repeating the same build reproduces the same incident.

There are 27 usable configurations, seven combinations of fault flags including the clear state, five crossing outcomes and three clear builds. The build enumeration in [validation.wl](validation.wl) independently enumerates the responses in Wolfram Language.

## Verification

Use a recent Node.js with npm and Python 3. The capture scripts target Linux with a writable `/tmp` and Chromium installed. Override `CHROMIUM` if the browser is outside `/usr/bin/chromium`.

```sh
npm install
npm run check
npm run shots
node listen.cjs
```

- `audio-test.cjs` exercises the Web Audio graph with an instrumented audio context. [audio.js](audio.js) synthesizes room ambience, motion and impacts. The speaker control changes the mix after a user gesture. Story dialogue appears as captions.
- `listen.cjs` renders 27 seconds of stereo at 44.1 kHz. It checks opening and unmute levels, stereo separation and peak headroom. It writes raw stereo PCM to `/tmp/meridian5.pcm`.
- `water-test.cjs` covers all 221 capacity-valid pan layouts. `pump-test.cjs` sends trusted Chromium touch events from valid scripted camera poses at 932 × 430, reads both rendered dials and checks overload, recovery and ballast installation.
- `transit-test.cjs` sends trusted touch events to the standalone build at 882 × 360. It checks the complete stroke through pickup, replay and a touch interruption which must leave both receivers unsolved. Use `MERIDIAN_SHOTS` for key frames, `MERIDIAN_FRAMES` for an 18 fps capture and `MERIDIAN_CUES` for the timed audio events. Render time on software WebGL does not measure phone performance.
- `pod-test.cjs` drives the unloaded pin, a jam and recovery, all four hull panels, canopy and seat at 882 × 360. It uses trusted Chromium touches at scripted floor positions. Set `MERIDIAN_SHOTS` for stills or `MERIDIAN_FRAMES` for the three installation sequences at 18 fps with release times in `events.json`.
- `pointer-tests.js` checks framing at five standing positions on four displays, interruption, the two shaft rotations independently, the four captured carrier orientations, the shutter interlock, camera stability both shoulder jams, interruption of all four installation shots, boarding protection and winding of the year register.
- `matrix.cjs` drives three sequences of nine trips, at 1190 × 780, 667 × 375 and 844 × 390 in landscape. `simulate.cjs` uses real Three.js transforms and hit tests with a stub renderer. Tests place the player at valid floor locations, then issue synthetic pointer events. They cover two workshop orders, the Core checkpoint, rejected moves, sampling, short and full brake strokes and a return with the previous settings intact.
- To repeat a collision, cascade and safe crossing in one journal, run `node simulate.cjs --quick 111 120 021`.
- `npm run shots` captures scripted save states, repacks the game and runs [check.cjs](check.cjs) in headless Chromium. It samples the live audio mix before, during and after mute, checks walking and fixed-position focus, drags the brake and return strip and seats a flyweight at 844 × 390. It uses controlled frame steps for reproducible images. These checks do not measure real-device performance.
- The era captures `/tmp/mwv-{breach,solar,glass,crossing}.jpg` are copied to `screenshots/` as `breach-2140.jpg`, `shield-2140.jpg`, `archive-2140.jpg` and `crossing-2026.jpg`, respectively.
- `save-test.cjs` round-trips checkpoints from three real simulated crossings, covering legacy migration, concurrent writes, repeat journeys and the safe crossing.
- `npm run test:browser` uses a disposable local HTTP server on the Pages subpath and a touch-enabled Chromium context. It switches between two releases, then tests offline restart, branching, profile isolation, restoration and launching the downloaded bytes without network access. The title animates normally. After the first WebGL frame, the test drives game time explicitly. `npm run test:live` uses the deployed site and skips the simulated release switch.
- `npm run test:density` renders a 932 × 430 landscape viewport at 3× and checks that reducing and restoring resolution preserves the projected grip. Set `MERIDIAN_SHOTS` to an existing directory for the full-size bearing bed capture used in the README. The same option on `test:browser` captures the title, workbench and story map.
- To try a specific in-place migration, put the preceding release’s `index.html` and `sw.js` in a separate directory and set `MERIDIAN_PREVIOUS` to that directory when running `npm run test:browser`.
