"""Build source messages for OpenAI Platform Playground without a network call."""
import argparse
from pathlib import Path
from shutil import copyfile

base = Path(__file__).resolve().parent
groups = {
    'transit': 'orrery.js hall.js layout.js game.js engine.js rigging.js pointer-tests.js transit-test.cjs',
    'water': 'water.js water-test.cjs pump-test.cjs game.js',
    'pod': 'pod.js pod-lift.js pod-seat.js pod-hall.js rigging.js game.js pod-test.cjs pointer-tests.js bench.json',
    'sound': 'audio.js audio-test.cjs listen.cjs game.js title/menu.js',
    'story': 'engine.js chronology.js passage.js present.js notes.js game.js title/ledger.js title/menu.js API.md',
    'core': 'assembly.js core.js chronology.js passage.js rigging.js assembly-test.js press-touch.cjs bench.json',
    'survey': 'chronology.js routing-test.cjs return-touch.cjs forensics.js optics.js tide.js membrane.js cell.js forensic-test.js',
    'profiles': 'title/ledger.js title/menu.js engine.js save-test.cjs',
    'title': 'title/menu.html title/menu.css title/menu.js title/light.js title/wordmark.py title/desk.py title/drawing.js landscape.js',
    'display': 'hall.js finish.js game.js game.html landscape.js density-test.cjs',
    'harbour': 'present.js present-test.js hall.js audio.js',
    'offline': 'pack.py title/worker.js title/offline.js app.webmanifest e2e.cjs',
}


def read(name):
    return (base / name).read_text(encoding='utf-8')


def message(topic):
    task = read(f'playground/{topic}.txt') if topic in ('transit', 'pod') else (
        f"Review the {topic} subsystem of Meridian Works. Trace a player's action "
        "to its consequence and look for a reproducible failure. Propose a focused "
        "fix if needed, with a regression test and recovery steps.\n"
    )
    files = ['API.md', *groups[topic].split()]
    return task + ''.join(f'\n===== {name} =====\n\n{read(name)}' for name in dict.fromkeys(files))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('topic', nargs='?', choices=groups)
    cli.add_argument('--pack', type=Path, help='directory for a complete set of text prompts')
    args = cli.parse_args()
    if args.pack and not args.topic:
        args.pack.mkdir(parents=True, exist_ok=True)
        (args.pack / 'Developer.txt').write_text(read('playground/developer.txt'), encoding='utf-8')
        (args.pack / 'Start here.md').write_text(read('PLAYGROUND.md'), encoding='utf-8')
        (args.pack / 'First request.txt').write_text('\n\n'.join(read(f) for f in ['playground/developer.txt', 'HANDOVER.md', 'playground/expansion.txt']), encoding='utf-8')
        for name in ['AGENTS.md', 'HANDOVER.md', 'playground/expansion.txt', 'API.md', 'playground/developer.txt', 'playground/transit.txt', 'playground/pod.txt',
                     'screenshots/sill-interlock.jpg', 'screenshots/canopy-proof.jpg',
                     'screenshots/core-transfer.jpg', 'screenshots/year-register.jpg',
                     'screenshots/archive-train.jpg', 'screenshots/archive-cascade.jpg',
                     'screenshots/transit-drive.jpg', 'screenshots/transit-charge.jpg',
                     'screenshots/transit-shoe.jpg', 'screenshots/transit-zenith.jpg', 'screenshots/transit-grip.jpg', 'screenshots/field-journal.jpg',
                     'screenshots/hull.jpg', 'screenshots/pod.jpg', 'screenshots/waterworks.jpg']:
            (args.pack / name).parent.mkdir(exist_ok=True)
            copyfile(base / name, args.pack / name)
        for key in groups:
            (args.pack / (key.title() + '.txt')).write_text(message(key), encoding='utf-8')
    elif args.topic and not args.pack:
        print(message(args.topic))
    else:
        cli.error('choose one topic or --pack DIRECTORY')
