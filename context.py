"""Print focused, human-readable source context from the current checkout."""
import argparse
from pathlib import Path

groups = {
    'story': 'engine.js chronology.js passage.js notes.js API.md',
    'core': 'assembly.js core.js chronology.js assembly-test.js bench.json',
    'profiles': 'title/ledger.js title/menu.js engine.js save-test.cjs',
    'title': 'title/menu.html title/menu.css title/menu.js title/light.js title/wordmark.py title/desk.py title/drawing.js landscape.js',
    'display': 'hall.js finish.js game.js game.html landscape.js density-test.cjs',
    'harbour': 'present.js present-test.js hall.js audio.js',
    'offline': 'pack.py title/worker.js title/offline.js app.webmanifest e2e.cjs',
}
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('topic', choices=groups)
args = cli.parse_args()
base = Path(__file__).resolve().parent
for name in ['PLAYGROUND.md', *groups[args.topic].split()]:
    print(f'\n===== {name} =====\n')
    print((base / name).read_text(encoding='utf-8'))
