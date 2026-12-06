"""Runde 2: WebP Dateien für Bildplätze ohne Datei aus den Rohrenderings, dazu new-entries.json.
visuals.json wird NICHT geändert (gehört dem SEO Agenten). Bereits vorhandene Dateien aus Runde 1 werden nie überschrieben.

    python3 finalize2.py            alle Aufträge, deren Rohdatei vorhanden ist
    python3 finalize2.py <slot> ... nur diese Bildplätze
    python3 finalize2.py --list     nur anzeigen
"""
import json, os, sys
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import post

RAW = '/home/claude/company/04_images/renders/raw'
OUT = '/home/claude/company/site/public/images'
ENTRIES = '/home/claude/company/04_images/renders/new-entries.json'
LABEL = 'Symbolbild, 3D Rendering'
W, H = 1800, 1200
# Dateien aus Runde 1 (Stand vor Runde 2), werden nicht angefasst
RUNDE1 = {
    'detail-baustelle-vergleich', 'detail-dach-schaden', 'drohne-draufsicht', 'drohne-gondel', 'drohne-hero-dunkel',
    'drohne-hero-hell', 'hero-3d-modell', 'hero-3d-visualisierung', 'hero-baudokumentation', 'hero-branche-architekten',
    'hero-branche-bauunternehmen', 'hero-branche-dachdecker', 'hero-branche-energieberater', 'hero-branche-hausverwaltung',
    'hero-branche-industrie', 'hero-branche-kommunen', 'hero-branchen', 'hero-dachinspektion', 'hero-drohnenvermessung',
    'hero-gebaeudethermografie', 'hero-kontakt', 'hero-leistungen', 'hero-preise', 'hero-projekte',
    'hero-ratgeber-dachinspektion-drohne-kosten', 'hero-region-homburg', 'hero-region-mainz', 'hero-region-neunkirchen',
    'hero-region-rheinland-pfalz', 'hero-region-saarbruecken', 'hero-region-saarlouis', 'hero-region-trier',
    'hero-startseite', 'hero-technik', 'og-standard', 'zwischen-3d-visualisierung', 'zwischen-dachinspektion',
    'zwischen-drohnenvermessung', 'zwischen-gebaeudethermografie', 'zwischen-ratgeber-dachinspektion-drohne-kosten',
    'zwischen-ratgeber-waermebildkamera-leihen-oder-beauftragen', 'zwischen-region-rheinland-pfalz',
    'zwischen-region-saarland',
}

# Rohdatei, Bildplatz, Ausschnitt (x0, y0, x1, y1 als Anteile) oder None, Alternativtext
JOBS = [
    # Leistungen
    ('halle-aufsicht', 'hero-pv-thermografie', None,
     'Flachdach einer Gewerbehalle mit langen Reihen aufgeständerter Solarmodule senkrecht von oben im Vormittagslicht'),
    ('industrie-dach', 'hero-industrieinspektion', None,
     'Dach einer Industriehalle aus der Luft mit Lüftungsgeräten, Rohrleitungen, Kabeltrasse, Lichtkuppeln und Wartungssteg'),
    ('wiese-aufsicht', 'hero-wild-und-landwirtschaft', None,
     'Hohe Wiese mit Fahrspuren und Waldrand im Morgendunst senkrecht von oben'),
    ('halle-abend', 'hero-luftaufnahmen', None,
     'Firmengelände mit Halle, Solardach, Bürogebäude, Hof und Parkplatz im warmen Abendlicht aus der Luft'),
    # Branchen
    ('halle-solar', 'hero-branche-solar', None,
     'Reihen von Solarmodulen auf dem Flachdach einer Gewerbehalle schräg von oben im Vormittagslicht'),
    ('wiese-schraeg', 'hero-branche-landwirtschaft-jagd', None,
     'Feldrand im Morgendunst aus der Luft mit hoher Wiese, Fahrspuren, Hochsitz am Waldrand und Maisfeld'),
    ('wohnhaus-sturm', 'hero-branche-versicherungen', None,
     'Ziegeldach eines Wohnhauses nach einem Sturm aus der Luft, fehlende Ziegel, freiliegende Lattung und graue Plane'),
    # Regionen (Landschaft, kein Stadtbild, kein bestimmter Ort)
    ('wiese-hoch', 'hero-region-saarland', (0.0, 0.0, 0.75, 0.75),
     'Hügelland mit Mischwald, Feldern und einem Dorf am Hang aus der Luft, kein bestimmter Ort'),
    ('wiese-schraeg', 'hero-region-st-wendel', (0.25, 0.0, 1.0, 0.75),
     'Waldrand mit Hochsitz über einer hohen Wiese im Morgendunst aus der Luft, kein bestimmter Ort'),
    ('wiese-hoch', 'hero-region-kaiserslautern', (0.25, 0.12, 1.0, 0.87),
     'Mischwald, Felder und Wiesen mit einer Landstraße im Hügelland aus der Luft, kein bestimmter Ort'),
    # Seiten
    ('wiese-hoch', 'hero-einsatzgebiet', None,
     'Hügellandschaft mit Wald, Feldern, einem kleinen Dorf und einer Landstraße im Morgenlicht aus großer Höhe'),
    ('tisch-oben', 'hero-ratgeber', None,
     'Schreibtisch von oben mit aufgeklapptem Laptop, Notizbuch mit leeren Seiten, Stift, Kaffeetasse und Akku'),
    ('detail-ueberuns', 'hero-ueber-uns', None,
     'Startplatz am Feldweg aus der Luft: Transporter mit offenen Hecktüren, Ausrüstungskoffer und Drohne auf Startmatte'),
    # Ratgeber
    ('halle-aufsicht', 'hero-ratgeber-pv-thermografie-kosten', (0.1, 0.05, 1.0, 0.95),
     'Solaranlage in langen Modulreihen auf dem Flachdach einer Gewerbehalle senkrecht von oben'),
    ('detail-marke', 'hero-ratgeber-drohnenvermessung-genauigkeit-kosten', None,
     'Messmarke mit schwarz weißem Schachmuster auf Schotter, dahinter unscharf ein Baufeld mit Bagger und Erdhaufen'),
    ('wohnhaus-frostnah', 'hero-ratgeber-waermebildkamera-leihen-oder-beauftragen', None,
     'Wohnhäuser an einer Straße in der kalten Morgendämmerung aus der Luft, Gärten und Wiesen mit Raureif'),
    ('detail-vorbereitung', 'hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz', (0.0, 0.1, 0.75, 0.85),
     'Vereinfachte Drohne auf einer runden Startmatte am Rand eines Feldwegs senkrecht von oben'),
    ('wiese-kitz', 'hero-ratgeber-kitzrettung-drohne-ablauf', None,
     'Hohe Wiese im ersten Morgenlicht aus der Luft, am Feldweg steht ein Traktor mit Mähwerk'),
    # Ablauf
    ('halle-nah', 'ablauf-flug', None,
     'Kleine, vereinfachte Drohne mit Ringrahmen fliegt vor einer Gewerbehalle mit Solaranlage auf dem Dach'),
    ('detail-vorbereitung', 'ablauf-vorbereitung', None,
     'Startplatz am Feldweg von oben: Drohne auf runder Startmatte, daneben offener Koffer mit Akkus'),
    ('tisch-auswertung', 'ablauf-auswertung', None,
     'Arbeitsplatz zur Auswertung: Laptop mit abgewandtem Bildschirm, dahinter vereinfachte Drohne, Akku und Tasse'),
    # Zwischenbilder
    ('detail-pv', 'zwischen-pv-thermografie', None,
     'Solarmodule in Nahaufnahme mit Staub am Rahmen, Vogelkot und einem feinen Sprung im Glas'),
    ('halle-solar', 'zwischen-ratgeber-pv-thermografie-kosten', (0.0, 0.0, 0.75, 0.75),
     'Modulreihen einer Solaranlage auf einem Hallendach, dahinter eine zweite Halle, schräg von oben'),
    ('industrie-dachnah', 'zwischen-industrieinspektion', None,
     'Flachdach in Nahaufnahme mit Blasen in der Dachbahn, Pfütze und offener Naht an einer Lichtkuppel'),
    ('wiese-mais', 'zwischen-wild-und-landwirtschaft', None,
     'Maisfeld senkrecht von oben mit einer großen Fläche niedergedrückter Pflanzen nach Wildschaden'),
    ('wiese-schraeg', 'zwischen-ratgeber-kitzrettung-drohne-ablauf', (0.25, 0.25, 1.0, 1.0),
     'Hohe Wiese mit Fahrspuren im Morgendunst aus der Luft, am Rand ein Waldsaum'),
    ('wein-dorf', 'zwischen-luftaufnahmen', None,
     'Weingut mit Innenhof, Wohnhaus aus Sandstein und Nebengebäuden unter Weinbergen im Abendlicht aus der Luft'),
    ('wein-dorf', 'zwischen-3d-modell', (0.2, 0.2, 0.95, 0.95),
     'Hof mit Wohnhaus und zwei Nebengebäuden unter langen Schieferdächern aus der Luft'),
    ('baustelle-decke', 'zwischen-baudokumentation', None,
     'Bewehrung, Leerrohre und Schalung einer Betondecke im Rohbau senkrecht von oben'),
    ('detail-pflock', 'zwischen-ratgeber-drohnenvermessung-genauigkeit-kosten', None,
     'Holzpflock mit rot weißer Markierung auf Schotter, dahinter unscharf ein Bagger und Erdhaufen'),
    ('detail-vorbereitung', 'ueber-uns-ausruestung', (0.25, 0.0, 1.0, 0.75),
     'Offener Transportkoffer mit Akkus, Fernsteuerung und Ersatzpropellern von oben am Feldweg'),
    ('wiese-strasse', 'einsatzgebiet-anfahrt', None,
     'Landstraße zwischen Feldern und Hecken aus der Luft, darauf klein ein weißer Transporter'),
]

LIMIT = 350_000


def save(im, path):
    """Qualität 82, 80 oder 78. Reicht das nicht, wird minimal geglättet (kein Qualitätsverlust unter 78)."""
    for blur in (0.0, 0.35, 0.55, 0.75):
        src = im.filter(ImageFilter.GaussianBlur(blur)) if blur else im
        for q in (82, 80, 78):
            src.save(path, 'WEBP', quality=q, method=6)
            if os.path.getsize(path) <= LIMIT:
                return q, os.path.getsize(path), blur
    return q, os.path.getsize(path), blur


def render_slot(raw, slot, crop):
    src = f'{RAW}/{raw}.png'
    im = Image.open(src).convert('RGB')
    if crop:
        x0, y0, x1, y1 = crop
        Wd, Hd = im.size
        im = im.crop((int(x0 * Wd), int(y0 * Hd), int(x1 * Wd), int(y1 * Hd)))
    Wd, Hd = im.size
    r = W / H
    if abs(Wd / Hd - r) > 1e-3:
        if Wd / Hd > r:
            nw = int(Hd * r); im = im.crop(((Wd - nw) // 2, 0, (Wd - nw) // 2 + nw, Hd))
        else:
            nh = int(Wd / r); im = im.crop((0, (Hd - nh) // 2, Wd, (Hd - nh) // 2 + nh))
    up = W / im.size[0]
    if im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
    im = post.grade(im, 'standard')
    im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=28, threshold=2))
    dst = f'{OUT}/{slot}.webp'
    q, size, blur = save(im, dst)
    return q, size, blur, up


def main():
    listing = '--list' in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    entries = {}
    if os.path.exists(ENTRIES):
        for e in json.load(open(ENTRIES, encoding='utf8')):
            entries[e['slot']] = e
    for raw, slot, crop, alt in JOBS:
        if only and slot not in only and raw not in only:
            continue
        if slot in RUNDE1:
            print('GESCHÜTZT', slot)
            continue
        src = f'{RAW}/{raw}.png'
        if not os.path.exists(src) or Image.open(src).size[0] < 1800:
            print('FEHLT', slot, raw)
            continue
        n = len(alt.replace(',', ' ').replace(':', ' ').split())
        if listing:
            print(slot, raw, crop, n, 'Wörter')
            continue
        q, size, blur, up = render_slot(raw, slot, crop)
        print(f'{slot:58s} {raw:20s} q={q} {size // 1024} KB blur={blur} hochskaliert={up:.2f} alt={n} Wörter')
        entries[slot] = {'slot': slot, 'file': f'/images/{slot}.webp', 'width': W, 'height': H, 'alt': alt, 'label': LABEL}
    if not listing:
        order = [j[1] for j in JOBS]
        out = [entries[s] for s in order if s in entries]
        with open(ENTRIES, 'w', encoding='utf8') as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
            f.write('\n')
        print('Einträge:', len(out))


if __name__ == '__main__':
    main()
