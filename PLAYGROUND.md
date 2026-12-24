# Meridian Works in OpenAI Platform Playground

[Open Playground](https://platform.openai.com/playground) · [Play the build](https://sdarkvader.github.io/The-Grandfather-Paradox/) · [Source on GitHub](https://github.com/SDarkVader/The-Grandfather-Paradox) · [Engineering notes](API.md)

The Grandfather Paradox is a landscape mobile engineering game. The protagonist's daughter is on the 03:17. He has three seconds in the present to see whether the machine he built in 1890 saved her. In 2140 he can find out why the crossing failed. Every completed core travels. Its geometry determines the damage, the investigation and what he returns to.

## Start a Playground session

1. In the intended OpenAI Platform project, open Playground and start a text conversation with a coding-capable model.
2. Put the [developer instructions](playground/developer.txt) in the developer or instructions field. If your workspace presents one input, put those instructions above the user message.
3. Use the supplied **Pod.txt** as the user message. It contains the first request, the relevant source and the regression checks. For a different subsystem, use the matching text from the handover pack. Replace the opening request to change what the model works on. If image input is available, include the two captures below to give the model a view of the moving parts.
4. Review the proposed patch in a checkout of this repository. A plain Playground request has only the context you supply. A GitHub URL alone cannot read a checkout, run Chromium or publish a change. Use a repository-connected coding workspace for those steps.

The game needs no model, API key or network inference. Keep personal saves and credentials out of prompts. The text files are ordinary source context and work without saved prompt IDs or an export from the game.

| The last shoulder | Pressure proof |
| --- | --- |
| ![Latch and pin at the sill](screenshots/sill-interlock.jpg) | ![Canopy held under both arms](screenshots/canopy-proof.jpg) |

## First request

[Pod review](playground/pod.txt) follows one hand from the bridge to the final pressure proof. Start with **New game → Build the pod** for the hull. **Begin the story** also includes the hoist. The [Transit review](playground/transit.txt) remains available for the fork and armillary.

## State of the game at 0.9.2

The story begins with a passenger’s view through wet glass. The paper boat links this memory to the first carriage in Now. The opening never runs the crossing simulation. Only a fresh story starts it. Preserve the separate pod and workbench starts.

The story map branches from bearing presses. A live refit can also reverse a proof until ram transfer. Test the first failed crossing, partial refit, saved proof and second departure. Keep the historical attempt when revising the working build. Chapter expansion remains future work.


- **Transit** uses four physical rings. The driving bob's eccentric moves one crosshead. Contact between the pendulums moves the other. The two inner carriers inherit their parent's orientation and have a timed drive. A successful fork stroke stores the angles. A pulse crosses the scale, travels up the right guide and releases one cycle of the clutch. The four carriers settle at the captured angles. Two different planet positions supply the actual incident rays. The second port rolls the mirror over. A short pull reseats the folding grip. A full lift moves that object to the pilot carriage. A repeat stroke leaves an earned seat intact.
- **Waterworks** measures the difference and sum of seated weights. A suspended weight contributes to neither. The overpressure cap latches. A candidate change must preserve overload, unloading, reset and recovery. Check that 10 against 4 reads 6 and 14.
- **Pod** uses individual hull travellers, a shared bridge, two lifting arms, a seat and curved glazing. A shoulder ahead of the bridge can bind. The player can unload the catch and recover. New game offers a full story, a pod checkpoint and a core workbench in independent slots.
- **Installation** keeps the order of the shoulders in `S.lastShoulder`. The last side leads the latch pass. A successful pressure test unloads the roof jaws. The first ram stroke lifts the hull clear of the regulator and rolls the drive beneath it. Later refits take the shorter route in the current view. The date drums respond to stable pressure and speed at the helm.
- **Survey** shows one or more consequences of the saved engine. With no damage a train crosses the working model. Keep these reactions visible in the room. The passenger can leave once the archive accepts the sample.
- **Consequences** currently come from flyweight radius, spring span and coolant path. Shell alignment and the optics are construction constraints. They do not independently select the future. The 27 builds give five crossing outcomes. Preserve the ability to return and make things worse.
- **Time and saves** use internal era names. The workshop is `now`, the survey is `future`, the crossing is `home` and the 1847 winter yard is `past`. Keep the story, pod and core slots isolated. The library uses schema 1 with up to six pre-press snapshots per slot.
- **Sound and touch** use a first-gesture audio context, a fading master gain and action-specific contacts. Tapping the housing frames the active parts from the current eye. The view remains still while a player drags. Large changes in load can trigger interruptible shots. Transit and four major installation events can take the lens away from the player. Keep the player pose intact and the shot skippable. The release paths live in `game.js`, the timelines in `pod.js`, `rigging.js` and `core.js`, and the matching contacts in `audio.js`. Ordinary pickups have no shot. The year and place belong in the journal. Keep the upper left of the world clear of captions, banners, stripes and logos. The eye gives a brief direction to one available action. Movement after a release follows the load the player just applied.

## Refresh a source packet after a change

The handover already includes ready-to-use text. For a later build, `python3 context.py pod` prints a fresh user message from the checkout. Use `python3 context.py --pack /tmp/meridian` to write all messages and the developer instructions together. No model call occurs.

| Topic | Main sources |
| --- | --- |
| transit | orrery.js, hall.js, layout.js, game.js, engine.js, rigging.js, pointer-tests.js, transit-test.cjs |
| water | water.js, water-test.cjs, pump-test.cjs |
| pod | pod.js, pod-lift.js, pod-seat.js, pod-hall.js, rigging.js, game.js, pod-test.cjs |
| sound | audio.js, audio-test.cjs, listen.cjs, title/menu.js |
| core | assembly.js, core.js, chronology.js, passage.js, rigging.js, assembly-test.js, bench.json |
| story | engine.js, chronology.js, passage.js, notes.js |
| survey | forensics.js, optics.js, tide.js, membrane.js, cell.js |
| harbour | present.js, present-test.js, hall.js, audio.js |
| profiles | title/ledger.js, title/menu.js, engine.js, save-test.cjs |
| title | title sources, layered artwork references and landscape guard |
| display | hall.js, finish.js, game.js, game.html, density-test.cjs |
| offline | pack.py, title/worker.js, title/offline.js, app.webmanifest, e2e.cjs |

## Accept a change

Use Node 22+, Python 3, npm and Chromium. Install the development dependencies with `npm install`. Use `CHROMIUM` if the executable is outside /usr/bin/chromium.

```sh
npm run check
npm run test:density
node listen.cjs
```

Rebuild with `python3 pack.py` after editing game source. Inspect the packed document, service worker and both standalone files together. See [API.md](API.md) for upgrade tests, browser checks and publishing. Run `npm run test:live` after Pages deploys. Browser tests exercise software WebGL and touch emulation. Speaker latency and thermal performance still need a physical phone.
