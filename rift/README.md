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
