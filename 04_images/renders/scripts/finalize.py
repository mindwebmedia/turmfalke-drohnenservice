"""Erzeugt die WebP Dateien der Bildplätze aus den Rohrenderings und trägt Kennzeichnung und Alternativtext
in site/content/visuals.json ein. Nur Rohdateien in voller Auflösung werden verwendet.

    python3 finalize.py            alle vorhandenen
    python3 finalize.py --list     nur anzeigen
"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import post

RAW = '/home/claude/company/04_images/renders/raw'
OUT = '/home/claude/company/site/public/images'
VIS = '/home/claude/company/site/content/visuals.json'
LABEL = 'Symbolbild, 3D Rendering'
SIZE = {'3:2': (1800, 1200), '4:3': (1600, 1200), '16:10': (1920, 1200)}

# Rohdatei, Bildplatz, Verhältnis, Ausschnitt (x0, y0, x1, y1 als Anteile) oder None, Alternativtext
JOBS = [
    # Drohne
    ('drohne-hell', 'drohne-hero-hell', '3:2', None,
     'Eigene, vereinfachte Drohne mit Ringrahmen schwebt leicht geneigt vor hellem Grund, unter dem Körper die Kameragondel mit drei Linsen'),
    ('drohne-hell', 'hero-technik', '3:2', None,
     'Eigene, vereinfachte Drohne mit Ringrahmen schwebt leicht geneigt vor hellem Grund, unter dem Körper die Kameragondel mit drei Linsen'),
    ('drohne-dunkel', 'drohne-hero-dunkel', '3:2', None,
     'Eigene, vereinfachte Drohne mit Ringrahmen und vier Rotoren schräg von oben auf dunklem, violettem Grund'),
    ('drohne-gondel', 'drohne-gondel', '4:3', None,
     'Nahaufnahme der Kameragondel einer vereinfachten Drohne: Kugel mit drei Linsen im Dreieck unter einem violetten Ring'),
    ('drohne-draufsicht', 'drohne-draufsicht', '3:2', None,
     'Vereinfachte Drohne mit Ringrahmen, vier Rotoren und runder Mitte senkrecht von oben auf hellem Grund'),
    # Gewerbehalle
    ('halle-schraeg', 'hero-startseite', '3:2', None,
     'Gewerbehalle mit Solaranlage auf dem Flachdach in einer Hügellandschaft im Morgenlicht, daneben eine zweite Halle und ein Bürogebäude'),
    ('halle-schraeg', 'hero-leistungen', '3:2', (0.18, 0.3, 0.93, 0.8),
     'Gewerbehalle mit Solarmodulen auf dem Dach, Hof mit Aufliegern und Parkplatz aus der Luft'),
    ('halle-aufsicht', 'hero-pv-thermografie', '3:2', None,
     'Flachdach einer Gewerbehalle mit langen Reihen von Solarmodulen von oben im Morgenlicht'),
    ('halle-aufsicht', 'hero-branche-solar', '3:2', (0.08, 0.06, 1.0, 0.94),
     'Solarmodule in Reihen auf dem Flachdach einer Halle aus der Luft'),
    ('halle-aufsicht', 'hero-ratgeber-pv-thermografie-kosten', '3:2', (0.0, 0.1, 0.85, 0.95),
     'Solaranlage auf dem Flachdach einer Gewerbehalle aus der Luft'),
    ('detail-pv', 'zwischen-ratgeber-pv-thermografie-kosten', '3:2', (0.15, 0.15, 0.9, 0.9),
     'Aufgeständerte Solarmodule auf einem Flachdach aus der Nähe'),
    ('halle-nah', 'ablauf-flug', '3:2', None,
     'Kleine, vereinfachte Drohne mit Ringrahmen fliegt vor einer Gewerbehalle mit Solaranlage'),
    ('halle-abend', 'hero-luftaufnahmen', '3:2', None,
     'Firmengelände mit Halle, Bürogebäude, Hof und Parkplatz im warmen Abendlicht aus der Luft'),
    # Wohnhaus
    ('wohnhaus-schraeg', 'hero-preise', '3:2', None,
     'Einfamilienhaus mit Ziegeldach und Solaranlage in einer Wohnstraße aus der Luft, daneben Garage und Garten'),
    ('wohnhaus-schraeg', 'hero-branche-dachdecker', '3:2', (0.2, 0.25, 0.8, 0.85),
     'Wohnhaus mit rotem Ziegeldach, Kamin und Solarmodulen schräg von oben'),
    ('wohnhaus-schraeg', 'hero-dachinspektion', '3:2', (0.3, 0.33, 0.7, 0.73),
     'Ziegeldach eines Wohnhauses mit Kamin, Dachrinnen und Solarmodulen aus der Luft'),
    ('wohnhaus-schraeg', 'zwischen-ratgeber-dachinspektion-drohne-kosten', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Wohnstraße mit Einfamilienhäusern und Ziegeldächern aus der Luft'),
    ('wohnhaus-aufsicht', 'hero-ratgeber-dachinspektion-drohne-kosten', '3:2', None,
     'Satteldach eines Wohnhauses senkrecht von oben mit Ziegeln, Kamin, Dachrinnen und Solarmodulen'),
    ('wohnhaus-aufsicht', 'detail-dach-schaden', '4:3', (0.3, 0.1, 0.9, 0.7),
     'Kamin und Ziegelreihen eines Satteldachs in der Draufsicht'),
    ('wohnhaus-nah', 'zwischen-dachinspektion', '3:2', None,
     'Traufe eines Ziegeldachs mit Dachrinne und Solarmodulen aus der Nähe'),
    ('wohnhaus-frost', 'hero-gebaeudethermografie', '3:2', None,
     'Wohnstraße an einem frostigen Morgen aus der Luft: Raureif liegt auf den meisten Dächern, auf einigen ist er getaut'),
    ('wohnhaus-frost', 'hero-branche-energieberater', '3:2', (0.25, 0.22, 1.0, 0.97),
     'Wohnhäuser an einem frostigen Morgen aus der Luft, auf einigen Dächern ist der Raureif getaut'),
    ('wohnhaus-frost', 'zwischen-gebaeudethermografie', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Wohnhäuser an einem frostigen Morgen aus der Luft, auf zwei Dächern ist der Raureif getaut'),
    ('wohnhaus-frost', 'zwischen-ratgeber-waermebildkamera-leihen-oder-beauftragen', '3:2', (0.05, 0.4, 0.6, 0.95),
     'Wohnhaus mit bereiftem Dach in der kalten Morgendämmerung aus der Luft'),
    ('wohnhaus-modell', 'hero-3d-visualisierung', '3:2', None,
     'Wohnstraße aus der Luft, auf einem freien Grundstück steht ein geplantes Haus als weißes Massenmodell'),
    ('wohnhaus-modell', 'hero-branche-architekten', '3:2', (0.12, 0.12, 0.87, 0.87),
     'Geplantes Wohnhaus als weißes Massenmodell zwischen bestehenden Häusern aus der Luft'),
    ('wohnhaus-luecke', 'zwischen-3d-visualisierung', '3:2', None,
     'Freies Grundstück mit Wiese und Obstbäumen zwischen Wohnhäusern in einer Dorfstraße aus der Luft'),
    # Baustelle
    ('baustelle-schraeg', 'hero-projekte', '3:2', None,
     'Baustelle eines Mehrfamilienhauses aus der Luft mit Rohbau, Turmdrehkran, Baugrube mit Bagger und Erdhaufen'),
    ('baustelle-schraeg', 'hero-drohnenvermessung', '3:2', (0.25, 0.25, 1.0, 1.0),
     'Baugrube mit Bagger, Erdhaufen und Fahrspuren auf einer Baustelle aus der Luft'),
    ('baustelle-aufsicht', 'hero-baudokumentation', '3:2', None,
     'Baustelle senkrecht von oben mit Rohbau, Turmdrehkran, Baugrube, Lagerflächen und Containern'),
    ('baustelle-aufsicht', 'hero-branche-bauunternehmen', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Baustelle eines Mehrfamilienhauses senkrecht von oben mit Kran, Baugrube und Baucontainern'),
    ('baustelle-aufsicht', 'detail-baustelle-vergleich', '4:3', (0.08, 0.06, 0.56, 0.6),
     'Rohbau mit Erdgeschosswänden und halb geschalter Decke senkrecht von oben'),
    ('baustelle-decke', 'zwischen-baudokumentation', '3:2', None,
     'Decke im Rohbau mit Schalung und Bewehrung senkrecht von oben'),
    ('baustelle-aufsicht', 'zwischen-drohnenvermessung', '3:2', (0.5, 0.0, 1.0, 0.75),
     'Baugrube mit Bagger und Erdhaufen senkrecht von oben'),
    # Industrie
    ('industrie-schraeg', 'hero-3d-modell', '3:2', None,
     'Altes Fabrikgebäude aus Backstein mit Sheddach und Schornstein, daneben eine neue Halle, aus der Luft'),
    ('industrie-schraeg', 'zwischen-region-saarland', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Gewerbegebiet mit altem Backsteinbau, Schornstein und neuen Hallen aus der Luft, kein bestimmter Ort'),
    ('industrie-schraeg', 'hero-region-homburg', '3:2', (0.25, 0.0, 1.0, 0.75),
     'Gewerbegebiet mit großen Hallen am Waldrand aus der Luft, kein bestimmter Ort'),
    ('industrie-schraeg', 'hero-region-neunkirchen', '3:2', (0.12, 0.2, 0.87, 0.95),
     'Backsteinhalle mit Sheddach und Schornstein zwischen neuen Hallen aus der Luft, kein bestimmter Ort'),
    ('industrie-schraeg', 'hero-branche-industrie', '3:2', (0.25, 0.05, 1.0, 0.8),
     'Gewerbegebiet aus der Luft mit mehreren großen Hallendächern, eines mit Solarmodulen'),
    ('industrie-dach', 'hero-industrieinspektion', '3:2', None,
     'Dach einer Industriehalle aus der Luft mit Lüftungsgeräten, Rohrleitungen, Kabeltrasse, Lichtkuppeln und Wartungssteg'),
    ('industrie-dach', 'zwischen-industrieinspektion', '3:2', (0.2, 0.2, 0.8, 0.8),
     'Flachdach einer Halle mit Lichtkuppeln, Lüftungsgeräten und Rohrleitungen aus der Nähe'),
    # Wiese
    ('wiese-schraeg', 'hero-branche-landwirtschaft-jagd', '3:2', None,
     'Wiese am Waldrand im Morgendunst aus der Luft, mit Hochsitz, Fahrspuren und einem Maisfeld'),
    ('wiese-schraeg', 'hero-ratgeber-kitzrettung-drohne-ablauf', '3:2', (0.0, 0.25, 0.75, 1.0),
     'Hohe Wiese im Morgenlicht aus der Luft, am Feldrand steht ein Traktor mit Mähwerk'),
    ('wiese-schraeg', 'hero-region-st-wendel', '3:2', (0.25, 0.0, 1.0, 0.75),
     'Wiesen, Wald und Felder im Morgendunst aus der Luft, kein bestimmter Ort'),
    ('wiese-hoch', 'hero-einsatzgebiet', '3:2', None,
     'Hügellandschaft mit Wald, Wiesen und Feldern im Morgenlicht aus großer Höhe'),
    ('wiese-hoch', 'hero-region-saarland', '3:2', (0.25, 0.0, 1.0, 0.75),
     'Hügelland mit Wald, Wiesen und Feldern im Morgenlicht aus der Luft, kein bestimmter Ort'),
    ('wiese-hoch', 'einsatzgebiet-anfahrt', '3:2', (0.0, 0.25, 0.75, 1.0),
     'Landstraße durch Hügelland mit Feldern und Wald aus der Luft, darauf klein ein Transporter'),
    ('wiese-hoch', 'hero-region-kaiserslautern', '3:2', (0.0, 0.1, 0.75, 0.85),
     'Mischwald, Wiesen und Felder mit einem Dorf am Waldrand aus der Luft, kein bestimmter Ort'),
    ('wiese-aufsicht', 'hero-wild-und-landwirtschaft', '3:2', None,
     'Hohe Wiese mit Fahrspuren und Waldrand im Morgenlicht senkrecht von oben'),
    ('wiese-aufsicht', 'zwischen-ratgeber-kitzrettung-drohne-ablauf', '3:2', (0.0, 0.25, 0.75, 1.0),
     'Hohe Wiese mit Fahrspuren im Morgenlicht von oben'),
    ('wiese-mais', 'zwischen-wild-und-landwirtschaft', '3:2', None,
     'Maisfeld senkrecht von oben mit einer Fläche niedergedrückter Pflanzen'),
    # Kleinstadt
    ('stadt-schraeg', 'hero-branche-kommunen', '3:2', None,
     'Ortskern einer Kleinstadt aus der Luft mit Kirche, Marktplatz, Schule und Wohnstraßen, kein bestimmter Ort'),
    ('stadt-schraeg', 'hero-kontakt', '3:2', (0.25, 0.25, 1.0, 1.0),
     'Dächer einer Kleinstadt aus Ziegel und Schiefer aus der Luft, kein bestimmter Ort'),
    ('stadt-schraeg', 'hero-region-saarbruecken', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Wohnviertel einer Stadt mit dicht stehenden Häusern und Gärten aus der Luft, kein bestimmter Ort'),
    ('stadt-schraeg', 'hero-region-saarlouis', '3:2', (0.25, 0.0, 1.0, 0.75),
     'Dachlandschaft einer Kleinstadt am Rand von Feldern und Wald aus der Luft, kein bestimmter Ort'),
    ('stadt-schraeg', 'hero-branche-hausverwaltung', '3:2', (0.0, 0.25, 0.75, 1.0),
     'Wohnhäuser mit Satteldächern, Gärten und Straßen aus der Luft'),
    ('stadt-schraeg', 'hero-branchen', '3:2', (0.12, 0.0, 0.87, 0.75),
     'Ortsrand aus der Luft mit Wohnhäusern, Kirche, Feldern und Wald'),
    # Weinberge
    ('wein-schraeg', 'hero-region-rheinland-pfalz', '3:2', None,
     'Weinberge an einem steilen Hang über einem Fluss mit Winzerdorf aus der Luft, kein bestimmter Ort'),
    ('wein-schraeg', 'hero-region-trier', '3:2', (0.0, 0.25, 0.75, 1.0),
     'Winzerdorf mit Schieferdächern am Fluss unter steilen Weinbergen aus der Luft, kein bestimmter Ort'),
    ('wein-schraeg', 'hero-region-mainz', '3:2', (0.25, 0.0, 1.0, 0.75),
     'Weinberge in langen Reihen an einem Hang mit Wald auf der Höhe aus der Luft, kein bestimmter Ort'),
    ('wein-schraeg', 'zwischen-region-rheinland-pfalz', '3:2', (0.12, 0.25, 0.87, 1.0),
     'Dorf mit Schieferdächern am Fuß eines Weinbergs aus der Luft, kein bestimmter Ort'),
    ('wein-dorf', 'zwischen-luftaufnahmen', '3:2', None,
     'Weingut mit Innenhof und Wohnhaus aus Sandstein unter Weinbergen im Abendlicht aus der Luft'),
    ('wein-dorf', 'zwischen-3d-modell', '3:2', (0.25, 0.25, 1.0, 1.0),
     'Hof mit Wohnhaus und Nebengebäuden unter langen Schieferdächern aus der Luft'),
    ('detail-pv', 'zwischen-pv-thermografie', '3:2', None,
     'Solarmodule in Nahaufnahme mit Staub, Vogelkot und einem feinen Sprung im Glas über einer Zelle'),
    # Details am Boden
    ('detail-marke', 'hero-ratgeber-drohnenvermessung-genauigkeit-kosten', '3:2', None,
     'Messmarke mit schwarz weißem Schachmuster auf Schotter, dahinter unscharf ein Baufeld mit Holzpflock und Bagger'),
    ('detail-pflock', 'zwischen-ratgeber-drohnenvermessung-genauigkeit-kosten', '3:2', None,
     'Holzpflock mit rot weißer Markierung auf Schotter, dahinter unscharf ein Bagger'),
    ('detail-vorbereitung', 'ablauf-vorbereitung', '3:2', None,
     'Startplatz am Feldweg von oben: vereinfachte Drohne auf einer runden Startmatte, daneben ein offener Koffer mit Akkus und Fernsteuerung'),
    ('detail-vorbereitung', 'hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz', '3:2', (0.0, 0.0, 0.75, 0.75),
     'Vereinfachte Drohne auf einer runden Startmatte neben einem Feldweg von oben'),
    ('detail-vorbereitung', 'ueber-uns-ausruestung', '3:2', (0.35, 0.2, 1.0, 0.85),
     'Offener Transportkoffer mit Akkus und Fernsteuerung von oben neben einer Startmatte'),
]

# Neue Bildplätze (Gruppe, Motividee, Hinweis, Verwendung)
NEW = {
    'drohne-hero-hell': ('Drohne', 'Eigene neutrale Drohne „Ringrahmen“ frontal leicht von unten auf hellem Grund, Produktbild.',
                         'Eigene Form nach art-direction.md Abschnitt 2, kein Nachbau eines echten Modells, keine Logos.', 'Seite Technik, erster Bildschirm'),
    'drohne-hero-dunkel': ('Drohne', 'Eigene neutrale Drohne schräg von oben auf dunklem Grund, Produktbild.',
                           'Eigene Form nach art-direction.md Abschnitt 2, kein Nachbau eines echten Modells, keine Logos.', 'Startseite, Abschnitt Technik'),
    'drohne-gondel': ('Drohne', 'Detail der Kameragondel der eigenen Drohne mit drei Linsen.',
                      'Eigene Form nach art-direction.md Abschnitt 2, kein Nachbau eines echten Modells, keine Logos.', 'Seite Technik'),
    'drohne-draufsicht': ('Drohne', 'Eigene neutrale Drohne senkrecht von oben als ruhiges Sachbild.',
                          'Eigene Form nach art-direction.md Abschnitt 2, kein Nachbau eines echten Modells, keine Logos.', 'Seite Technik, Band'),
}


def ratio_for(slot, registry):
    v = registry['visuals'].get(slot)
    if v:
        return v['ratio']
    return None


def main():
    listing = '--list' in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    reg = json.load(open(VIS, encoding='utf8'))
    newmeta = {}
    nb = json.load(open('/home/claude/company/04_images/neue-bildplaetze.json', encoding='utf8'))
    for e in nb:
        newmeta[e['slot']] = e
    done = []
    for raw, slot, ratio, crop, alt in JOBS:
        if only and raw not in only and slot not in only:
            continue
        src = f'{RAW}/{raw}.png'
        if not os.path.exists(src):
            continue
        w0, h0 = Image.open(src).size
        if w0 < 1600:
            continue
        r = ratio_for(slot, reg) or ratio
        w, h = SIZE[r]
        dst = f'{OUT}/{slot}.webp'
        if listing:
            print(slot, raw, r, crop)
            continue
        mode = 'produkt' if raw.startswith('drohne') else 'standard'
        q, size = post.process(src, dst, w, h, crop, mode)
        done.append((slot, raw, w, h, q, size))
        ent = reg['visuals'].get(slot)
        if ent is None:
            if slot in NEW:
                g, idea, note, use = NEW[slot]
            elif slot in newmeta:
                e = newmeta[slot]
                g = 'Zwischenbild'
                idea = e['alt']
                note = 'Symbolbild als 3D Rendering. Keine echten Firmennamen, Adressen oder Kennzeichen im Bild.'
                use = f"{e['seite']}, {e['position']}"
            else:
                g, idea, note, use = 'Allgemein', alt, '', ''
            ent = {'ratio': r, 'group': g, 'idea': idea, 'alt': alt}
            if note:
                ent['note'] = note
            if use:
                ent['use'] = use
            reg['visuals'][slot] = ent
        ent['alt'] = alt
        ent['label'] = LABEL
    if not listing:
        with open(VIS, 'w', encoding='utf8') as f:
            json.dump(reg, f, ensure_ascii=False, indent=2)
            f.write('\n')
        for d in done:
            print('\t'.join(str(x) for x in d))
        print('Bilder:', len(done))


if __name__ == '__main__':
    main()
