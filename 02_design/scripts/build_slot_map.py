#!/usr/bin/env python3
"""Zuordnung aller Bildplätze (site/content/visuals.json) zu Quelle und Marken Visual.

Schreibt visuals/slot-map.json (für den UI Agenten) und setzt die Tabelle in art-direction.md
zwischen die Marken <!-- SLOTS:START --> und <!-- SLOTS:END -->.

Aufruf:  python3 scripts/build_slot_map.py
Prüft, dass jeder Bildplatz aus visuals.json genau einmal vorkommt.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT.parent / 'site'

SAAR = ['Saarbrücken', 'Neunkirchen', 'Homburg', 'Saarlouis', 'St. Wendel']
RLP = ['Kaiserslautern', 'Trier', 'Mainz']
DEMO_PV = {'seed': 'demo-pv', 'ratio': 1.6, 'befunde': [{'x': 32, 'y': 41, 'art': 'zelle'}, {'x': 68, 'y': 63, 'art': 'strang'}], 'marken': False, 'labels': False}
DEMO_HAUS = {'seed': 'demo-gebaeude', 'marken': False, 'labels': False}

# quelle: code = bleibt ein Marken Visual. ki = Bild Agent erzeugt ein Foto, bis dahin Marken Visual.
#         foto = echtes Foto von Joel, bis dahin Marken Visual. initialen = kein Visual, Kachel mit Initialen.
# Felder: quelle, fn, opts, art, motiv, sicht, alt (nur wenn das Marken Visual bleibt und vom bisherigen alt abweicht)
M = {}
def add(slot, quelle, fn, opts, art, motiv, sicht, alt=None):
    assert slot not in M, slot
    M[slot] = {'quelle': quelle, 'fn': fn, 'opts': opts, 'art': art, 'motiv': motiv, 'sicht': sicht}
    if alt:
        M[slot]['alt'] = alt

# ---- Allgemein
add('hero-startseite', 'code', 'dreiSichten', {'rings': True}, 'Beispiel', 'Ein Hallendach in drei Sichten, Beispielwerte', 'Zoom, Wärmebild, 3D',
    'Ein Hallendach mit Solaranlage in drei Darstellungen: Zoomaufnahme, Wärmebild und 3D Aufmaß')
add('og-standard', 'code', 'hoehenlinien', {'tone': 'nacht', 'labels': False}, 'Grafik', 'Höhenlinien um einen Punkt', 'Grafik',
    'Höhenlinien um einen Punkt auf dunklem Grund')
add('bericht-beispiel', 'code', 'bericht', {}, 'Beispiel', 'Seiten eines Flugbefunds, Beispielwerte', 'Bericht',
    'Drei Seiten eines Beispielberichts: Deckblatt, Prioritätenliste und Befund mit Wärmebild und Lageplan')
add('viewer-beispiel', 'code', 'punktwolke', {'tone': 'nacht'}, 'Beispiel', 'Gewerbehalle im Online Viewer', 'Punktwolke',
    'Punktwolke einer Gewerbehalle, schräg von oben')
add('einsatzgebiet-karte', 'code', 'einsatzgebiet', {}, 'Grafik', 'Einsatzgebiet ab Ottweiler', 'Karte, Luftlinie')
add('ablauf-flug', 'foto', 'flugraster', {}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('auswertung-arbeitsplatz', 'code', 'dreiSichten', {'seed': 'auswertung'}, 'Beispiel', 'Ein Hallendach in drei Sichten, Beispielwerte', 'Zoom, Wärmebild, 3D',
    'Ein Hallendach in drei Darstellungen der Auswertung: Zoomaufnahme, Wärmebild und 3D Aufmaß')
add('drei-sichten', 'code', 'dreiSichten', {}, 'Beispiel', 'Ein Hallendach in drei Sichten, Beispielwerte', 'Zoom, Wärmebild, 3D',
    'Ein Hallendach in drei Darstellungen: Zoomaufnahme, Wärmebild und 3D Aufmaß')

# ---- Demo: Paare für den Schieber, deckungsgleich
add('demo-pv-foto', 'code', 'modulraster', dict(DEMO_PV, mode='luftbild'), 'Beispiel', 'PV Anlage auf einem Hallendach', 'Sichtbares Licht',
    'Modulfeld einer PV Anlage von oben im sichtbaren Licht, gezeichnet')
add('demo-pv-waermebild', 'code', 'modulraster', dict(DEMO_PV, mode='thermal'), 'Beispiel', 'PV Anlage auf einem Hallendach, Beispielwerte', 'Wärmebild',
    'Dasselbe Modulfeld als Wärmebild: eine Zelle und eine Modulreihe sind wärmer')
add('demo-gebaeude-foto', 'code', 'dachaufsicht', dict(DEMO_HAUS, tone='hell', mode='luftbild'), 'Beispiel', 'Wohnhaus mit Schieferdach', 'Sichtbares Licht',
    'Schieferdach eines Wohnhauses von oben im sichtbaren Licht, gezeichnet')
add('demo-gebaeude-waermebild', 'code', 'dachaufsicht', dict(DEMO_HAUS, tone='nacht'), 'Beispiel', 'Wohnhaus mit Schieferdach, Beispielwerte', 'Wärmebild',
    'Dasselbe Dach als Wärmebild mit warmen Stellen an First, Dachfenstern und Traufe')
add('demo-punktwolke-halle', 'code', 'punktwolke', {'tone': 'nacht', 'labels': False}, 'Beispiel', 'Gewerbehalle', 'Punktwolke')

# ---- Leistung
add('hero-pv-thermografie', 'code', 'modulraster', {'mode': 'thermal', 'rings': True, 'legende': True}, 'Beispiel', 'Hallendach mit PV Anlage, Beispielwerte', 'Wärmebild',
    'Wärmebild einer PV Anlage auf einem Hallendach von oben, drei Auffälligkeiten sind markiert')
add('hero-dachinspektion', 'ki', 'dachaufsicht', {}, 'Grafik', 'Wohnhaus, Dach von oben mit Prüfpunkten', 'Plan')
add('hero-gebaeudethermografie', 'code', 'dachaufsicht', {'tone': 'nacht', 'legende': True}, 'Beispiel', 'Wohnhaus, Dach von oben, Beispielwerte', 'Wärmebild',
    'Wärmebild eines Wohnhausdachs von oben mit warmen Stellen an First, Dachfenstern und Traufe')
add('hero-drohnenvermessung', 'code', 'gelaendeschnitt', {}, 'Beispiel', 'Halde mit Schnitt und Volumen, Beispielwerte', 'Höhenlinien, Schnitt',
    'Höhenlinien einer Halde mit Schnitt von A nach B und berechnetem Volumen')
add('hero-3d-modell', 'code', 'punktwolke', {}, 'Beispiel', 'Gewerbehalle, Beispielwerte', 'Punktwolke',
    'Punktwolke einer Gewerbehalle, schräg von oben, mit Maß der Längsseite')
add('hero-baudokumentation', 'ki', 'flugraster', {}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('hero-3d-visualisierung', 'ki', 'punktwolke', {'tone': 'nacht', 'labels': False}, 'Grafik', 'Gewerbehalle', 'Punktwolke')
add('hero-luftaufnahmen', 'ki', 'hoehenlinien', {'labels': False}, 'Grafik', 'Höhenlinien, kein Kartenausschnitt', 'Grafik')
add('hero-industrieinspektion', 'ki', 'modulraster', {'mode': 'plan'}, 'Grafik', 'Hallendach mit Prüfpunkten', 'Plan')
add('hero-wild-und-landwirtschaft', 'ki', 'hoehenlinien', {'tone': 'nacht', 'labels': False}, 'Grafik', 'Ein Punkt in der Fläche', 'Grafik')
add('detail-pv-zelle', 'code', 'modulraster', {'seed': 'hero-pv-thermografie', 'mode': 'thermal', 'marken': False, 'labels': False, 'ausschnitt': [352, 44, 138, 104]}, 'Beispiel', 'Module mit einer wärmeren Zelle, Beispielwerte', 'Wärmebild')
add('detail-dach-schaden', 'ki', 'dachaufsicht', {'labels': False, 'ausschnitt': [296, 96, 208, 156]}, 'Grafik', 'Dachfenster und First mit Prüfpunkten', 'Plan')
add('detail-aufmass-plan', 'code', 'dachaufsicht', {}, 'Beispiel', 'Wohnhaus, Dach von oben, Beispielwerte', 'Plan mit Maßen')
add('detail-baustelle-vergleich', 'ki', 'flugraster', {'tone': 'nacht'}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')

# ---- Branche
add('hero-branche-solar', 'ki', 'modulraster', {'mode': 'luftbild', 'marken': False}, 'Grafik', 'PV Anlage auf einem Hallendach', 'Sichtbares Licht')
add('hero-branche-dachdecker', 'ki', 'dachaufsicht', {'mode': 'luftbild', 'marken': False}, 'Grafik', 'Wohnhaus mit Schieferdach', 'Sichtbares Licht')
add('hero-branche-bauunternehmen', 'ki', 'flugraster', {}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('hero-branche-architekten', 'ki', 'punktwolke', {}, 'Beispiel', 'Gewerbehalle, Beispielwerte', 'Punktwolke')
add('hero-branche-hausverwaltung', 'ki', 'dachaufsicht', {}, 'Grafik', 'Wohnhaus, Dach von oben mit Prüfpunkten', 'Plan')
add('hero-branche-industrie', 'ki', 'modulraster', {'mode': 'plan'}, 'Grafik', 'Hallendach mit Prüfpunkten', 'Plan')
add('hero-branche-landwirtschaft-jagd', 'ki', 'flugraster', {'feld': True}, 'Beispiel', 'Feld mit markierter Fläche, Beispielwerte', 'Plan')
add('hero-branche-kommunen', 'ki', 'flugraster', {'tone': 'nacht'}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('hero-branche-versicherungen', 'ki', 'dachaufsicht', {}, 'Grafik', 'Wohnhaus, Dach von oben mit Prüfpunkten', 'Plan')
add('hero-branche-energieberater', 'code', 'dachaufsicht', {'tone': 'nacht', 'legende': True}, 'Beispiel', 'Wohnhaus, Dach von oben, Beispielwerte', 'Wärmebild',
    'Wärmebild eines Wohnhausdachs von oben mit warmen Stellen an First, Dachfenstern und Traufe')

# ---- Region: Karte mit hervorgehobenem Ort, bis ein echtes Foto von Joel vorliegt
add('hero-region-saarland', 'foto', 'einsatzgebiet', {'fokus': SAAR}, 'Grafik', 'Kernorte im Saarland ab Ottweiler', 'Karte, Luftlinie')
add('hero-region-rheinland-pfalz', 'foto', 'einsatzgebiet', {'fokus': RLP}, 'Grafik', 'Kernorte in Rheinland-Pfalz ab Ottweiler', 'Karte, Luftlinie')
for slug, ort in [('saarbruecken', 'Saarbrücken'), ('neunkirchen', 'Neunkirchen'), ('homburg', 'Homburg'), ('saarlouis', 'Saarlouis'), ('st-wendel', 'St. Wendel'),
                  ('kaiserslautern', 'Kaiserslautern'), ('trier', 'Trier'), ('mainz', 'Mainz')]:
    add('hero-region-' + slug, 'foto', 'einsatzgebiet', {'fokus': [ort]}, 'Grafik', ort + ' und Ottweiler', 'Karte, Luftlinie')

# ---- Seite
add('hero-leistungen', 'code', 'dreiSichten', {}, 'Beispiel', 'Ein Hallendach in drei Sichten, Beispielwerte', 'Zoom, Wärmebild, 3D',
    'Ein Hallendach in drei Darstellungen: Zoomaufnahme, Wärmebild und 3D Aufmaß')
add('hero-branchen', 'ki', 'flugraster', {}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('hero-einsatzgebiet', 'ki', 'hoehenlinien', {'labels': False}, 'Grafik', 'Höhenlinien, kein Kartenausschnitt', 'Grafik')
add('hero-preise', 'code', 'bericht', {'seed': 'preise'}, 'Beispiel', 'Seiten eines Flugbefunds, Beispielwerte', 'Bericht',
    'Drei Seiten eines Beispielberichts: Deckblatt, Prioritätenliste und Befund mit Wärmebild und Lageplan')
add('hero-projekte', 'code', 'gelaendeschnitt', {}, 'Beispiel', 'Halde mit Schnitt und Volumen, Beispielwerte', 'Höhenlinien, Schnitt',
    'Höhenlinien einer Halde mit Schnitt von A nach B und berechnetem Volumen')
add('hero-technik', 'code', 'drohne', {}, 'Grafik', 'Drohne, vereinfacht. Zeigt nicht das eingesetzte Modell', 'Draufsicht, Seitenansicht',
    'Vereinfachte Zeichnung einer Drohne mit Ringrahmen in Draufsicht und Seitenansicht')
add('hero-ratgeber', 'code', 'hoehenlinien', {'labels': False}, 'Grafik', 'Höhenlinien, kein Kartenausschnitt', 'Grafik',
    'Höhenlinien um einen Punkt')
add('hero-ueber-uns', 'foto', 'einsatzgebiet', {'seed': 'ueber-uns'}, 'Grafik', 'Basis Ottweiler mit Kernorten', 'Karte, Luftlinie')
add('hero-partner', 'foto', 'flugraster', {'tone': 'nacht'}, 'Grafik', 'Flugbahn über einem Grundstück', 'Flugplan')
add('hero-kontakt', 'foto', 'einsatzgebiet', {'seed': 'kontakt'}, 'Grafik', 'Basis Ottweiler mit Kernorten', 'Karte, Luftlinie')

# ---- Ratgeber
add('hero-ratgeber-pv-thermografie-kosten', 'code', 'modulraster', {'mode': 'luftbild'}, 'Grafik', 'PV Anlage auf einem Hallendach mit Prüfpunkten', 'Sichtbares Licht',
    'PV Anlage auf einem Hallendach von oben, gezeichnet, mit drei Prüfpunkten')
add('hero-ratgeber-dachinspektion-drohne-kosten', 'code', 'dachaufsicht', {}, 'Beispiel', 'Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte', 'Plan mit Maßen',
    'Dachaufsicht eines Wohnhauses mit Maßen und drei Prüfpunkten an First, Dachfenster und Traufe')
add('hero-ratgeber-drohnenvermessung-genauigkeit-kosten', 'ki', 'gelaendeschnitt', {}, 'Beispiel', 'Halde mit Schnitt und Volumen, Beispielwerte', 'Höhenlinien, Schnitt')
add('hero-ratgeber-waermebildkamera-leihen-oder-beauftragen', 'ki', 'dachaufsicht', {'tone': 'nacht'}, 'Beispiel', 'Wohnhaus, Dach von oben, Beispielwerte', 'Wärmebild')
add('hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz', 'code', 'flugraster', {}, 'Grafik', 'Flugbahn innerhalb einer Grundstücksgrenze', 'Flugplan',
    'Flugbahn in Bahnen innerhalb einer Grundstücksgrenze, mit Startpunkt')
add('hero-ratgeber-kitzrettung-drohne-ablauf', 'ki', 'hoehenlinien', {'tone': 'nacht', 'labels': False}, 'Grafik', 'Ein Punkt in der Fläche', 'Grafik')

# ---- Beispiel
add('beispiel-pv-befund', 'code', 'modulraster', {'mode': 'thermal', 'legende': True, 'hotCol': 10}, 'Beispiel', 'Hallendach mit PV Anlage, Beispielwerte', 'Wärmebild',
    'Wärmebild einer PV Dachanlage von oben mit drei nummerierten Auffälligkeiten')
add('beispiel-dach-befund', 'code', 'dachaufsicht', {}, 'Beispiel', 'Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte', 'Plan mit Maßen',
    'Dachaufsicht eines Wohnhauses mit Maßen und drei nummerierten Prüfpunkten')
add('beispiel-aufmass', 'code', 'gelaendeschnitt', {}, 'Beispiel', 'Halde mit Schnitt und Volumen, Beispielwerte', 'Höhenlinien, Schnitt',
    'Höhenlinien einer Halde mit Schnitt von A nach B und berechnetem Volumen')
add('beispiel-baustelle', 'code', 'flugraster', {}, 'Grafik', 'Flugbahn über einer Baustelle mit Aufnahmepunkten', 'Flugplan',
    'Flugbahn in Bahnen über einem Baugrundstück mit Aufnahmepunkten')
add('beispiel-3d-modell', 'code', 'punktwolke', {'tone': 'nacht'}, 'Beispiel', 'Gewerbehalle, Beispielwerte', 'Punktwolke',
    'Punktwolke einer Gewerbehalle, schräg von oben')
add('beispiel-wildschaden', 'code', 'flugraster', {'feld': True}, 'Beispiel', 'Feld mit markierter Schadfläche, Beispielwerte', 'Plan',
    'Feld von oben mit markierter Schadfläche und Flächenangabe')

# ---- Team: nur echte Fotos. Ohne Foto eine Kachel mit Initialen, kein Visual.
add('team-joel-westenburger', 'initialen', None, {'initialen': 'JW'}, '', '', '')
add('team-luca-weigerding', 'initialen', None, {'initialen': 'LW'}, '', '', '')

# ---- Prüfung gegen visuals.json
src = json.loads((SITE / 'content' / 'visuals.json').read_text(encoding='utf-8'))
meta = src['visuals']  # Name des Bildplatzes -> Angaben (ratio, group, idea, alt, note, label)
names = list(meta.keys())
fehlt = [n for n in names if n not in M]
zuviel = [n for n in M if n not in names]
assert not fehlt and not zuviel, (fehlt, zuviel)

out = {'$meta': {'stand': '2026-12-03', 'quelle': 'scripts/build_slot_map.py', 'bibliothek': 'visuals/brand-visuals.js',
                 'hinweis': 'seed ist der Name des Bildplatzes, wenn opts keinen seed nennt. quelle: code = bleibt Marken Visual, ki = Foto vom Bild Agenten, foto = echtes Foto von Joel, initialen = Kachel mit Initialen.'},
       'slots': {n: dict(M[n], gruppe=meta[n].get('group', ''), ratio=meta[n].get('ratio', '')) for n in names}}
(ROOT / 'visuals' / 'slot-map.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def call(e):
    if not e['fn']:
        return 'kein Visual: Kachel mit Initialen'
    o = {k: v for k, v in e['opts'].items()}
    def js(v):
        if isinstance(v, bool): return 'true' if v else 'false'
        if isinstance(v, str): return "'" + v + "'"
        if isinstance(v, list): return '[' + ', '.join(js(x) for x in v) + ']'
        if isinstance(v, dict): return '{ ' + ', '.join(k + ': ' + js(x) for k, x in v.items()) + ' }'
        return str(v)
    if o.get('seed') == 'demo-pv': return e['fn'] + "({ ...PAAR_PV, mode: '" + o['mode'] + "' })"
    if o.get('seed') == 'demo-gebaeude': return e['fn'] + '({ ...PAAR_HAUS, ' + ("tone: 'hell', mode: 'luftbild'" if o.get('mode') else "tone: 'nacht'") + ' })'
    return e['fn'] + '(' + ('{ ' + ', '.join(k + ': ' + js(v) for k, v in o.items()) + ' }' if o else '') + ')'

Q = {'code': 'Code', 'ki': 'KI Foto', 'foto': 'Foto Joel', 'initialen': 'Foto Person'}
lines, gruppe = [], None
for n in names:
    g = meta[n].get('group', '')
    if g != gruppe:
        gruppe = g
        lines += ['', f'**{g}**', '', '| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |', '|---|---|---|---|---|---|']
    e = M[n]
    lines.append(f"| `{n}` | {Q[e['quelle']]} | `{call(e)}` | {e['art']} | {e['motiv']} | {e['sicht']} |")
table = '\n'.join(lines).strip() + '\n'

doc = ROOT / 'art-direction.md'
if doc.exists():
    t = doc.read_text(encoding='utf-8')
    a, b = '<!-- SLOTS:START -->', '<!-- SLOTS:END -->'
    if a in t and b in t:
        t = t[:t.index(a) + len(a)] + '\n' + table + t[t.index(b):]
        doc.write_text(t, encoding='utf-8')
        print('Tabelle in art-direction.md gesetzt')
from collections import Counter
c = Counter(e['quelle'] for e in M.values())
print(len(M), 'Bildplätze:', dict(c))
print('KI nach Rang:', [n for n in names if M[n]['quelle'] == 'ki'])
