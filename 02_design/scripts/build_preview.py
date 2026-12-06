#!/usr/bin/env python3
"""Baut 02_design/preview.html aus der Vorlage. Eine Datei, ohne fremde Adressen.

Aufruf:  python3 scripts/build_preview.py
Eingaben: scripts/preview.template.html, tokens.css, fonts/*.woff2, scripts/icons.sprite.svg, visuals/brand-visuals.js
"""
import base64, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
tpl = (ROOT / 'scripts' / 'preview.template.html').read_text(encoding='utf-8')
tokens = (ROOT / 'tokens.css').read_text(encoding='utf-8')

# Die @font-face Regeln mit Pfaden nach node_modules gelten für die Website. Die Vorschau bettet die Schriften ein.
tokens_inline = re.sub(r"@font-face\s*\{[^}]*node_modules[^}]*\}\s*", '', tokens)

def face(family, file):
    data = base64.b64encode((ROOT / 'fonts' / file).read_bytes()).decode('ascii')
    return ("@font-face{font-family:'%s';font-style:normal;font-display:block;font-weight:1 1000;"
            "src:url(data:font/woff2;base64,%s) format('woff2-variations')}" % (family, data))

fonts = '\n'.join([
    face('Sofia Sans Variable', 'sofia-sans-latin-wght-normal.woff2'),
    face('Sofia Sans Condensed Variable', 'sofia-sans-condensed-latin-wght-normal.woff2'),
])
icons = (ROOT / 'scripts' / 'icons.sprite.svg').read_text(encoding='utf-8')
visuals = (ROOT / 'visuals' / 'brand-visuals.js').read_text(encoding='utf-8')

out = (tpl.replace('/*@@FONTS@@*/', fonts)
          .replace('/*@@TOKENS@@*/', tokens_inline)
          .replace('<!--@@ICONS@@-->', icons)
          .replace('/*@@VISUALS@@*/', visuals))
assert '@@' not in out, 'Platzhalter nicht ersetzt'
(ROOT / 'preview.html').write_text(out, encoding='utf-8')
print('preview.html', round(len(out.encode('utf-8')) / 1024), 'KB')
