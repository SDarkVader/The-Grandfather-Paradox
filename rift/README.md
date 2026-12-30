# Chapters II and III · Connected playtest

Open `/rift/index.html` in landscape. The test begins facing the outpost and ends at the saved demo checkpoint. Tap a machine to inspect it, drag adjustable parts and tap individual actions. Wide restores the view. The journal contains recollections. There is no next chapter or automatic departure in this build.

The playtest stores progress under `meridian.story.ii-iii` on this origin. The separate `chapter3.html` fixture supplies prerequisites in a sandbox slot. Neither is a migration of the installed game. The legacy Fracture and Habitat route remains separately accessible via `/rift/#arrival`.

## Verification

From the repository root with Playwright installed, serve the directory with `python3 -m http.server 8233 --bind 127.0.0.1`. In another shell run

    node rift/connected.cjs
    ALT=1 node rift/connected.cjs 1024 768

The runner drives Chromium touch input with a controlled clock. It reads state for calibration and asserts control targeting and earned progress. It samples the lamp materials, ring angle and sphere path. No save is seeded. ALT changes the order in II, uses the other transition and optional component and interrupts two III stations. Both reload at the chapter boundary and after the return, then check sandbox isolation. ALT also reloads during the return and presses Skip. Set PICS=1 to draw WebGL checkpoints in /tmp. This is an interaction regression, not a frame rate or human difficulty measurement.

## Chapter I integration note

Keep the reproduction branch 5333b8b for its focus, pinch, camera and render changes. It also changes difficulty. Its original matrix stops at retuning after the new pressure limit. A separate single-route test with revised input order cleared that step. Its density test still expects automatic shadow refresh after recovery while the branch schedules refreshes manually. Reconcile both tests before integrating. The earlier tablet geometry branch dd86236 is already an ancestor.

---

# The Fold · 2361

This separate playtest starts at `/rift/#arrival`. Finish The Fracture and enter the phrase on the far bank. Choose **Enter the Habitat**. The same browser will offer the entrance again on a later visit. The installed game has a separate save.

Stage Two preserves its own state when you return to the far bank. **Restart Stage** resets only the habitat. Reaching the recovered pod is the end of this build. There is no automatic departure.

## Verification

Serve the repository root on port 8111. The tests use Playwright with Chromium at /usr/bin/chromium. They dispatch touch events with a controlled simulation clock. Most GPU draws are suppressed during automated runs. The test files contain puzzle solutions.

- `node rift/test.cjs` starts in The Fracture with an empty profile and tests the transition after reloading the unlock.
- `node rift/habitat-test.cjs 844 390` supplies only the Stage One unlock. The test enters the habitat, walks the galleries, manipulates the machinery, exercises recovery, and plays the extraction.
- `ALT=1 node rift/habitat-test.cjs 1024 768` changes the order of exploration and exercises Skip during the final sequence.
- Set `PICS=1` for rendered checkpoints in /tmp.

These tests do not measure physical touch feel, audio quality, human difficulty or mobile frame rates. MNEME uses locally rendered Kokoro dialogue with the same bf_emma voice as the crossing. No external speech service or credentials are required to play.
