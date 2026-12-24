# The Things We Changed
## CHAPTER II    /    ENGINEERING HANDOVER    •    ISSUE 01
The train crossed. Let the player hear her breathe. A second call comes from a place the father cannot remember. When he opens the pod, he finds wear on the inside of a part he fitted only minutes ago.
### Continuity
Preserve the victory in Now. The new problem is the life his daughter has lived since he changed the crossing. Use the familiar pod as the one reliable scale reference across three unfamiliar locations. Retain the fitted parts and their witness marks beneath every later modification.
### Scope and status
Design for a landscape phone and tablet. One journey visits four major installations in one branch. All twelve are specified here. No Chapter II code ships in the 0.9.11 baseline. The route policy, story beats, models and performance targets below are proposals. No winning configurations or operating sequences are included.
### Drawing register
02    Inherited build and route selection
03    Touch, framing and simulation
04–05    SH   /   The Sounding House   /   1912
06–07    WH   /   The White Horizon   /   2086
08–09    FL   /   The Fold   /   2361
10    Pod, chapter exit and persistence
11    Verification and staged delivery
### First engineering decision
Prove the route and one complete physical interaction on a separate branch. Require a player to explain what carried the load and why an attempt failed before commissioning the rest.
---
# What the engine carries
## MW–02    /    ROUTE CONTRACT
Use the last witnessed record for the active passage. In the existing game, home means Now and now means 1890. Never infer eligibility from a historical win in another branch.
### Entry guard
Require era = home, evidence, witnessed, outcome = saved and a final witnessed saved record with matching cycle, parts and stresses. Reject missing, non-finite or inconsistent data without writing. A separate Continue Chapter II action creates a child save. Loading Chapter I alone must never advance it.
### Why the obvious rule fails
The 0.9.11 model in chronology.js yields three safe builds among 27. Using the largest raw reading routes two to drift, one to heat and none to shock. The readings describe different phenomena. A relative measure distinguishes the mechanical case.
### Proposed route policy    /    version 1
For validated positive readings compute R = shock / drift. If heat is at least 0.95, send the pod to White Horizon. Otherwise if R is at least 0.95, send it to Sounding House. Otherwise use The Fold. Use raw stored values, never rounded displays. These cutoffs are narrative tuning for this release.
1912    A short mechanical impulse leaves a second strike in the membrane supports. The aged bearing carries the same mark.
2086    Retained heat leaves an annealed seam that matches a core sample beneath the ice.
2361    Delayed motion leaves two incompatible wear tracks on the same moving joint.
### Freeze the decision
Persist routeId, routeVersion, sourceCycle, parts and the three original readings once. Rebalance only new journeys. A change to Chapter I equations must trigger a reachability audit. Reject unsupported versions without overwriting progress.
---
# A finger owns the part
## MW–03    /    INPUT AND SIMULATION
Explore → select → settle → inspect → manipulate → inspect. Only Back releases ordinary inspection. A major transfer may temporarily own the camera and must return it to a usable view.
### Selection and framing
Raycast visible, enabled grips. Reject occlusion and remote selection outside each marked approach zone. First tap only selects. Fit the projection of the full swept volume against the usable landscape viewport, including end stops, finger travel and the HUD. Align with the working face from a collision-free inspection anchor. Preserve the player's walking pose separately.
### Contact
Capture one pointer. Project its ray onto the part’s plane, rail or joint tangent. Clamp the requested displacement at the first swept contact. Render resistance at the actual contact. A miss never moves the camera. A second contact suppresses input until all fingers lift. Cancel must never commit a tap. Disable pinch, wheel zoom and page gestures on the game surface.
### Simulation contract
Start at a fixed 1/60 s step with interpolation and four catch-up steps maximum. Pause on backgrounding. Use metres, seconds, radians and local axes. Each mechanism exposes grips, step, snapshot, restore and a completion predicate. Save the committed physical state before starting a reveal. Cosmetic particles cannot decide success.
### Reward and readability
Show force entering, travelling and doing work. Use local movement for small changes. Reserve a travelling shot for distant consequences. No header hints. One optional arrow points to the active installation. Pair every sound cue with movement or a visible trace. Keep fingertips clear of the evidence.
---
# The Sounding House
## SH    /    1912    /    ACOUSTIC HALL
A concrete cliff station. The sea presses against thick glass. The floor transmits a strike before the recording horn answers. Keep the ceramic mountings pale against wet black concrete.
### SH–01    Suspended resonator
Hand and rig   •   Pull a rim shoe along a curved seat. Its clamp flexes a suspension leaf. A separate striker delivers a measured impulse. The player reads the distribution of vibration across a membrane.
Model   •   Use six precomputed displacement shapes. For each mode integrate q″ + 2ζωq′ + ω²q = F. Recompute weights from shoe position and contact. Use an analytic damped update for fast modes. Displace the same mesh used by dust tracking.
Failure and save   •   A slack shoe lifts visibly and kills local coupling. Permit unloading from either side. Save shoe coordinates, seat contacts and the captured response. Let unrecorded vibration decay on reload.
Proof   •   A repeatable response produces a physical tracing. Test two distinct boundary conditions under the same impulse and verify different node patterns with sound muted.
### SH–02    Recording archive
Hand and rig   •   Translate cylinder carriers through a rack with shared transfer pockets. A carrier can leave its rail only on a supported bearing. Adjacent carriages visibly surrender space.
Model   •   Store an occupancy graph with stable cylinder IDs. Reserve both endpoints during transit. Sweep the full carrier envelope past projecting handles. Only transfer ownership at the receiving stop.
Failure and save   •   Blocked travel compresses a sprung nose. Retreat remains possible. Persist occupied pockets, reservations and carriage fractions. Never duplicate a cylinder across reload.
Proof   •   A recovered cylinder retains its recorded identity. Exhaustively check reachable rack states for a recovery path. The final carrier opens a view through the stack.
---
# A signal under pressure
## SH    /    1912    /    LOWER GALLERY
The archive carries an old voice. A second recording surface sits below the waterline. The two sources must remain independently legible.
### SH–03    Pressure coffin
Hand and rig   •   Seat segmented shoes against a deforming hatch surround. Movement changes which surfaces bear the door load. The player reads compression through a cutaway gasket and a submerged sight window.
Model   •   In a simplified game model assign each segment load from its compressed travel. Solve the door’s translation and tilt against the external resultant. Display leakage along unsupported arcs. Keep the door captive while its support is unstable.
Failure and save   •   Local lift admits water into a sacrificial channel. The door settles onto catches. Allow a controlled retreat. Save shoe travel, retained water and catch state. Recompute distortion from loads.
Proof   •   The hatch must clear its actual swept opening before the protected surface becomes collectible. Test asymmetric loading and reload during a leak. Follow the waterline briefly as the chamber opens.
### SH–04    Listening machine
Hand and rig   •   Fit recovered recording media to separate pickups. Bend articulated acoustic paths into a shared receiver. Physical path length changes arrival time. Observe two styluses drawing on one moving paper strip.
Model   •   Represent each path by connected segments with delay proportional to length. Compare two distinct recorded envelopes over a full revolution. Require valid source identity, continuous contact and stable correlation. Silence cannot pass.
Failure and save   •   Lost contact leaves a gap in the ink. Keep the media fitted. Store path geometry, source IDs and recorded paper position. Allow replay without consuming material.
Proof   •   The recorder reveals an imprint of the second call. Track the paper as it emerges. Verify that a copied input or one missing pickup cannot yield evidence. The pod receives a dated relief of the waveform.
---
# The White Horizon
## WH    /    2086    /    SUBGLACIAL STATION
A ship passes under the ice. Its wake moves through illuminated service wells. Compare the latest creator-supplied Antarctica model before reusing any geometry or motion. No prior Sites build is assumed.
### WH–01    Ice-core extractor
Hand and rig   •   Telescope a sampling sleeve around a stratified column. Independent jaws distribute force through a compliant liner. The advancing fracture front remains visible in side lighting.
Model   •   Divide the sample into bands with stiffness, temperature and damage. Integrate excess local stress over time. Bind cracks to a seeded fracture graph. The liner retains all fragments.
Failure and save   •   A split changes the support available to the next section. Let the operator retract and re-sleeve the retained core. Save the fracture mask, jaw travel, band temperatures and depth. Never destroy the unique inclusion.
Proof   •   A stable sample exposes an unexpected metallic seam. Test fast versus gradual loading, mid-fracture reload and recovery after every permitted split. Keep the view on the sample.
### WH–02    Compliant crossing
Hand and rig   •   Physically reposition temporary bearing saddles beneath a flexible walkway. The deck bows as the player changes where their weight rests. The visible floor is also the walkable surface.
Model   •   Use a short chain of flexural elements with constrained end positions and load from the player’s foot contact. Solve bending iteratively. Drive collision and rendering from the same interpolated nodes.
Failure and save   •   Excess deflection catches on a lower cradle. A reachable refuge travels with the deck. Save saddle sockets, deflections and the last stable footing. Restore there if surface contact is invalid.
Proof   •   Traversal exposes a submerged bay from above. Test retreat from each panel with every support position. A stationary player must follow vertical movement without sliding through a seam.
---
# Below the shelf
## WH    /    2086    /    RECOVERY BAY
Keep the water surface continuous between rooms. A passing wake may reveal depth and scale. Never make the player wait for a decorative ship to solve a puzzle.
### WH–03    Submerged recovery vehicle
Hand and rig   •   Reach through the dock gantry to attach a recovery sling to an asymmetrical articulated vehicle. Manipulate the body’s folding flotation chambers. The inaccessible end moves in response.
Model   •   Solve motion in a vertical plane. Integrate buoyancy at each displaced volume, weight at the mass centre and tension only in taut sling segments. Include angular drag and swept clearance under the dock lip.
Failure and save   •   Side contact scrapes frost away and arrests rotation. A safety tether prevents loss. Persist chamber geometry, attachment IDs, tether length, position and velocity. Restore with constraint projection before rendering.
Proof   •   Recover the vehicle’s sealed cargo without hull penetration. Test slack, rebound and interrupted motion. Follow a rising bubble trail beneath the hull only after the load is secure.
### WH–04    Cryogenic lattice
Hand and rig   •   Place conductive bridges between nested frames and a cold store. Thermal expansion changes the space available for removing an embedded object. Frost retreats locally along the real contact path.
Model   •   Treat each frame as a thermal node. Heat transfer follows conductance times temperature difference. Use an implicit step. Scale clearance by calibrated expansion and constrain contact forces. Exaggerate displacement visibly for play.
Failure and save   •   A trapped frame elastically loads its neighbours. Detaching a bridge permits equilibration. Save temperatures, bridge endpoints and retained strain. No offline heat accumulation.
Proof   •   The inclusion carries the pod’s manufacturing mark beneath older ice. Verify conservation in an isolated pair, bounded temperature and no ejection through a closed gap. The pod retains the inclusion.
---
# The Fold
## FL    /    2361    /    HABITAT INTERIOR
A second habitat occasionally crosses the windows out of phase. Give the active structure sharp contact shadows. Make displaced history legible through broken reflections and different edge profiles.
### FL–01    Impossible joint
Hand and rig   •   Guide one captive shell over a continuous curved bearing surface. Its orientation changes with the path taken. A cutaway exposes the internal rolling contact without revealing the full track.
Model   •   Store surface coordinates and an orientation quaternion. Transport the tangent frame incrementally along the path. Sweep the keyed internal lobe against the shell. Position alone cannot determine clearance.
Failure and save   •   An obstructed lobe leaves a visible pressure mark. Reverse motion along the contact path remains available. Persist quaternion, surface patch, coordinates and recent path samples.
Proof   •   Reaching one point by different paths must produce different orientations. Retracing exactly must restore the initial orientation within tolerance. The joint’s freed shell becomes a structural bearing.
### FL–02    Origami chamber
Hand and rig   •   Pull a structural crease from a protected landing. Connected faces move as a closed linkage. A former wall can become walkable. Preserve a fixed horizon during direct manipulation.
Model   •   Author rigid face polygons, shared hinge axes, signed fold limits and closed loops. Drive one crease and solve the others for vertex coincidence. Sweep nonadjacent faces and the player capsule before accepting the pose.
Failure and save   •   At self-contact, faces stop and a compressed seam becomes visible. Reject a fold that traps the player. Store hinge angles, linkage branch and protected landing ID.
Proof   •   An opening must admit the full player capsule. Check every reachable fold for an exit and compare adjacent vertices after reload. Let changing light through the opening reveal the new room.
---
# What persists in motion
## FL    /    2361    /    DISPLACED HABITAT
A surface remembers contact that has yet to happen. Keep each fictional rule consistent enough for the player to make a prediction and test it.
### FL–03    Inertial gallery
Hand and rig   •   Move compliant interception vanes into the paths of free masses. Deflection, contact duration and release direction determine where momentum travels. A separate catch physically stores received impulse.
Model   •   Integrate translation and spin under a spatial gravity field. Use continuous collision detection, bounded restitution and equal opposing impulses at contact. Keep the field readable through free debris.
Failure and save   •   Missed masses enter a passive capture basin accessible from the gallery. Return one mass without resetting the others. Save transforms, velocities, vane deflections and stored impulse.
Proof   •   A receiver must physically capture the required transfer. Check tunnelling at low frame rates and energy decay with gravity disabled. Follow the receiving structure as it unfolds across the void.
### FL–04    Temporal specimen
Hand and rig   •   Manipulate a single object whose components remember different histories. A contact can leave a permanent impression on a later surface. The player can inspect that imprint from the opposite face.
Model   •   Give every part a stable identity and a small directed graph of material states. A contact writes an event with parent, affected surface and deformation. Rebuild later geometry in causal order. Keep one physical location and era throughout.
Failure and save   •   A contradiction arrests the affected surface. Peeling back the latest local imprint retracts only dependent events. Persist event IDs, parent links and committed geometry version.
Proof   •   Replay an event log twice and compare geometry hashes. Reject cycles and duplicate events. The specimen carries two dates on a single contact scar. Seat that scar in the pod’s original joint.
---
# The return to Now
## MW–10    /    POD AND SAVE BOUNDARY
Preserve the original hull silhouette, flyweights, return path and spring bed. Later engineering wraps the existing assembly. Its wear tells the player which history the machine survived.
### Physical continuity
The original canopy exposes an aged inner cradle. Give each route a distinct physical record. The relief bends around a drum, the cold inclusion sits in an insulated recess, or the scar occupies a bearing surface. Their fit is the consequence of prior work. Do not turn these into three equivalent placement puzzles.
### Evidence and exit
Each installation owns a durable completion event and one persistent world change. Require all four branch events and its valid evidence before enabling departure. The exit is deliberate. Restore a missed presentation without repeating mechanical work. Keep the unvisited branches dormant.
### The Empty House
Return to the same front hall in Now. A household object bears the same trace as the route evidence. Let the player handle it before the telephone rings. The voice, the silence that follows and the altered object carry the story. Leave the crossing saved. End at a stable checkpoint before any Chapter III travel.
### Proposed save extension
chapter2 = {schema, routeVersion, sourceSlot, sourceCycle, sourceBuild, routeId, location, mechanisms, evidence, pendingReveal, checkpoint}
Key mechanisms by branch and station. Keep physical payload, revision and completed event ID together. Write completion and pendingReveal in one child-slot save. Acknowledge presentation separately. Rehydrate geometry before enabling input. On failure retain the last valid save and surface the storage warning.
### Integration points
chronology.js owns evidence. title/ledger.js validates copies and branches. title/menu.js owns opt-in. game.js controls focus. passage.js changes location. Add new modules through game.html and pack.py. Keep Chapter I era keys intact and isolate inactive station ticks.
---
# Release gates
## MW–11    /    VERIFICATION AND DELIVERY
Start with a separate development branch from 3cc8568. Keep the live Chapter I deployment unchanged while testing. Treat every number below as an initial engineering target.
### 01    Route and persistence
Enumerate all 27 builds with predictBuild. Require 24 ineligible and one eligible build per destination. Reject stale records, unrelated victories and incomplete crossings. Compare parent saves byte for byte after creation, failure and rewind. Verify update, offline cold start and separate profiles.
### 02    One working mechanism
Prototype SH–01 with one moving shoe, contact loss, striker and recording surface. Show a reversible failure and a visible signal path. Save during motion. Resume while preserving the recorded trace. Confirm the player can discover the interaction without a journal instruction.
### 03    Input and presentation
Test 667 × 320, 844 × 390, 915 × 370 and 1280 × 575 plus a physical phone and tablet. Assert all swept grips fit with a 22 CSS pixel touch radius or use an offset grip. Check misses, two fingers, interrupted drag, orientation fallback, Back and system bars. Verify identical outcomes at 30 and 60 fps.
### 04    Performance and isolation
Target 16.7 ms per frame on recent phones and 33.3 ms on the tablet fallback. Profile 95th percentile after warm-up. Reduce reflections and particles before contact detail. Load one branch at a time. Check five returns for retained meshes, voices and textures.
### 05    Acceptance
Run npm run build, npm test, npm run test:browser and npm run test:installed. Capture touch evidence before changing assertions. Record device, build and observed failures. A passing script verifies a route. A blind player must still explain cause, consequence and recovery. Reject any station solved by translating an earlier sequence.
