"""Check the published game against the signed Android package."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

site = b"https://raw.githubusercontent.com/SDarkVader/The-Grandfather-Paradox/main/"
meta = json.loads(Path("game-update.json").read_text())
html = Path("index.html").read_bytes()
assert meta["version"] == json.loads(Path("package.json").read_text())["version"]
assert hashlib.sha256(html).hexdigest() == meta["sha256"]
assert f'data-release="{meta["build"]}"'.encode() in html
with ZipFile("Meridian.apk") as apk:
    assert apk.read("assets/index.html") == html, "Rebuild the Android package"
    dex = apk.read("classes.dex")
    assert site in dex and b"/test/trilogy/" not in dex, "Incorrect update channel"
print("Verified embedded game, release metadata and main update channel")
