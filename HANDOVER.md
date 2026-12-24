# Meridian Works · 0.9.7

## Release boundary

This is the installed, landscape mobile game through Chapter I. The chapter expansion is still a proposal. Keep the current save library and its separate timelines intact. To play, launch Meridian from the device home screen and take the update at the title. No manual export or APK is needed.

## Playing this build

Tap a mechanism once to select it. That tap cannot operate it. After framing, use the physical parts. A miss leaves the view still. The movement pad returns with the back arrow. The field journal has its own full screen. The eye shows one temporary arrow toward a station. The return orb forms when the link arrives. Tap once to focus and again to cross. Interrupting the chase shot preserves the result. A camera insert can show a major transfer. The player stays at the same standing position.

Return passages use Double Exposure. The two records come from the last crossing and the newly fitted engine. Keep unfinished plate positions in the timeline. Existing captured samples remain playable until recorded.

## Next design review

The creator finished in about four hours and personally rated it medium. First-time players may find it hard to interpret cause and effect across periods. Keep this distinction in playtest notes.

Before adding content, ask testers after a crossing what changed, which earlier choice they suspect, and what they intend to try next. If they know what they mean to do but cannot hold a part or see its travel, treat that as an input or framing bug. If they missed an effect, improve its presentation. If they have a plausible theory and enjoy testing it, let them keep investigating.

### A possible continuation

After the call reconnects, let the daughter describe a place the protagonist has never seen. A physical detail on the pod should corroborate her memory. Use the actual assembly from that witnessed crossing to determine where the pod can travel next. Keep the proposed Sounding House, Fold and White Horizon as alternative design studies. No routes have been implemented or approved for production.

Prototype a single new consequence before commissioning a whole chapter. Show the change physically, let the player form a theory, and give them a reversible way to test it. Preserve the original timeline when branching. Keep distinct environments, one period per visit, and technology appropriate to each place.

## Working with the source

The root HTML and worker are generated. Edit source, run npm run build, then npm test, npm run test:installed and npm run test:browser. Use the dependency versions in package.json and Chromium. The tests and technical files contain spoilers.

- game.js owns selection, camera, input routing and the back arrow. Preserve separation between the selecting tap and the first operating gesture.
- rigging.js owns the seat, captive guides and retained latch. Check a partially raised seat, a completed seat and a resumed save.
- chronology.js owns physical consequences. Use the witnessed record for the current passage when assessing a continuation. Keep past successes in history.
- title/ledger.js owns save persistence. Keep the current game playable after an upgrade. Do not auto-start a new chapter on an old save.
- title/menu.css and landscape.js preserve the installed display and gesture boundaries. Test both native lock and fallback.

Keep the GitHub solution guide separate from player instructions. The source and test packs are for development. Start a design discussion with the spoiler-free brief alone.
