# Meridian Works · Developer solution guide

**Spoilers throughout the expandable sections.** Give a player just the first line of the relevant section. For reproduction, record the passage, viewport, build and last moving component. Make a copy of the save before experimenting. Coordinates and angles below describe internal game units for testing. Players never have to type them.

Tap to select, wait for framing, then manipulate. Use the back arrow before changing machines. If a grip is outside the frame, log the standing position and screen dimensions as a camera defect. Changing the puzzle tolerance will mask it.

## Ball race

**Player hint** — The lower track has no independent drive.

<details><summary>Solution, recovery and tuning</summary>

Raise the right end of the middle beam, then lower the right end of the upper beam. Let the ball settle at the catch on the middle track. Lift the right end of the upper beam to reverse the lower track, then raise the catch. Let the ball run out. A miss goes to the cage. Lift it all the way to reset.

Test the first unprepared run in pointer-tests.js. In race.js tune the catch window or rolling resistance individually. Check both directions of travel.

</details>

## Waterworks

**Player hint** — The same two pans feed both instruments.

<details><summary>Solution, recovery and tuning</summary>

Put 3 and 5 on inlet, 2 on return. Head is the difference (6), flow the sum (10). If tripped, unload until head is at most 2 and lift the relief reset. Restore the target, move the feed fork clockwise to its stop, then wait for the rack. After casting use 2 and 4 on inlet, 3 on return, giving 3 and 9. Engage feed again.

Test a suspended weight, an overload, a premature reset and the post-casting load. Check pressureOK and speedOK in water.js. At integer loads, small changes to the ±0.6 bands may change no valid combinations. Run water-test.cjs before altering either band.

</details>

## Transit and tide mirror

**Player hint** — Watch the interval between the two swings.

<details><summary>Solution, recovery and tuning</summary>

Draw the long bob to the right and up, release it and tap the fork as both apertures clear. The test stroke is approximately 0.81 radians with about 0.9 seconds of free swing. Watch the capture. Steer the reflection first to amber, then open the folding screen fully and catch cyan. In mirror coordinates the targets are (+1.092,+0.147) and (−1.092,−0.219). Wait for the cover and lift the grip its full travel.

A short lift reseats. A wrong port must leave the latch count unchanged. Replay must preserve the earned seat. In orrery.js adjust aperture overlap separately from optical capture radius. Run transit-test.cjs on a narrow landscape display.

</details>

## Foundry

**Player hint** — Watch where the moving stream actually lands.

<details><summary>Solution, recovery and tuning</summary>

With heat supplied, swing the two mould dogs apart (rear +1.48, front −1.48 radians), close the slide, return both dogs to zero. Tip the ladle to about −0.9 radians for four seconds, then deepen to −1.32 for roughly four seconds as the head falls. Return upright and allow the casting to cure. Open both dogs and raise the ring. Retune Waterworks.

Test an open seam, a steep initial pour and an early extraction. Let a spoiled charge reset. Tune the sprue acceptance and cooling time separately in foundry.js.

</details>

## Gantry, hull, seat and journal bearing

**Player hint** — The assembly can carry a load and still be out of alignment.

<details><summary>Solution, recovery and tuning</summary>

1. Open each component case. Move the first keeper two ticks forward and the other two back on the haul case or two forward on the brake case. Take the parts separately. Fit the haul dog to the tackle and reserve the eccentric for the truing bench. Fit the ballast and hang the counterweight. Once either has engaged, the gantry can deploy. Move toward the first obstruction, hoist three full strokes, traverse to the middle, pay out three brake strokes, traverse to the dock and lower fully. Withdraw the unloaded sling pin.
2. Raise the rear bulkhead. Bring each shoulder roughly halfway up before seating either, then finish both and close the sill. If a shoe binds, back the leading shoulder down to about a quarter travel. Pushing the opposite side cannot release it.
3. Collect the cooled casting at its bail. At the west wall lathe, drag the cast rim from the inventory pocket to the empty saddle. Slide it home, seat the eccentric and adjust the bearing shoes to 0.22 left and 0.31 right. Spin through a full revolution. Lift the trued ring by its top carrier. With the shell assembled, drag the ring from the inventory pocket onto the port flange. Release it over the socket. The six witness studs change together after seating. A miss or interrupted drag leaves the rim in inventory. The lathe stays on the west wall. The fitted rim travels with the vehicle.
4. Fit the canopy and open the visor. Slide the seat home and lift the backrest. From Front, draw the external grip to the left to seal the visor. The cockpit stays unavailable until the circuit is complete. The external handle can reopen it. Back returns to the works. Check that ballast and counterweight are seated.

In pod.js tune allowable shoulder skew. In rigging.js check the journal clearance and gantry limits. Keep the seat latch permanent. Run pod-test.cjs with both shoulder orders covered by the matrix.

</details>

## Spring bed, engine and departure

**Player hint** — Compare the traces with the record of the last crossing.

<details><summary>Solution, recovery and tuning</summary>

Set both flyweights at the same radius. Lift the saddle pin above the teeth, translate, then lower into a notch. Seat the hose on the chosen return and sweep the proof crank down and inward. These are the three passing builds in 0.9.5.

| Test ID | Radius | Leaf | Cooling |
|---|---|---|---|
| 010 | Inner | Medium | Bypass |
| 021 | Inner | Short | Single |
| 202 | Outer | Long | Double |

On the first installation align the spindle flats, seat both cheeks, close inner jacket A before outer B, then rotate the sleeve into alignment. If B blocks A, reopen B first. Centre the governor. After the trace, raise the ram. To revise before transfer pull the governor past its left stop or reopen the spring bed in Pause. Use the story map for a separate branch after commitment.

Wait for transfer. Select the cradle, enter, seat both belt tongues inward and pull the canopy draw down. Hold the exhaust leaf for about 2.9 seconds then pulse it briefly to sustain the gauges until the year drums commit. Lift a blown seal retainer and wait for pressure to fall before retrying.

Run matrix.cjs after changing chronology.js. Each of the three independent loads must be at or below 1. Check that all 27 engines can travel and that failures remain recoverable. Tune the helm dwell separately in passage.js.

</details>

## Survey station

**Player hint** — The damage in this passage determines which instruments matter.

<details><summary>Solution, recovery and tuning</summary>

- Signal. Keep the splitter in its initial socket. Place the two movable optics at the upper intermediate socket and the lower intermediate socket (indices 1 and 2). Set all three arms to +30 degrees locally. Wait for both receivers.
- Flood. Close the outlet, extend the diaphragm, close the intake, reopen the outlet and collapse the diaphragm. After priming, reopen the intake and pull the suspended receiver fully down along its guide. Wait for drainage. Withdraw the pressure recorder from the dry works and seat it in the archive.
- Heat. Straighten the five interior folds onto the centreline at even spacing. Pass the shuttle through the six eyes in order, following the actual eye positions. To unpick a joint before completion, drag the shuttle back onto the preceding eye and release there. Lift the capillary comb out of the shield and seat it in the cell. Guide the bead slowly over the left obstacle, down through the central gap, under the right obstacle and up to the wick. A spill resets the bead. See cell-test.js for the exact local path.
- Archive. Register the glass handles against the bridge at local (−1.59, 0) and (+1.59, 0). This applies to the first passage. Move the probe to the common intersection of all three wavefronts, then bring the amber sample to the bottom reader at (0, −1.055). When the chase releases focus, approach the gate within 2.55 metres. Tap the orb once to focus and again to cross.
- Structural Memory. Drag the three shoes vertically in their detents. The centre shoe changes both spans. Align the two spans with each other and the end marks. For regression testing, from neutral the left shoe moves two steps up when shock increased, otherwise two down. The middle position equals the spring index minus one. The right goes one down for the inner radius, one up otherwise.
- Causal Interference. Prism gates 1 and 3 exchange the upper lanes, 2 and 4 the lower lanes. Drag up to cross, down to clear. From straight, use 1 and 2 for bypass, 2 and 3 for single, 1 through 3 for double.
- Temporal Fracture. Move a carriage into the vacancy, stepping one place or crossing one opposing carriage. Starting with the left group, alternate sides in runs of 1, 2, 3, 3, 3, 2, 1 moves. Prefer jumps. Moves are reversible.
- Double exposure on a combined change. Drag horizontally to exchange plates. Swipe vertically to invert a plate about its spindle. Follow both colours from the fixed contacts on the left through each seam to the right. Violet is the previous crossing, mint the current one. Correct reconstruction records automatically. Captured samples in older saves retain the original reader until that passage ends.

Check combined faults and repeated calibrations. Tune one dimension at a time in optics.js, tide.js, membrane.js, cell.js or forensics.js. Preserve feedback on misses. The probe target depends on the incident.

</details>

## The crossing and foundation well

**Player hint** — The record belongs to this passage. Check its date.

<details><summary>Solution, recovery and tuning</summary>

Pull the striped brake down past commitment. A short stroke rewinds. After failure lift the printed slip. A combined wet and hot failure can route through 1847 before the first repair.

Raise the hammer through its full stroke and release. Open the sluice fully for about 4.8 seconds from empty. Close it when the floating lamp lines up with the sill. Slide the lamp right until seated and keep the sluice shut until the well drains. Overflow resets the water level. Return via the carriage.

When every applicable investigation and repair is complete, expect direct travel to Now. A successful crossing leaves LINE CLEAR on the recorder and issues no slip. Continue keeps the ending. Branch at an earlier checkpoint to try another assembly.

Verify short and full strokes, spill recovery, the return date and a changed second build. In tide.js tune the lamp height tolerance independently of the fill rate. In present.js keep the brake commitment clear of ordinary touch jitter.

</details>
