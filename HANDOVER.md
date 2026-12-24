# Meridian Works · 0.9.11

[Chapter II engineering and Playground build kit](chapter2/README.md) · [PDF](chapter2/Meridian-II.pdf) · [Word](chapter2/Meridian-II.docx)

## Release boundary

This is the installed, landscape mobile game through Chapter I. The chapter expansion is still a proposal. Keep the current save library and its separate timelines intact. To play, launch Meridian from the device home screen and take the update at the title. No manual export or APK is needed.

## Focus and chapter completion

A two-finger gesture on the canvas cancels selection until every finger is up. Pinching and scrolling cannot change the lens. Ignore saved magnification when resuming. Check the outer frame against the visual viewport when Android changes its system bars. In focus, Back replaces Walk. The spring bed and engine head must fit throughout their strokes.

A witnessed safe crossing ends Chapter I in Now. There is no return slip. An old save one cycle past a witnessed success with the original settings still on the open bed recovers that ending on load. Preserve changed refits and independent branches. Use a checkpoint to experiment after completion.

## Playing this build

Tap a mechanism once to select it. That tap cannot operate it. After framing, use the physical parts. A miss leaves the view still. The movement pad returns with the back arrow. The field journal has its own full screen. The eye shows one temporary arrow toward a station. The return orb forms when the link arrives. Finishing or skipping the signal chase releases the inspection and restores walking from the same spot, facing the field. Approach within 2.55 metres. Tap the orb once to focus and again to cross. The frame cannot trigger travel. Interrupting the chase shot preserves the result. A camera insert can show a major transfer. The player stays at the same standing position.

The spring bed and engine head share a front inspection view. Only exposed, movable parts can select the fixture from the working aisle. The lens aligns with the machine, leaving the walking position intact. The same focus follows the tool change in either direction. Mint inlays mark free grips. Test this with node press-touch.cjs.

## Returning to 2140

A new story begins with the premonition, empty crossing history and no inherited repairs. The first survey establishes a baseline. On later passages the archive compares the latest engine with the last recorded crossing. Changes that move a response across its failure threshold have priority. The magnitude of the change breaks ties. A combination of changes can bring up Double Exposure. Structural Memory, Causal Interference and Temporal Fracture can appear in different orders or never appear at all.

Each timeline remembers its own completed instruments. An exact match to a witnessed failed engine returns to the editable spring bed before travel. When all relevant repairs and investigations are already recorded, the engine travels straight to Now. Archive the build once during transfer and leave the crossing unwitnessed until the player acts. If work remains in 2140, approach the return field after recovery. One tap focuses the orb and a second enters it.

The archive stores the selected instrument and its movable parts in the save. Older untagged records count as the initial survey followed by plate investigations. Preserve an unfinished first set of plates and any captured sample. A rewind to an earlier checkpoint restores the history at that point. A new story has independent progress.

## Regression checks

Check the actual motion and framing before changing expected results. Run node installed-test.cjs for page scale, finger gestures, four landscape sizes and focus lock. Run node return-touch.cjs and repeat with SKIP_CHASE=1 to check touch input, a missed grip, the return approach and the pier. Run node routing-test.cjs for all 729 ordered build pairs. Run npm test for pointer-driven crossings and restored snapshots. Run node e2e.cjs for the title, story opening, separate profiles, update and offline paths. Include a physical phone and tablet pass before judging touch comfort or frame pacing.

## Next design review

The creator finished in about four hours and personally rated it medium. First-time players may find it hard to interpret cause and effect across periods. Keep this distinction in playtest notes.

Before adding content, ask testers after a crossing what changed, which earlier choice they suspect, and what they intend to try next. If they know what they mean to do but cannot hold a part or see its travel, treat that as an input or framing bug. If they missed an effect, improve its presentation. If they have a plausible theory and enjoy testing it, let them keep investigating.

### Creative direction for every later chapter

Keep the mood dark throughout. Give the player time to feel how close they came. Let the cost of trying again emerge through something the player handles. Preserve what they earned. The crossing stays saved, solved mechanisms stay solved and the next attempt takes them into unfamiliar work. Keep moving parts and contact points legible in low light.

No replicated puzzles. Before prototyping, compare the hand motion, physical constraint, reasoning, failure and recovery with every previous puzzle. Reject any design a player could solve by mapping the old moves to renamed parts. Reordering plates, changing values, mirroring a layout or reskinning a mechanism does not qualify. If two histories converge, carry their consequences into the scene and skip spent work.

### A possible continuation

Let the train clear the span. Give him a few seconds of relief before a second call comes through. His daughter is terrified and describes a place he has never heard of. A physical detail on the pod should corroborate her memory. Use the actual assembly from that witnessed crossing to determine where the pod can travel next. Keep the proposed Sounding House, Fold and White Horizon as alternative design studies. No routes have been implemented or approved for production.

Prototype a single new consequence before commissioning a whole chapter. Show the change physically, let the player form a theory, and give them a reversible way to test it. Preserve the original timeline when branching. Keep distinct environments, one period per visit, and technology appropriate to each place.

## Working with the source

The root HTML and worker are generated. Edit source, run npm run build, then npm test, npm run test:installed and npm run test:browser. Use the dependency versions in package.json and Chromium. The tests and technical files contain spoilers.

- game.js owns selection, camera, input routing and the back arrow. Preserve separation between the selecting tap and the first operating gesture.
- rigging.js owns the seat, captive guides and retained latch. Check a partially raised seat, a completed seat and a resumed save.
- chronology.js owns physical consequences. Use the witnessed record for the current passage when assessing a continuation. Keep past successes in history.
- title/ledger.js owns save persistence. Keep the current game playable after an upgrade. Do not auto-start a new chapter on an old save.
- title/menu.css and landscape.js preserve the installed display and gesture boundaries. Test both native lock and fallback.

Keep the GitHub solution guide separate from player instructions. The source and test packs are for development. Start a design discussion with the spoiler-free brief alone.
