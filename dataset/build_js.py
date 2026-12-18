"""Copy data.json into js/data.js so the site also works when opened as a local file (no web server needed)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((root / 'data.json').read_text(encoding='utf-8'))
(root / 'js' / 'data.js').write_text('window.SP_DATA=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';', encoding='utf-8')
print('js/data.js updated')
