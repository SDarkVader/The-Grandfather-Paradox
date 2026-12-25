#!/bin/bash
set -eu
# Run at repository root with Android build tools 35, API 35 and ECJ.
: "${TOOLS:?}" "${ANDROID_JAR:?}" "${ECJ:?}" "${KEYSTORE:?}" "${KEYPASS:?}"
out=$(mktemp -d)
mkdir -p "$out/res/drawable" "$out/assets" "$out/classes"
cp title/icon192.png "$out/res/drawable/icon.png"
cp index.html "$out/assets/"
java -jar "$ECJ" -proc:none -1.8 -bootclasspath "$ANDROID_JAR:$TOOLS/core-lambda-stubs.jar" -d "$out/classes" android/Game.java
"$TOOLS/d8" --min-api 26 --lib "$ANDROID_JAR" --output "$out" "$out"/classes/works/meridian/paradox/*.class
"$TOOLS/aapt" package -f -M android/AndroidManifest.xml -S "$out/res" -A "$out/assets" -I "$ANDROID_JAR" -F "$out/game.apk"
(cd "$out"; zip -q game.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$out/game.apk" "$out/aligned.apk"
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --v4-signing-enabled false --out Meridian.apk "$out/aligned.apk"
"$TOOLS/apksigner" verify --verbose Meridian.apk
"$TOOLS/aapt" dump badging Meridian.apk | head -8
