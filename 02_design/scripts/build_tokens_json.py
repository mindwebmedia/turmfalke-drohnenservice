#!/usr/bin/env python3
"""Schreibt tokens.json aus tokens.css. tokens.css ist die Quelle, tokens.json die maschinenlesbare Kopie.

Aufruf:  python3 scripts/build_tokens_json.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
css = (ROOT / 'tokens.css').read_text(encoding='utf-8')


def block(selector_regex, text=css):
    m = re.search(selector_regex + r'\s*\{(.*?)\n\s*\}', text, re.S)
    out = {}
    if not m:
        return out
    for name, value, comment in re.findall(r'(--ds-[a-z0-9-]+):\s*([^;]+);[ \t]*(?:/\*\s*(.*?)\s*\*/)?', m.group(1)):
        entry = {'value': value.strip()}
        if comment:
            entry['note'] = comment
            if 'NEU' in comment:
                entry['new'] = True
        out[name] = entry
    return out


root = block(r'\n:root')
desktop = block(r'@media \(min-width: 64rem\)\s*\{\s*:root')
GROUPS = [
    ('color', '--ds-color-'), ('gradient', '--ds-gradient-'), ('font', '--ds-font-'), ('text', '--ds-text-'), ('leading', '--ds-leading-'),
    ('tracking', '--ds-tracking-'), ('radius', '--ds-radius-'), ('shadow', '--ds-shadow-'), ('space', '--ds-space-'),
    ('size', ('--ds-container', '--ds-header-h', '--ds-sticky-h', '--ds-tap', '--ds-btn-', '--ds-input-h', '--ds-focus-')),
    ('motion', ('--ds-duration', '--ds-ease')),
]


def group(tokens):
    out = {}
    for name, entry in tokens.items():
        for g, prefix in GROUPS:
            if name.startswith(prefix):
                out.setdefault(g, {})[name] = entry
                break
        else:
            out.setdefault('other', {})[name] = entry
    return out


data = {
    '$meta': {
        'brand': 'Turmfalke Drohnenservice',
        'source': 'tokens.css (Design Agent, 03.12.2026)',
        'target': 'site/src/styles/tokens.css',
        'rule': 'Namen des Architekten unverändert. new = vom Design Agenten ergänzt, auch in theme.css abbilden.',
        'colorWorlds': {
            'surface': 'Weiß, Papierviolett, Ultraviolett. Für alle Flächen und Bedienelemente.',
            'data': 'Wärmebild Skala thermal-1 bis thermal-5. Nur in Bildern, Diagrammen, Viewer.',
            'action': 'Signalgelb. Nur der Hauptbutton „Preis berechnen“ (intent calculator).',
        },
    },
    'root': group(root),
    'desktop': {'media': '(min-width: 64rem)', 'tokens': desktop},
    'tone': {
        'muted': block(r"\[data-tone='muted'\]"),
        'contrast': block(r"\[data-tone='contrast'\]"),
    },
    'fonts': {
        'display': {'family': 'Sofia Sans Condensed Variable', 'npm': '@fontsource-variable/sofia-sans-condensed', 'version': '5.3.0', 'license': 'OFL-1.1', 'axes': {'wght': [1, 1000]},
                    'use': 'Überschriften, Buttons, Preise, Beschriftung in Grafiken', 'weights': {'heading': 700, 'button': 700, 'logoPlaceholder': 800},
                    'files': ['sofia-sans-condensed-latin-wght-normal.woff2', 'sofia-sans-condensed-latin-ext-wght-normal.woff2'], 'preload': 'sofia-sans-condensed-latin-wght-normal.woff2', 'kb': 41},
        'text': {'family': 'Sofia Sans Variable', 'npm': '@fontsource-variable/sofia-sans', 'version': '5.3.0', 'license': 'OFL-1.1', 'axes': {'wght': [1, 1000]},
                 'use': 'Fließtext, Formulare, Navigation, Tabellen', 'weights': {'normal': 400, 'medium': 500, 'semibold': 600, 'bold': 700},
                 'files': ['sofia-sans-latin-wght-normal.woff2', 'sofia-sans-latin-ext-wght-normal.woff2'], 'preload': 'sofia-sans-latin-wght-normal.woff2', 'kb': 40},
        'fallback': {
            'Sofia Sans Fallback': {'local': ['Arial', 'Liberation Sans', 'Helvetica'], 'size-adjust': '96.46%', 'ascent-override': '93.31%', 'descent-override': '31.1%', 'line-gap-override': '0%'},
            'Sofia Sans Condensed Fallback': {'local': ['Arial Bold', 'Liberation Sans Bold', 'Helvetica Bold'], 'font-weight': 700, 'size-adjust': '72.74%', 'ascent-override': '123.73%', 'descent-override': '41.24%', 'line-gap-override': '0%'},
        },
        'numerals': {'default': 'lining-nums (proportional)', 'columns': 'tabular-nums lining-nums, nur wo Zahlen untereinander stehen'},
        'missingGlyphs': ['≤', '≥', '≈', '✓', '→', '‰', 'schmales geschütztes Leerzeichen U+202F'],
    },
    'breakpoints': {'sm': '30rem (480 px)', 'md': '48rem (768 px)', 'lg': '64rem (1024 px)', 'xl': '80rem (1280 px)', 'shortDesktop': '(min-width: 64rem) and (max-height: 47.5rem)'},
    'grid': {'mobileColumns': 4, 'desktopColumns': 12, 'gapMobile': '1rem', 'gapDesktop': '1.5rem', 'heroDesktop': '1fr 1fr, Abstand 3rem', 'spacingSteps': '4 8 12 16 24 32 48 64 96 px (Tailwind 1 2 3 4 6 8 12 16 24)'},
    'icons': {'set': 'Lucide', 'license': 'ISC (einzelne Icons aus Feather: MIT)', 'grid': 24, 'strokeWidth': 1.75, 'strokeWidthLarge': 1.5, 'sizes': {'inline': 20, 'default': 24, 'feature': 28, 'card': 30}, 'caps': 'round', 'color': 'currentColor, in der Regel brand'},
    'components': {
        'button': {'heights': {'md': '3rem', 'lg': '3.5rem'}, 'paddingInline': {'md': '1.25rem', 'lg': '1.75rem'}, 'fontSize': {'md': '1.1875rem', 'lg': '1.3125rem'}, 'font': 'display 700', 'radius': 'md',
                   'variants': {'action': 'Signalgelb, nur intent calculator', 'primary': 'Ultraviolett, Weiter und Senden in Formularen', 'secondary': 'Rahmen 1,5 px in ink', 'tertiary': 'Text unterstrichen'}},
        'input': {'height': '3.5rem', 'fontSize': '1.125rem', 'border': '1.5px line-strong', 'radius': 'md', 'paddingInline': '1rem', 'labelSize': '1rem 600'},
        'tile': {'minHeight': '4.5rem', 'border': '1.5px line-strong', 'selected': '2px brand, Fläche brand-soft, Auswahlpunkt gefüllt'},
        'card': {'border': '1px line', 'radius': 'lg', 'padding': '1.25rem', 'shadow': 'keiner'},
        'frame': {'border': '1px line', 'radius': 'lg', 'planHead': 'Art, Motiv, Sicht. Art auf Nachtviolett'},
        'stickyBar': {'height': '4.5rem plus safe-area', 'button': '3.25rem', 'shadow': 'up'},
        'header': {'mobile': '4rem', 'desktop': '4.5rem'},
    },
}
(ROOT / 'tokens.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
n = sum(len(v) for v in data['root'].values())
print('tokens.json:', n, 'Tokens in :root,', len(data['tone']['contrast']), 'im Ton contrast,', sum(1 for g in data['root'].values() for e in g.values() if e.get('new')), 'neu')
