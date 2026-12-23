# The Grandfather Paradox
## Meridian Works V · The Last Crossing

> My daughter called from the 03:17. I heard the crossing bell twice. Then the line went dead.

The engine you build in 1890 becomes the test rig for a railway viaduct. By 2140 the crossing exists only in a survey archive. Recover its last recording, travel back to three seconds before the accident and watch what your engine did. You can take what you learn back to the workbench.

### Play

Choose an edition, then use **Download raw file** on GitHub and open the saved HTML in a WebGL-enabled browser. Both files include the game, Three.js and the sound engine. No server is required to play a downloaded edition.

- **[Start at the bearing bed](dist/Meridian-V-Core.html)** to try the time loop first. The carriage is built. Every core part is still on the bench.
- **[Start in the workshop](dist/Meridian-V.html)** for the full chapter. Work the waterworks, foundry, ball race and transit instrument to build the carriage before fitting the engine.

Each edition keeps its own journal and progress where the browser allows local storage. On phones that preview HTML as text, serve the repository as a static site and open it in the browser. Landscape gives the most room for two-handed work.

### 1890 · Build

![Bearing bed, spring saddle and coolant return at Meridian Works](screenshots/core-1890.jpg)

Try lifting a weight out of its rest and seating it on the beam. Watch how the mechanism responds when the opposite side carries a different load. The radius of the pair, the free length of the leaf spring and the route of the copper return all change the engine's behaviour. Test the assembly under load. A mechanically sound engine can still have disastrous consequences for the crossing.

### 2140 · Investigate

| A ruptured pier | A scorched relay |
| --- | --- |
| ![Water in the survey station around the transfer membrane](screenshots/breach-2140.jpg) | ![Torn triangular sun shield under a hot sky](screenshots/shield-2140.jpg) |

A build can leave several faults at once. Follow the surviving instruments to recover access to the survey. Register the glass with the outline of the viaduct and find where three echoes meet. Even an intact station has a recording to recover.

![Glass survey of the original viaduct in the fracture archive](screenshots/archive-2140.jpg)

### Now · 03:16:57

![Two trains approach the crossing as the time brake releases](screenshots/crossing-2026.jpg)

Draw down the striped brake. A short pull lets you examine the approach and rewind. Commit to the full stroke to see the outcome. Pull the dated return slip up to revisit your actual assembly. The previous test remains on the drum as a dotted trace. The journal keeps the evidence from each visit, including changes that made things worse.

### Controls

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Walk | Left thumbstick or tap open floor | WASD or arrows |
| Look around | Drag empty space | |
| Inspect in place | Tap machinery, pinch or scroll to zoom | F to focus or back out, Esc to step back |
| Operate | Grasp and drag the actual part along its travel. Hold still on a movable part to read its name. | |
| Find grips, change audio, read or restart | Eye, speaker and journal in the upper right | |

Sound starts on the first gesture. Use the journal for observations and comparisons. Restarting a chapter clears that edition's progress.

### Development

This is a playable browser prototype. The mechanical model uses tuned response curves. The 3D scenery, moving parts and audio are generated at runtime. Gameplay captures above come from the current build using repeatable test states.

Serve the source from the repository root with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). Run `python3 pack.py` to rebuild both standalone editions. See [engineering notes and tests](API.md) for implementation details and **puzzle spoilers**.

Three.js r160 is bundled under its [MIT license](THREE-LICENSE.txt).
