#!/usr/bin/env python3
"""Rechnet alle Textfarben gegen ihre Flächen nach WCAG 2.2 und prüft die Wärmebild Skala.

Aufruf:   python3 scripts/check_contrast.py
Eingabe:  tokens.css
Ausgabe:  contrast-report.md (Tabelle), Rückgabewert 1 bei einem Verstoß

Geprüft wird:
  1. Text und Bedienelemente: Kontrast nach WCAG 2.2 (1.4.3 Text 4,5:1, großer Text 3:1, 1.4.11 Grafik und Ränder 3:1)
  2. Wärmebild Skala: Helligkeit (OKLab L) steigt streng an, auch bei simulierter Farbfehlsichtigkeit (Machado 2009)
  3. Signalgelb: Abstand (OKLab) zu allen anderen Farben und zur Skala, damit die Aktionsfarbe einzig bleibt
"""
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = (ROOT / 'tokens.css').read_text(encoding='utf-8')


def block(selector_regex):
    m = re.search(selector_regex + r'\s*\{(.*?)\n\}', CSS, re.S)
    return dict(re.findall(r'(--ds-[a-z0-9-]+):\s*([^;]+);', m.group(1))) if m else {}


BASE = block(r'\n:root')
TONES = {'default': {}, 'muted': block(r"\[data-tone='muted'\]"), 'contrast': block(r"\[data-tone='contrast'\]")}


def tokens(tone):
    t = dict(BASE)
    t.update(TONES[tone])
    return t


def resolve(value, t, depth=0):
    value = value.strip()
    m = re.fullmatch(r'var\((--ds-[a-z0-9-]+)\)', value)
    if m and depth < 5:
        return resolve(t[m.group(1)], t, depth + 1)
    return value


def to_rgba(value):
    value = value.strip().lower()
    if value.startswith('#'):
        h = value[1:]
        return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)) + (1.0,)
    m = re.fullmatch(r'rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*/\s*([\d.]+)\s*\)', value)
    if m:
        return (int(m.group(1)) / 255, int(m.group(2)) / 255, int(m.group(3)) / 255, float(m.group(4)))
    raise ValueError('Farbe nicht lesbar: ' + value)


def over(fg, bg):
    """Farbe mit Deckkraft über einer deckenden Fläche."""
    a = fg[3]
    return tuple(fg[i] * a + bg[i] * (1 - a) for i in range(3)) + (1.0,)


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def lum(rgb):
    return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])


def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def hexs(rgb):
    return '#' + ''.join(f'{round(max(0, min(1, c)) * 255):02X}' for c in rgb[:3])


def oklab(rgb):
    r, g, b = lin(rgb[0]), lin(rgb[1]), lin(rgb[2])
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def from_oklab(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    out = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    return tuple(12.92 * c if c <= 0.0031308 else 1.055 * max(c, 0) ** (1 / 2.4) - 0.055 for c in out)


CVD = {
    'Protanopie': ((0.152286, 1.052583, -0.204868), (0.114503, 0.786281, 0.099216), (-0.003882, -0.048116, 1.051998)),
    'Deuteranopie': ((0.367322, 0.860646, -0.227968), (0.280085, 0.672501, 0.047413), (-0.011820, 0.042940, 0.968881)),
    'Tritanopie': ((1.255528, -0.076749, -0.178779), (-0.078411, 0.930809, 0.147602), (0.004733, 0.691367, 0.303900)),
}


def simulate(rgb, kind):
    l = [lin(c) for c in rgb[:3]]
    m = CVD[kind]
    out = [max(0.0, min(1.0, sum(m[i][j] * l[j] for j in range(3)))) for i in range(3)]
    return tuple(12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055 for c in out)


# (Vordergrund, Fläche, Mindestwert, Verwendung). Flächen mit Deckkraft werden über --ds-color-bg gerechnet.
T, G = 4.5, 3.0
PAIRS = {
    'default': [
        ('ink', 'bg', T, 'Fließtext, Überschriften'), ('ink-muted', 'bg', T, 'Nebentext'), ('ink-subtle', 'bg', T, 'Hinweise, Beschriftungen'),
        ('ink', 'surface-muted', T, 'Text auf Papierviolett'), ('ink-muted', 'surface-muted', T, 'Nebentext auf Papierviolett'), ('ink-subtle', 'surface-muted', T, 'Hinweise auf Papierviolett'),
        ('ink', 'surface-strong', T, 'Tabellenkopf'), ('ink-subtle', 'surface-strong', T, 'gesperrter Button (freiwillig, WCAG nimmt gesperrte Elemente aus)'),
        ('link', 'bg', T, 'Link im Text'), ('link', 'surface-muted', T, 'Link auf Papierviolett'), ('brand', 'brand-soft', T, 'Text und Icon auf Markenfläche'),
        ('ink', 'brand-soft', T, 'Text in gewählter Kachel'), ('ink-muted', 'brand-soft', T, 'Nebentext in gewählter Kachel'),
        ('on-brand', 'brand', T, 'Vollbutton'), ('on-brand', 'brand-hover', T, 'Vollbutton, Zeigen'), ('on-brand', 'brand-active', T, 'Vollbutton, gedrückt'),
        ('on-action', 'action', T, 'Hauptbutton'), ('on-action', 'action-hover', T, 'Hauptbutton, Zeigen'), ('on-action', 'action-active', T, 'Hauptbutton, gedrückt'),
        ('on-accent', 'accent', T, 'Text auf Akzent'), ('accent', 'bg', G, 'Grafiklinien, Icons'), ('accent', 'surface-muted', G, 'Grafiklinien auf Papierviolett'),
        ('focus', 'bg', G, 'Fokusring auf Weiß'), ('focus', 'surface-muted', G, 'Fokusring auf Papierviolett'), ('focus', 'brand-soft', G, 'Fokusring an gewählter Kachel'), ('focus', 'action', G, 'Fokusring neben Signalgelb'),
        ('line-strong', 'bg', G, 'Rand von Eingabefeld und Kachel'), ('line-strong', 'surface-muted', G, 'Rand auf Papierviolett'),
        ('ink', 'bg', G, 'Rand des Rahmenbuttons'), ('brand', 'bg', G, 'Rand gewählter Kachel, Icons'),
        ('success', 'bg', T, 'Erfolgstext'), ('success', 'success-soft', T, 'Erfolg auf heller Fläche'),
        ('warning', 'bg', T, 'Hinweistext'), ('warning', 'warning-soft', T, 'Hinweis auf heller Fläche'),
        ('danger', 'bg', T, 'Fehlertext'), ('danger', 'danger-soft', T, 'Fehler auf heller Fläche'), ('danger', 'bg', G, 'Rand des Fehlerfelds'),
        ('info', 'info-soft', T, 'Info auf heller Fläche'), ('ink-muted', 'warning-soft', T, 'Text im Hinweiskasten'), ('ink-muted', 'info-soft', T, 'Text im Infokasten'),
        ('on-contrast', 'contrast', T, 'Bildkennzeichnung (Art im Plankopf)'), ('on-contrast-muted', 'contrast', T, 'Beschriftung im Plankopf'),
    ],
    'muted': [
        ('ink', 'bg', T, 'Text im Block muted'), ('ink-muted', 'bg', T, 'Nebentext'), ('ink-subtle', 'bg', T, 'Hinweise'), ('link', 'bg', T, 'Link'),
        ('ink', 'surface-strong', T, 'Tabellenkopf im Block muted'), ('ink-subtle', 'surface-strong', G, 'gesperrter Button (freiwillig)'),
        ('line-strong', 'bg', G, 'Rand von Eingabefeld'), ('focus', 'bg', G, 'Fokusring'), ('on-action', 'action', T, 'Hauptbutton'),
    ],
    'contrast': [
        ('ink', 'bg', T, 'Text auf Nachtviolett'), ('ink-muted', 'bg', T, 'Nebentext'), ('ink-subtle', 'bg', T, 'Hinweise'),
        ('ink', 'surface', T, 'Text auf dunkler Karte'), ('ink-muted', 'surface', T, 'Nebentext auf dunkler Karte'), ('ink-subtle', 'surface', T, 'Hinweise auf dunkler Karte'),
        ('ink', 'surface-strong', T, 'Tabellenkopf dunkel'), ('link', 'bg', T, 'Link'),
        ('on-brand', 'brand', T, 'Vollbutton auf Dunkel'), ('on-brand', 'brand-hover', T, 'Vollbutton, Zeigen'), ('on-brand', 'brand-active', T, 'Vollbutton, gedrückt'),
        ('brand', 'bg', T, 'Icons und Auszeichnung'), ('accent', 'bg', G, 'Grafiklinien'), ('on-accent', 'accent', T, 'Text auf Akzent'),
        ('on-action', 'action', T, 'Hauptbutton'), ('action', 'bg', G, 'Hauptbutton gegen die Fläche'),
        ('focus', 'bg', G, 'Fokusring'), ('line-strong', 'bg', G, 'Rand von Eingabefeld'), ('line-strong', 'surface', G, 'Rand auf dunkler Karte'), ('ink', 'bg', G, 'Rand des Rahmenbuttons'),
        ('success', 'bg', T, 'Erfolgstext'), ('warning', 'bg', T, 'Hinweistext'), ('danger', 'bg', T, 'Fehlertext'),
        ('success', 'success-soft', T, 'Erfolg auf getönter Fläche'), ('warning', 'warning-soft', T, 'Hinweis auf getönter Fläche'), ('danger', 'danger-soft', T, 'Fehler auf getönter Fläche'),
    ],
}

TONE_NAME = {'default': 'Standard (hell)', 'muted': 'Block muted (Papierviolett)', 'contrast': 'Block contrast (Nachtviolett)'}
lines = ['# Kontrastbericht', '',
         'Erzeugt von `scripts/check_contrast.py` aus `tokens.css`. Nicht von Hand ändern.',
         'Maßstab: WCAG 2.2 Stufe AA. Text 4,5:1 (SC 1.4.3), Ränder, Icons und Fokusring 3:1 (SC 1.4.11). Werte werden nicht gerundet bewertet.', '']
failed = 0
count = 0
for tone, pairs in PAIRS.items():
    t = tokens(tone)
    bg_page = to_rgba(resolve(t['--ds-color-bg'], t))
    lines += [f'## {TONE_NAME[tone]}', '', '| Vordergrund | Fläche | Kontrast | Soll | Ergebnis | Verwendung |', '|---|---|---|---|---|---|']
    for fg, bg, need, use in pairs:
        b = to_rgba(resolve(t['--ds-color-' + bg], t))
        if b[3] < 1:
            b = over(b, bg_page)
        f = to_rgba(resolve(t['--ds-color-' + fg], t))
        if f[3] < 1:
            f = over(f, b)
        c = contrast(f, b)
        ok = c >= need
        failed += 0 if ok else 1
        count += 1
        lines.append(f"| {fg} {hexs(f)} | {bg} {hexs(b)} | {f'{c:.2f}'.replace('.', ',')}:1 | {str(need).replace('.', ',')}:1 | {'besteht' if ok else 'VERSTOSS'} | {use} |")
    lines.append('')

# ---- Wärmebild Skala
base = tokens('default')
ramp = [to_rgba(base[f'--ds-color-thermal-{i}']) for i in range(1, 6)]
samples = []
for i in range(4):
    a, b = oklab(ramp[i]), oklab(ramp[i + 1])
    for k in range(20):
        samples.append(from_oklab(*(a[j] + (b[j] - a[j]) * k / 20 for j in range(3))))
samples.append(ramp[-1][:3])
lines += ['## Wärmebild Skala', '', '| Stufe | Farbe | OKLab Helligkeit L | Schritt |', '|---|---|---|---|']
prev = None
for i, c in enumerate(ramp, 1):
    L = oklab(c)[0]
    lines.append(f"| thermal-{i} | {hexs(c)} | {f'{L:.3f}'.replace('.', ',')} | {'' if prev is None else '+' + f'{L - prev:.3f}'.replace('.', ',')} |")
    prev = L
lines.append('')
mono = all(oklab(samples[i])[0] < oklab(samples[i + 1])[0] for i in range(len(samples) - 1))
lines.append(f"- Helligkeit steigt streng an (81 Stützstellen, in OKLab gemischt): {'ja' if mono else 'NEIN'}")
failed += 0 if mono else 1
for kind in CVD:
    sim = [simulate(s, kind) for s in samples]
    ok = all(oklab(sim[i])[0] < oklab(sim[i + 1])[0] for i in range(len(sim) - 1))
    failed += 0 if ok else 1
    lines.append(f"- Reihenfolge bleibt lesbar bei {kind} (Simulation nach Machado 2009): {'ja' if ok else 'NEIN'} ({', '.join(hexs(simulate(c, kind)) for c in ramp)})")
lines.append('')

# ---- Signalgelb bleibt einzig
action = to_rgba(base['--ds-color-action'])
others = []
for tone in TONES:
    t = tokens(tone)
    bgp = to_rgba(resolve(t['--ds-color-bg'], t))
    for name, value in t.items():
        if not name.startswith('--ds-color-') or 'action' in name:
            continue
        try:
            c = to_rgba(resolve(value, t))
        except ValueError:
            continue
        if c[3] < 1:
            c = over(c, bgp)
        others.append((math.dist(oklab(action), oklab(c)), name.replace('--ds-color-', ''), tone, hexs(c)))
others.sort()
ramp_d = min((math.dist(oklab(action), oklab(s)), hexs(s)) for s in samples)
LIMIT = 0.10
lines += ['## Signalgelb bleibt einzig', '',
          f'Abstand im OKLab Farbraum zwischen Signalgelb {hexs(action)} und jeder anderen Farbe. Ab etwa 0,02 ist ein Unterschied gerade sichtbar. Verlangt wird mindestens {str(LIMIT).replace(".", ",")}.', '',
          '| Nächste Farbe | Ton | Wert | Abstand |', '|---|---|---|---|']
for d, name, tone, hx in others[:6]:
    lines.append(f"| {name} | {tone} | {hx} | {f'{d:.3f}'.replace('.', ',')} |")
lines.append(f"| Wärmebild Skala, nächste Stelle | Daten | {ramp_d[1]} | {f'{ramp_d[0]:.3f}'.replace('.', ',')} |")
lines.append('')
ok = others[0][0] >= LIMIT and ramp_d[0] >= LIMIT
failed += 0 if ok else 1
lines.append(f"- Mindestabstand eingehalten: {'ja' if ok else 'NEIN'}")
for kind in ('Protanopie', 'Deuteranopie'):
    a = simulate(action, kind)
    d = min(math.dist(oklab(a), oklab(simulate(s, kind))) for s in samples)
    lines.append(f"- Abstand zur Skala bei {kind}: {f'{d:.3f}'.replace('.', ',')} (Signalgelb erscheint als {hexs(a)})")
a = simulate(action, 'Tritanopie')
d = min(math.dist(oklab(a), oklab(simulate(s, 'Tritanopie'))) for s in samples)
lines.append(f"- Abstand zur Skala bei Tritanopie: {f'{d:.3f}'.replace('.', ',')}. Diese seltene Form lässt Gelb und Glutweiß verschmelzen. Deshalb trägt der Hauptbutton immer seine Beschriftung und nie nur Farbe.")
lines += ['', f'Geprüfte Paare: {count}. Verstöße: {failed}.', '']
(ROOT / 'contrast-report.md').write_text('\n'.join(lines), encoding='utf-8')
print(f'{count} Paare geprüft, Verstöße: {failed}. Bericht: contrast-report.md')
sys.exit(1 if failed else 0)
