#!/usr/bin/env python3
"""Rendert preview.html mit Chrome (Playwright) als PNG nach 02_design/preview/.

Aufruf:  python3 scripts/render_preview.py [--tag r1]
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'preview'
OUT.mkdir(exist_ok=True)
tag = ''
if '--tag' in sys.argv:
    tag = '-' + sys.argv[sys.argv.index('--tag') + 1]
url = (ROOT / 'preview.html').as_uri()
ARGS = ['--no-sandbox', '--allow-file-access-from-files', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
    msgs = []
    # 1. Übersicht in Abschnitten
    ctx = b.new_context(viewport={'width': 1360, 'height': 900}, device_scale_factor=1, locale='de-DE')
    pg = ctx.new_page()
    pg.on('console', lambda m: msgs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: msgs.append('pageerror: ' + str(e)))
    pg.goto(url)
    pg.wait_for_timeout(1900)
    for sec in ['leitidee', 'farben', 'typografie', 'buttons', 'formular', 'bausteine', 'erster-bildschirm', 'visuals']:
        el = pg.locator('#' + sec)
        el.screenshot(path=str(OUT / f'system-{sec}{tag}.png'))
    pg.locator('.doc-top').screenshot(path=str(OUT / f'system-kopf{tag}.png'))
    ctx.close()
    # 2. Beispielseite als echte Seite mit den Inhalten der Seite PV Thermografie: Handy und Desktop
    fehler = 0
    for name, w, h, scale in [('handy-390', 390, 844, 2), ('handy-360', 360, 740, 2), ('handy-375x553-kurz', 375, 553, 2), ('handy-320', 320, 640, 2), ('tablet-768', 768, 1024, 1), ('desktop-1024', 1024, 768, 1), ('desktop-1280', 1280, 800, 1), ('desktop-1536', 1536, 864, 1)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale, locale='de-DE')
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: msgs.append('pageerror: ' + str(e)))
        pg.goto(url + '?view=page')
        pg.wait_for_timeout(1900)
        pg.screenshot(path=str(OUT / f'erster-bildschirm-{name}{tag}.png'))
        if name in ('handy-390', 'desktop-1280'):
            pg.screenshot(path=str(OUT / f'seite-{name}{tag}.png'), full_page=True)
        overflow = pg.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth')
        fehler += 1 if overflow else 0
        print(name, 'seitliches Scrollen:', 'FEHLER' if overflow else 'nein')
        ctx.close()
    # 3. Andere Inhalte: Startseite (ohne Preis, drei Sichten) und die längste H1 der Website
    for name, inhalt, w, h, scale, reduced in [
        ('handy-390-startseite', 'start', 390, 844, 2, None), ('desktop-1280-startseite', 'start', 1280, 800, 1, None),
        ('handy-375x553-laengste-h1', 'lang', 375, 553, 2, None), ('laptop-1366x657-laengste-h1', 'lang', 1366, 657, 1, None),
        ('laptop-1366x657', 'pv', 1366, 657, 1, None), ('desktop-1280-reduzierte-bewegung', 'pv', 1280, 800, 1, 'reduce'),
    ]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale, locale='de-DE', reduced_motion=reduced)
        pg = ctx.new_page()
        pg.goto(url + '?view=page&inhalt=' + inhalt)
        pg.wait_for_timeout(400 if reduced else 1900)
        pg.screenshot(path=str(OUT / f'erster-bildschirm-{name}{tag}.png'))
        ctx.close()
    # 4. Die Übersicht auf dem Handy: darf nicht seitlich scrollen
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='de-DE')
    pg = ctx.new_page()
    pg.goto(url)
    pg.wait_for_timeout(900)
    overflow = pg.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth')
    fehler += 1 if overflow else 0
    print('Übersicht am Handy, seitliches Scrollen:', 'FEHLER' if overflow else 'nein')
    pg.screenshot(path=str(OUT / f'system-uebersicht-handy-390{tag}.png'), full_page=True)
    ctx.close()
    print('Meldungen:', msgs[:10])
    b.close()

# 5. Prüfbilder: Graustufen und simulierte Rot Grün Schwäche (Deuteranopie, Machado 2009)
try:
    import numpy as np
    from PIL import Image
    src = OUT / f'erster-bildschirm-handy-390{tag}.png'
    img = np.asarray(Image.open(src).convert('RGB')).astype(np.float64) / 255
    lin = np.where(img <= 0.04045, img / 12.92, ((img + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    g = np.where(y <= 0.0031308, 12.92 * y, 1.055 * y ** (1 / 2.4) - 0.055)
    Image.fromarray((np.clip(np.stack([g, g, g], axis=-1), 0, 1) * 255).round().astype('uint8')).save(OUT / f'pruefung-graustufen-handy-390{tag}.png')
    m = np.array([[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]])
    d = np.clip(lin @ m.T, 0, 1)
    d = np.where(d <= 0.0031308, 12.92 * d, 1.055 * d ** (1 / 2.4) - 0.055)
    Image.fromarray((np.clip(d, 0, 1) * 255).round().astype('uint8')).save(OUT / f'pruefung-deuteranopie-handy-390{tag}.png')
    print('Prüfbilder geschrieben')
except Exception as e:  # numpy oder PIL fehlen
    print('Prüfbilder übersprungen:', e)
sys.exit(1 if fehler else 0)
