# Meridian Works 0.11.7 · Android test build

Install Meridian.apk over the same signed Meridian application. Keep the old installation in place to retain its Android WebView storage. Browser and home-screen web saves use a separate origin. This test build keeps the existing profile and timeline IDs and creates a separate Fold/Causeway checkpoint per successful passage.

The application runs the game locally in an accelerated Android WebView, with all story assets bundled. It requests fixed landscape, immersive fullscreen and a wake lock on the visible activity only. Android Back and Exit both ask for confirmation. Save & Title returns to the launcher. Chapter I's successful crossing offers Chapter II. Continue story resumes the later journey once it has started. Chapter III reaches a resumable demo checkpoint. This is an expansion point for later chapters.

The built-in updater reads game-update.json and index.html on the main branch. It checks the SHA-256 digest and release ID before atomic replacement. This cache is separate from the older Pages cache. Only update these branch files together. Native shell changes require another signed APK with a higher versionCode. Keep signing material outside Git.

## Verification from the repository root

Use the build environment variables listed in android/build.sh. The Android SDK tools and signing material are external.

    npm run build
    bash android/build.sh
    npm test
    node density-test.cjs
    node installed-test.cjs
    node e2e.cjs
    node android/smoke.cjs
    node solutions/rim-recovery.cjs
    PICS=/tmp/meridian KEYSHOTS=1 node solutions/fresh.cjs
    ROUTE_INDEX=1 node solutions/fresh.cjs
    ROUTE_INDEX=2 node solutions/fresh.cjs
    APK=1 node rift/connected.cjs
    APK=1 ALT=1 node rift/connected.cjs 1024 768

The APK tests extract the embedded HTML and deny external network requests. Each fresh run starts a new Chromium context at the Android origin with empty storage. It navigates the title screen, walks the workshop and traverses both chapter transitions in the same slot. The harness reads state to aim gestures and steps the clock. With PICS set, it renders selected WebGL frames for review. Omit KEYSHOTS for additional stations. The inputs and intermediate frames contain spoilers.

The separate rift/connected.cjs tests start with an unwitnessed Chapter I crossing fixture. They use touch to focus and witness the crossing, then play through II and III using a controlled clock. Chapter I's build and refit matrix runs separately. These checks cannot verify native lifecycle, immersion, installation, audio quality or physical GPU performance on a handset.


## Continuing the story

The launcher stores the witnessed history with the original player, timeline and cycle. The later chapters use the existing checkpoint key for that crossing. The child reads the engine loads from its parent on every launch. The transmission mask pins earlier calibrations for saves with work already in progress. Do not copy calibration values from an unrelated timeline.

The platform release, the return sequence and the demo checkpoint are distinct states. Resume from the checkpoint when adding a later chapter. Keep the player, crossing, previous choices and checkpoint on the same timeline. A save made during the return has earned the transition and can replay it. The Story Map recognises an older completed save separately so earned progress stays visible before the new sequence.

See the [0.11.7 verification report](../verification/0.11.7.md) for the closing scene, fresh runs and update checks. The [test directory](../solutions/0.11.7/) contains spoilers, including the final shot.
