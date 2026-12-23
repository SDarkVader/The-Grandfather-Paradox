"""Build both self-contained HTML editions without fetching any dependencies."""
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent
out = root / 'dist'
out.mkdir(exist_ok=True)

def inline(match):
    return '<script>\n' + (root / match[1]).read_text(encoding='utf-8') + '\n</script>'

source = (root / 'index.html').read_text(encoding='utf-8')
page = re.sub(r'<script src="([^"]+)"></script>', inline, source)
page += '<!--' + (root / 'THREE-LICENSE.txt').read_text(encoding='utf-8') + '-->'
(out / 'Meridian-V.html').write_text(page, encoding='utf-8')

bench = json.loads((root / 'bench.json').read_text())
assert not bench['fabricated'] and not bench['coreFit'] and not bench['records']
assert all(bench[k] == -1 for k in ['massRadius', 'springSeat', 'coolingPath'])
state = json.dumps(bench, separators=(',', ':')).replace('<', r'\u003c')
quick = page.replace('<body>', '<body><script>window.workbench=' + state + '</script>', 1)
(out / 'Meridian-V-Core.html').write_text(quick, encoding='utf-8')
