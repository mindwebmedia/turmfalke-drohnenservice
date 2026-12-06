"""Schätzt, welche Bilder in die Vorschau kommen (Nachbau der Auswahl in site/scripts/gen-visuals.ts).
Braucht /tmp/pv/order.json (Reihenfolge der Bildplätze aus den Seiten)."""
import json, os, glob
SITE = '/home/claude/company/site'
order = json.load(open('/tmp/pv/order.json'))
imgs = {os.path.splitext(f)[0] for f in os.listdir(f'{SITE}/public/images') if not f.startswith('.')}
other = [f for f in glob.glob(f'{SITE}/public/**/*', recursive=True)
         if os.path.isfile(f) and '/images/' not in f and not os.path.basename(f).startswith('.')]
budget = 60 - 14 - len(other)
used = [n for n in order if n in imgs]
print('weitere Dateien', len(other), 'Budget für Bilder', budget)
print('Bilddateien', len(imgs), 'davon auf Seiten genutzt', len(used), 'in der Vorschau', min(budget, len(used)))
print('genutzt, aber nicht in der Vorschau:', used[budget:])
print('vorhanden, von keiner Seite genutzt:', sorted(imgs - set(order)))
