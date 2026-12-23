# The Grandfather Paradox · Development handover

**Playable build** — [Meridian Works](https://sdarkvader.github.io/The-Grandfather-Paradox/)

Use this document as the project brief in Playground. For a specific change, include the matching source files below in the session. Merely supplying a repository URL does not attach its contents or grant edit access. The browser game runs independently of this development workflow.

## Starting prompt

> Work on The Grandfather Paradox, a landscape-only, first-person mobile engineering puzzle about repairing Now. My daughter is on the 03:17. Every working engine takes me through time, and the design of the engine determines what I find. Use the attached project sources as the reference. Trace a single physical action from the player's hand through constrained motion, dependent parts and possible failure to the persistent consequence. Keep the workshop legible, let me move freely and inspect from where I stand. Preserve existing timelines. Give me the smallest coherent patch for the requested change, identify the edited source files and include a repeatable play test. State which checks you actually ran.
>
> The animation is the puzzle. Use contact, load, clearance, placement and recovery. Avoid generic sliders, locks, repeated rotary puzzles, automatic solutions, camera jumps and a final selector that decides the future. Keep 1890, 2140 and Now mechanically different. The time loop lives in the transitions. Respect the existing VTX typography, instrument colours, cut wordmark and full-screen artwork. Keep the player's view clear and the actions directly on the machinery.

## Choose a focused set of source files

| Task | Files to include |
| --- | --- |
| World rules and time travel | `engine.js`, `chronology.js`, `passage.js`, `notes.js`, `API.md` |
| Core build and consequences | `assembly.js`, `core.js`, `chronology.js`, `assembly-test.js`, `bench.json` |
| Touch targets and navigation | `game.js`, `game.html`, `layout.js`, `pointer-tests.js` |
| 2140 investigation | `forensics.js`, `optics.js`, `tide.js`, `membrane.js`, `cell.js`, `forensic-test.js` |
| Crossing, water and harbour | `present.js`, `present-test.js`, `hall.js`, `audio.js` |
| Profiles and branching | `title/ledger.js`, `title/menu.js`, `engine.js`, `save-test.cjs` |
| Title and controls | `title/menu.html`, `title/menu.css`, `title/menu.js`, `title/light.js`, `title/wordmark.py`, `title/desk.py`, `title/drawing.js`, `screenshots/title-phone.jpg` |
| Landscape and high-density rendering | `hall.js`, `finish.js`, `game.js`, `game.html`, `landscape.js`, `density-test.cjs` |
| Publishing and offline play | `pack.py`, `title/worker.js`, `title/offline.js`, `app.webmanifest`, `e2e.cjs` |

The generated HTML files and minified Three.js consume context without helping most edits. Include them only when investigating a packing problem. `python3 context.py core` prints the core source set with file boundaries. Replace `core` with `story`, `profiles`, `title`, `display`, `harbour` or `offline` to narrow the scope.

## Boundaries and next experiments

- The story starts in 1890. The internal value `now` points to this workshop. The player's **Now** is `home`. Test a collision, a cascade and a safe arrival on the same profile, then branch from the earlier press to prove that history remains intact.
- Test separate causes before combining them. Rebuilding the same mechanism should have the same consequences. The unresolved question for each new branch is what the player can learn by operating it.
- An optional harbour experiment could sample the same water surface at a vessel's bow, stern, port and starboard points. Use those heights for heave, pitch and roll. Link the wake to the vessel path and the bridge's impact wave to the actual pier. Advance all of them from the same time-brake clock so a partial stroke can be reversed exactly.
- A second experiment could batch fixed girders, containers and windows by material. Keep independent transforms and hit targets for anything the player can move. Measure draw calls and frame times on a phone before increasing density. These are proposals for evaluation.

## Verify a change

Run the landscape phone test at 844 × 390 and check the 3× rendering path with `npm run test:density`. Keep saved timelines local and automatic.

Use the repository in a code workspace for execution and source control. Run `npm run check` with Node 22+, Python 3 and Chromium after installing the development dependencies. The game needs no API keys. Keep credentials and player saves out of the client, repository and prompt. The publishing steps and save schema are in [API.md](API.md).
