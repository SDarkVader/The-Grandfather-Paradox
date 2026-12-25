# The Fracture · 2361

Level One playtest for The Grandfather Paradox. The game launcher offers this route alongside The Sounding House after a witnessed safe crossing. Each profile, timeline and crossing cycle has a separate Fracture save. The direct trial at `fracture/#arrival` uses its own progress, independent of the story.

Walk with the thumbstick. Drag the open scene to turn. Tap a nearby mechanism to inspect it, then drag its physical parts. The arrow exits inspection. The eye points towards an area only. The journal carries no combination history. Skip is the only control for interrupting a transfer.

## Build and verification

Run `npm run build` in the repository root to embed the level, skyline, lettering, transition and runtime into the offline launcher. Serve the root with `python3 -m http.server 8111`.

- `node fracture/test.cjs 844 390` uses Chromium touch input through the direct trial. A controlled clock advances simulation between gestures. It suppresses repeated GPU draws. Set `PICS=1` for rendered checkpoints in /tmp. The script contains spoilers.
- `node fracture/join-test.cjs` uses a completed Chapter I fixture and the real launcher with a temporary browser profile. The service worker loads before the test switches offline. It exercises entry through the crossing, exit to the title and resume through the save library.

These checks do not measure human difficulty, device temperature, frame pacing or physical touch comfort.
