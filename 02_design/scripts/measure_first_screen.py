#!/usr/bin/env python3
"""Misst, ob der Hauptbutton im ersten Bildschirm liegt.

Lädt preview.html als echte Seite (?view=page) mit drei Inhalten aus site/content/pages:
  pv     /leistungen/pv-thermografie   (typischer Fall, mit Preis)
  lang   /branchen/versicherungen      (längste H1 der Website, 68 Zeichen, lange Unterzeile)
  start  Startseite                    (ohne Preis)
und prüft für gängige sichtbare Flächen (Bildschirm abzüglich der Leisten des Browsers),
wo die Unterkante von Hauptbutton und zweiter Aktion liegt. Dazu: seitliches Scrollen.

Aufruf:  python3 -I scripts/measure_first_screen.py            Tabelle auf der Konsole
         python3 -I scripts/measure_first_screen.py --md       Tabelle als Markdown
Rückgabewert 1, wenn der Hauptbutton irgendwo außerhalb liegt oder eine Seite seitlich scrollt.
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / 'preview.html').as_uri()
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']

# Name, Breite, sichtbare Höhe. Sichtbar heißt: mit Adressleiste und Bedienleiste des Browsers.
VIEWPORTS = [
    ('Handy 320 x 568 (sehr klein)', 320, 568),
    ('Handy 360 x 600 (Android, Chrome mit Leisten)', 360, 600),
    ('Handy 375 x 553 (iPhone SE, Safari mit Leisten)', 375, 553),
    ('Handy 390 x 664 (iPhone 14, Safari mit Leisten)', 390, 664),
    ('Handy 412 x 740 (großes Android)', 412, 740),
    ('Tablet 768 x 950 (hoch)', 768, 950),
    ('Tablet 1024 x 674 (quer, Safari)', 1024, 674),
    ('Laptop 1280 x 559 (1280 x 720, Windows mit Lesezeichenleiste)', 1280, 559),
    ('Laptop 1280 x 632 (1280 x 720 mit Leisten)', 1280, 632),
    ('Laptop 1366 x 607 (1366 x 768, Windows mit Lesezeichenleiste)', 1366, 607),
    ('Laptop 1366 x 657 (1366 x 768 mit Leisten)', 1366, 657),
    ('Desktop 1280 x 800', 1280, 800),
    ('Desktop 1440 x 900', 1440, 900),
    ('Desktop 1920 x 969', 1920, 969),
]
INHALTE = ['pv', 'lang', 'start']

JS = """() => {
  const b = document.querySelector('.tf-hero .tf-btn--action').getBoundingClientRect();
  const s = document.querySelector('.tf-hero .tf-btn--secondary').getBoundingClientRect();
  const h1 = document.querySelector('.tf-hero h1');
  const lh = parseFloat(getComputedStyle(h1).lineHeight);
  const de = document.documentElement;
  return { main: Math.round(b.bottom), second: Math.round(s.bottom), h1px: Math.round(parseFloat(getComputedStyle(h1).fontSize)),
           h1lines: Math.round(h1.getBoundingClientRect().height / lh), overflow: de.scrollWidth > de.clientWidth };
}"""

rows, bad = [], 0
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
    for name, w, h in VIEWPORTS:
        for inhalt in INHALTE:
            ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='de-DE', reduced_motion='reduce')
            pg = ctx.new_page()
            pg.goto(f'{URL}?view=page&inhalt={inhalt}')
            pg.wait_for_timeout(350)
            r = pg.evaluate(JS)
            ok_main = r['main'] <= h
            ok_second = r['second'] <= h
            # Unter 360 px Breite gilt die Regel der festen Leiste: sie ist von Anfang an da.
            pflicht = w >= 360
            if (pflicht and not ok_main) or r['overflow']:
                bad += 1
            rows.append((name, inhalt, r['h1px'], r['h1lines'], r['main'], h, 'ja' if ok_main else ('nein' if pflicht else 'nein, feste Leiste'), 'ja' if ok_second else 'nein', 'ja' if r['overflow'] else 'nein'))
            ctx.close()
    browser.close()

head = ('Sichtbare Fläche', 'Inhalt', 'H1 px', 'H1 Zeilen', 'Unterkante Hauptbutton', 'Höhe', 'Hauptbutton sichtbar', 'Zweite Aktion sichtbar', 'Seitliches Scrollen')
if '--md' in sys.argv:
    print('| ' + ' | '.join(head) + ' |')
    print('|' + '---|' * len(head))
    for r in rows:
        print('| ' + ' | '.join(str(x) for x in r) + ' |')
else:
    for r in rows:
        print(f'{r[0]:62s} {r[1]:6s} H1 {r[2]:2d} px, {r[3]} Zeilen   Hauptbutton {r[4]:4d} von {r[5]:4d}  {r[6]:20s} zweite Aktion {r[7]:5s} seitlich {r[8]}')
print(f'\nVerstöße: {bad}')
sys.exit(1 if bad else 0)
