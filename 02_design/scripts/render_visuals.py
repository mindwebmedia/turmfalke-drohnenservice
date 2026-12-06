#!/usr/bin/env python3
"""Rendert jede Variante der Marken Visuals einzeln als PNG (1200 x 800) nach preview/visuals/.
Die Paare für den Schieber entstehen im Verhältnis 16:10 (1280 x 800), mit den Markierungen des Viewers zur Kontrolle.

Aufruf:  python3 scripts/render_visuals.py
"""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'preview' / 'visuals'
OUT.mkdir(parents=True, exist_ok=True)
js = (ROOT / 'visuals' / 'brand-visuals.js').read_text(encoding='utf-8')
font = base64.b64encode((ROOT / 'fonts' / 'sofia-sans-condensed-latin-wght-normal.woff2').read_bytes()).decode('ascii')
DEMO_PV = {'seed': 'demo-pv', 'ratio': 1.6, 'befunde': [{'x': 32, 'y': 41, 'art': 'zelle'}, {'x': 68, 'y': 63, 'art': 'strang'}], 'marken': False, 'labels': False}
DEMO_HAUS = {'seed': 'demo-gebaeude', 'marken': False, 'labels': False}
PUNKTE_PV = [[32, 41], [68, 63]]  # Markierungen des Viewers aus den Inhalten (Prozent)
# Name, Funktion, Optionen, Größe (Standard 1200 x 800), Markierungen des Viewers zur Kontrolle
VARIANTS = [
    ('01-hoehenlinien-hell', 'hoehenlinien', {'seed': 'hero-drohnenvermessung'}),
    ('01-hoehenlinien-nacht', 'hoehenlinien', {'seed': 'abschluss', 'tone': 'nacht'}),
    ('02-modulraster-nacht', 'modulraster', {'seed': 'hero-pv-thermografie', 'tone': 'nacht', 'rings': True, 'legende': True}),
    ('02-modulraster-hell', 'modulraster', {'seed': 'hero-pv-thermografie'}),
    ('02-modulraster-luftbild', 'modulraster', {'seed': 'hero-pv-thermografie', 'mode': 'luftbild'}),
    ('03-punktwolke-nacht', 'punktwolke', {'seed': 'demo-punktwolke-halle', 'tone': 'nacht'}),
    ('03-punktwolke-hell', 'punktwolke', {'seed': 'demo-punktwolke-halle'}),
    ('04-dachaufsicht-hell', 'dachaufsicht', {'seed': 'hero-dachinspektion'}),
    ('04-dachaufsicht-nacht', 'dachaufsicht', {'seed': 'hero-dachinspektion', 'tone': 'nacht', 'legende': True}),
    ('04-dachaufsicht-luftbild', 'dachaufsicht', {'seed': 'hero-dachinspektion', 'mode': 'luftbild'}),
    ('05-flugraster-hell', 'flugraster', {'seed': 'hero-baudokumentation'}),
    ('05-flugraster-nacht', 'flugraster', {'seed': 'hero-baudokumentation', 'tone': 'nacht'}),
    ('06-gelaendeschnitt-hell', 'gelaendeschnitt', {'seed': 'beispiel-aufmass'}),
    ('07-einsatzgebiet-hell', 'einsatzgebiet', {'seed': 'einsatzgebiet-karte'}),
    ('08-drei-sichten', 'dreiSichten', {'seed': 'drei-sichten'}),
    ('08-drei-sichten-ringe', 'dreiSichten', {'seed': 'hero-startseite', 'rings': True}),
    ('09-drohne-hell', 'drohne', {'seed': 'hero-technik'}),
    ('09-drohne-nacht', 'drohne', {'seed': 'hero-technik', 'tone': 'nacht'}),
    ('10-bericht', 'bericht', {'seed': 'bericht-beispiel'}),
    ('05-flugraster-feld', 'flugraster', {'seed': 'beispiel-wildschaden', 'feld': True}),
    ('07-einsatzgebiet-fokus', 'einsatzgebiet', {'seed': 'hero-region-saarbruecken', 'fokus': ['Saarbrücken']}),
    ('07-einsatzgebiet-fokus-land', 'einsatzgebiet', {'seed': 'hero-region-rheinland-pfalz', 'fokus': ['Kaiserslautern', 'Trier', 'Mainz']}),
    ('02-modulraster-ausschnitt-4x3', 'modulraster', {'seed': 'hero-pv-thermografie', 'mode': 'thermal', 'marken': False, 'labels': False, 'ausschnitt': [352, 44, 138, 104]}, (1200, 900)),
    # Paare für den Schieber im Verhältnis 16:10, mit den Markierungen aus den Inhalten zur Kontrolle
    ('paar-pv-foto-16x10', 'modulraster', dict(DEMO_PV, mode='luftbild'), (1280, 800), PUNKTE_PV),
    ('paar-pv-waermebild-16x10', 'modulraster', dict(DEMO_PV, mode='thermal'), (1280, 800), PUNKTE_PV),
    ('paar-gebaeude-foto-16x10', 'dachaufsicht', dict(DEMO_HAUS, tone='hell', mode='luftbild'), (1280, 800)),
    ('paar-gebaeude-waermebild-16x10', 'dachaufsicht', dict(DEMO_HAUS, tone='nacht'), (1280, 800)),
]
html = ("<!doctype html><html lang='de'><head><meta charset='utf-8'><style>"
        "@font-face{font-family:'Sofia Sans Condensed Variable';font-weight:1 1000;src:url(data:font/woff2;base64,%s) format('woff2-variations')}"
        "body{margin:0}#v{position:relative;width:1200px;height:800px}#v svg{display:block;width:100%%;height:100%%}.m{position:absolute;width:22px;height:22px;margin:-13px 0 0 -13px;border-radius:50%%;background:#AA1E25;border:2px solid #fff;color:#fff;font:700 13px/22px 'Sofia Sans Condensed Variable';text-align:center}</style></head><body><div id='v'></div><script>%s</script></body></html>" % (font, js))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking'])
    pg = b.new_page(viewport={'width': 1300, 'height': 820})
    pg.set_content(html)
    pg.wait_for_timeout(500)
    for v in VARIANTS:
        name, fn, opts = v[0], v[1], v[2]
        w, h = v[3] if len(v) > 3 else (1200, 800)
        marks = v[4] if len(v) > 4 else []
        size = pg.evaluate("""([fn, o, w, h, marks]) => {
            const el = document.getElementById('v'); el.style.width = w + 'px'; el.style.height = h + 'px';
            const s = TurmfalkeVisuals[fn](o); el.innerHTML = s;
            marks.forEach((m, i) => { const d = document.createElement('span'); d.className = 'm'; d.textContent = i + 1; d.style.left = m[0] + '%'; d.style.top = m[1] + '%'; el.appendChild(d); });
            return s.length; }""", [fn, opts, w, h, marks])
        pg.wait_for_timeout(120)
        pg.locator('#v').screenshot(path=str(OUT / (name + '.png')))
        print(f'{name}: SVG {size / 1024:.1f} KB')
    # Kontaktbogen: alle Bildplätze der Website mit ihrem Marken Visual (visuals/slot-map.json)
    import json
    slots = json.loads((ROOT / 'visuals' / 'slot-map.json').read_text(encoding='utf-8'))['slots']
    pg.set_viewport_size({'width': 1840, 'height': 1000})
    pg.evaluate("""(slots) => {
        const el = document.getElementById('v'); el.style.cssText = 'position:static;width:1800px;height:auto;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;padding:20px;background:#fff;font:600 12px/1.3 \\'Sofia Sans Condensed Variable\\',sans-serif;color:#171234';
        const Q = { code: 'Code', ki: 'KI Foto, bis dahin', foto: 'Foto Joel, bis dahin', initialen: 'Porträt' };
        el.innerHTML = Object.entries(slots).map(([name, e]) => {
            const r = (e.ratio || '3:2').includes('x') ? '1200/630' : (e.ratio || '3:2').replace(':', '/');
            const inner = e.fn ? TurmfalkeVisuals[e.fn](Object.assign({ seed: name }, e.opts, { labels: false }))
                : '<div style="display:grid;place-items:center;height:100%;background:#F0EEFE;color:#502FB0;font-size:64px;font-weight:700">' + e.opts.initialen + '</div>';
            return '<figure style="margin:0"><div style="aspect-ratio:' + r + ';overflow:hidden;border:1px solid #D9D6E9">' + inner + '</div><figcaption style="padding:4px 0 6px">' + name + '<br><span style="font-weight:400;color:#625F7E">' + Q[e.quelle] + (e.fn ? ' ' + e.fn : '') + '</span></figcaption></figure>';
        }).join('');
    }""", slots)
    pg.wait_for_timeout(300)
    pg.locator('#v').screenshot(path=str(OUT / 'alle-bildplaetze.png'))
    print('alle-bildplaetze.png:', len(slots), 'Bildplätze')
    b.close()
