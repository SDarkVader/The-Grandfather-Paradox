"""Pack the Pages game and both direct-play editions without fetching any dependencies."""
from pathlib import Path
import json
import re
import wave
from base64 import b64encode

root = Path(__file__).resolve().parent
out = root / 'dist'
out.mkdir(exist_ok=True)

def contacts():
    samples = {}
    for name in ('keeper', 'seal'):
        with wave.open(str(root / 'audio' / (name + '.wav')), 'rb') as take:
            assert (take.getnchannels(), take.getsampwidth(), take.getframerate()) == (1, 2, 24000)
            samples[name] = b64encode(take.readframes(take.getnframes())).decode('ascii')
    return '<script>window.podContacts=' + json.dumps(samples) + '</script>'

def inline(match):
    preload = contacts() if match[1] == 'audio.js' else ''
    return preload + '<script>\n' + (root / match[1]).read_text(encoding='utf-8') + '\n</script>'

source = (root / 'game.html').read_text(encoding='utf-8')
page = re.sub(r'<script src="([^"]+)"></script>', inline, source)
page += '<!--' + (root / 'THREE-LICENSE.txt').read_text(encoding='utf-8') + '-->'
(out / 'Meridian-V.html').write_text(page, encoding='utf-8')

bench = json.loads((root / 'bench.json').read_text())
assert not bench['fabricated'] and not bench['coreFit'] and not bench['records']
assert all(bench[k] == -1 for k in ['massRadius', 'springSeat', 'coolingPath'])
state = json.dumps(bench, separators=(',', ':')).replace('<', r'\u003c')
quick = page.replace('<body>', '<body><script>window.workbench=' + state + '</script>', 1)
(out / 'Meridian-V-Core.html').write_text(quick, encoding='utf-8')

# The launcher and live game ship atomically as one offline-capable document.
# No external script URL can go stale during an interrupted deployment.
from title.wordmark import plate
from title.desk import desk, key
from hashlib import sha256
title = root / 'title'

def read(path):
    return (title / path).read_text(encoding='utf-8')

def blob(path):
    return b64encode((title / path).read_bytes()).decode('ascii')

parent = '<script>window.storyHost=parent.Meridian;window.workbench=window.storyHost.state</script>'
game = page.replace('<body>', '<body>'+parent, 1)
version = json.loads((root / 'package.json').read_text())['version']
def landscape_css():
    # Rotate the launcher and its game frame together. Top-layer dialogs
    # have their own viewport, independent of body transforms.
    css = read('menu.css')
    rotated = re.sub(r'(?<=\d)(d?v)([wh])', lambda m: m[1]+('w' if m[2]=='h' else 'h'), css)
    rotated = re.sub(r'((?:max|min)-)(width|height):', lambda m:m[1]+('height' if m[2]=='width' else 'width')+':',rotated)
    rotated = rotated.replace('orientation:landscape','orientation:portrait').replace('min-aspect-ratio:21/10','max-aspect-ratio:10/21').replace('max-aspect-ratio:5/4','min-aspect-ratio:4/5')
    return '@media(orientation:landscape){'+css+'} @media(orientation:portrait){'+rotated+"""
    html{overflow:hidden;background:#040d12}
    body{position:fixed;inset:0 auto auto 0;transform-origin:0 0;transform:translateX(100dvw) rotate(90deg);width:100dvh;height:100dvw;overflow:hidden}
    dialog{rotate:90deg;inset:-100vmax;max-width:96dvh;max-height:94dvw}
    }"""

parts = {
    'ICON': blob('touch.png'), 'PAINT': json.dumps({k:'data:image/webp;base64,' + blob(k+'.webp') for k in ['pod','glass','well','works','crossing']}), 'FONT': blob('space-grotesk.woff2'), 'UIFONT': blob('dm-sans.woff2'), 'PLATE': plate(), 'DESK':desk(), 'KEY':key(), 'START':key(True),
    'BENCH': state, 'GAME': json.dumps(game,ensure_ascii=False).replace('<',r'\u003c'),
    'CSS': landscape_css(), 'VERSION':version, 'LICENSE':(read('OFL.txt')+read('DM-OFL.txt')).replace('--','- -'),
    'CODE':(root/'landscape.js').read_text(encoding='utf-8')+'\n'+'\n'.join(read(s+'.js') for s in ['ledger','light','menu','offline'])
}
doc = read('menu.html')
for k,v in parts.items():
    doc = doc.replace('@'+k+'@', v)
# Ship the connected Fold/Causeway in the same document and WebView origin.
doc=doc.replace('@SCORE@',b64encode((root/'audio/meridian.mp3').read_bytes()).decode())
chapter_one_template=doc
fold = root / 'rift'
def trial_source(match):
    code = (fold / match[1].split('?')[0]).read_text()
    return '<script>' + code + '</script>'
trial = re.sub(r'<script src="([^"]+)"></script>',trial_source,(fold/'index.html').read_text())
trial = trial.replace("'rift.webp'", "'data:image/webp;base64,"+b64encode((fold/'rift.webp').read_bytes()).decode()+"'")
trial = trial.replace('../title/space-grotesk.woff2', 'data:font/woff2;base64,'+blob('space-grotesk.woff2'))
voices=['data:audio/mpeg;base64,'+b64encode((fold/f'echo{i}.mp3').read_bytes()).decode() for i in range(4)]
trial=trial.replace("fetch('echo'+i+'.mp3')","fetch("+json.dumps(voices)+"[i])")
source=(root/'chronology.js').read_text()
planner=source[source.index('function stress'):source.index('function currentBuild')]+(root/'chapter2/route.cjs').read_text().split('module.exports')[0]
bridge='const FRACTURE='+json.dumps(trial).replace('<',r'\u003c')+';\n'+planner+'\n'+(root/'fracture/entry.js').read_text()+'\n'
doc=doc.replace('function details(s){',bridge+'function details(s){',1)
worker = read('worker.js')
digest = sha256((doc+worker+(root / 'app.webmanifest').read_text()+blob('icon192.png')+blob('icon512.png')).encode()).hexdigest()[:12]
for name,data in [('index.html',doc),('sw.js',worker)]:
    (root / name).write_text(data.replace('@RELEASE@',digest),encoding='utf-8')
print('Meridian', version, digest)
(root/'game-update.json').write_text(json.dumps(dict(version=version,build=digest,
    sha256=sha256((root/'index.html').read_bytes()).hexdigest()))+'\n')
