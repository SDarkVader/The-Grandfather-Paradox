# The Grandfather Paradox
## Meridian Works · The Last Crossing

> My daughter called from the 03:17. I heard the crossing bell twice. Then the line went dead.

The engine you build in 1890 becomes the test rig for a railway viaduct. By 2140 the crossing exists only in a survey archive. Recover its last recording, travel back to three seconds before the accident and watch what your engine did. You can take what you learn back to the workbench.

**[Play The Grandfather Paradox](https://sdarkvader.github.io/The-Grandfather-Paradox/)**

[![Meridian Works title screen](screenshots/title-phone.jpg)](https://sdarkvader.github.io/The-Grandfather-Paradox/)

### Play on your phone

**Landscape only.** Launch from your home screen. Meridian requests landscape automatically and keeps the controls in landscape when the system declines the lock. The title scene follows the active timeline. The two trains crossing the title tell you whether the time loop still holds.

Choose **New game**. Each start gets its own timeline.

- **Begin the story** starts inside the first carriage. The brief vision leads into the 1890 workshop. Find the parts and build the escape pod from the floor up.
- **Build the pod** starts at the docked chassis. Raise the rear bulkhead, fit the shoulders, seat and canopy, then build the core.
- **Start at the workbench** opens the bearing bed inside an assembled pod.

### Focus and controls

Tap a mechanism once to select it. After the view settles, move the physical parts. A missed grip leaves the view fixed. Tap the back arrow to return to exploration. The eye shows a single arrow toward a station. The journal pauses the game on its own screen.

### Saves and updates

- **Continue story** resumes the active timeline. The game automatically saves on interactions, while playing and when the app goes into the background. Use the player name in the header to create or switch local profiles.
- **Pause → Save a copy** keeps an extra checkpoint. **Save games** lets you revisit, rename, branch or remove timelines. The story map lets you return to one of the last six bearing presses in that timeline. The original result stays in its own save.
- **Install & download** explains home-screen installation and offers a single-file HTML copy. On iOS use Safari's Share menu. On Android use Chrome’s Install app or Add to Home screen. Open the installed game while online once and wait for **Offline ready**.
- **Updates** arrive through the same URL. Return to the title screen and choose **Update ready**. Tap the build number to check manually. A release never reloads the running puzzle mid-gesture.

Progress is local to the browser or installed app. Use the same one each time. Clearing site data or using private browsing can remove saves. Separate browsers, phones and file copies do not share a profile. The game has no accounts or server-side player database.

![A bearing bed drawing beside the workshop and its branches](screenshots/bearing-map.jpg)

The drawing in **Story map** shows the positions of both flyweights, the spring support and the coolant return. When earlier press settings exist, use the arrows under the drawing to compare them. Opening a passage below the drawing creates a separate timeline.

### Offline copies

The title screen's **Download game** link saves the entire current game as an HTML file. Downloaded copies stay on their original version. A desktop WebGL browser can open it offline. The home-screen app is the recommended mobile route. Direct-play editions are also available for regression testing at [the workshop](dist/Meridian-V.html) and [the bearing bed](dist/Meridian-V-Core.html).

### Meridian Works

![The open pressure hull on its supports under two articulated lifting arms](screenshots/hull.jpg)

[Current handover](HANDOVER.md) · [Optional hints and developer solutions — spoilers](SOLUTIONS.md)

### Controls

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Walk | Left thumbstick or double-tap open floor | WASD or arrows |
| Look around | Drag empty space | |
| Inspect in place | Tap a machine or grip. Only the back arrow leaves focus | Zoom while exploring with F or the wheel |
| Operate | Grasp and drag the actual part along its travel. Hold still on a movable part to read its name. | |
| Request one cue, change audio, read or pause | Eye, speaker, journal and pause in the upper right | |

The speaker icon controls sound. Ambience fades in on play or the first gesture the browser permits. Touch the scene to interrupt a reveal. Use the back arrow to restore the view you had before inspection. The eye identifies a station. The [field journal](screenshots/field-journal.jpg) carries the year, place and observations for this passage.

### Development

This is a playable browser prototype. The mechanical model uses tuned response curves. Three.js draws the machinery and scenery at runtime. Web Audio combines synthesized room sound and movement with two embedded contact samples. Gameplay captures above come from the current build using repeatable test states.

Run `python3 pack.py` after editing source files. Serve the repository root using `python3 -m http.server 3000` and visit [localhost:3000](http://localhost:3000/). Run `npm run check` and `npm run test:density` after installing the development dependencies. GitHub Pages publishes the root of `main`. See [engineering notes and tests](API.md) for the save schema, publishing workflow and **puzzle spoilers**.

For the next development session, start with [the development handover](PLAYGROUND.md).

Three.js r160 uses the [MIT license](THREE-LICENSE.txt). [Space Grotesk](title/OFL.txt) and [DM Sans](title/DM-OFL.txt) use the SIL Open Font License.
