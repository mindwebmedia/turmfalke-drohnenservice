/**
 * Zuordnung der Bildplätze zu den Marken Visuals und Texte für den Plankopf.
 * Quelle: 02_design/visuals/slot-map.json (Design Agent) und 04_images/manifest.json (Bild Agent), übernommen am 04.12.2026.
 *
 *   quelle   code = bleibt Marken Visual, ki = KI Foto (bis zur Datei steht das Marken Visual), foto = echtes Foto von Joel,
 *            initialen = Kachel mit Initialen (Porträt fehlt)
 *   fn, opts Aufruf in brand-visuals.ts. seed ist der Name des Bildplatzes, wenn opts keinen nennt
 *   art, motiv, sicht  Plankopf des Marken Visuals (design-system.md 8.16)
 *   foto     Plankopf, sobald die Datei des KI Fotos in public/images liegt
 *   caption  feste Zeile unter dem Bild statt der Art (Drohne: „Symbolbild. Echte Aufnahmen der eigenen Maschine folgen.“)
 *
 * Karten der Regionen: Sicht „Karte mit Gradnetz“. Die Karte zeigt keine Entfernungsringe mehr (Anfahrt nach Fahrstrecke).
 */
import type { VisualFunction, VisualOptions } from './brand-visuals';

/** Zeile unter jedem Bild der Drohne. Die Maschine ist geleast und noch nicht im Einsatz (voice-guide.md 9.3, 13.7). */
export const DROHNE_CAPTION = 'Symbolbild. Echte Aufnahmen der eigenen Maschine folgen.';

export interface PlanHead {
  art: string;
  motiv: string;
  sicht: string;
}

export interface VisualSlot extends Partial<PlanHead> {
  quelle: 'code' | 'ki' | 'foto' | 'initialen';
  /** Feste Zeile unter dem Bild, gilt mit und ohne Datei (zum Beispiel für die Symbolbilder der Drohne). */
  caption?: string;
  fn?: VisualFunction;
  opts?: VisualOptions;
  initialen?: string;
  foto?: PlanHead;
}

export const VISUAL_SLOTS: Readonly<Record<string, VisualSlot>> = {
  /* Schmuck ohne Bildplatz in visual-slots: Grund des Abschlussblocks (design-system.md 8.18). */
  'schmuck-abschluss': { quelle: 'code', fn: 'hoehenlinien', opts: { tone: 'nacht', labels: false }, art: 'Grafik', motiv: 'Höhenlinien um einen Punkt', sicht: 'Grafik' },
  'hero-startseite': {"quelle": "code", "fn": "dreiSichten", "opts": {"rings": true}, "art": "Beispiel", "motiv": "Ein Hallendach in drei Sichten, Beispielwerte", "sicht": "Detail, Wärmebild, 3D"},
  'og-standard': {"quelle": "code", "fn": "hoehenlinien", "opts": {"tone": "nacht", "labels": false}, "art": "Grafik", "motiv": "Höhenlinien um einen Punkt", "sicht": "Grafik"},
  'bericht-beispiel': {"quelle": "code", "fn": "bericht", "art": "Beispiel", "motiv": "Seiten eines Flugbefunds, Beispielwerte", "sicht": "Bericht"},
  'viewer-beispiel': {"quelle": "code", "fn": "punktwolke", "opts": {"tone": "nacht"}, "art": "Beispiel", "motiv": "Gewerbehalle im Online Viewer", "sicht": "Punktwolke"},
  'einsatzgebiet-karte': {"quelle": "code", "fn": "einsatzgebiet", "art": "Grafik", "motiv": "Einsatzgebiet ab Ottweiler", "sicht": "Karte mit Gradnetz"},
  'ablauf-flug': {"quelle": "foto", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan"},
  'auswertung-arbeitsplatz': {"quelle": "code", "fn": "dreiSichten", "opts": {"seed": "auswertung"}, "art": "Beispiel", "motiv": "Ein Hallendach in drei Sichten, Beispielwerte", "sicht": "Detail, Wärmebild, 3D"},
  'drei-sichten': {"quelle": "code", "fn": "dreiSichten", "art": "Beispiel", "motiv": "Ein Hallendach in drei Sichten, Beispielwerte", "sicht": "Detail, Wärmebild, 3D"},
  'demo-pv-foto': {"quelle": "code", "fn": "modulraster", "opts": {"seed": "demo-pv", "ratio": 1.6, "befunde": [{"x": 32, "y": 41, "art": "zelle"}, {"x": 68, "y": 63, "art": "strang"}], "marken": false, "labels": false, "mode": "luftbild"}, "art": "Beispiel", "motiv": "PV Anlage auf einem Hallendach", "sicht": "Sichtbares Licht"},
  'demo-pv-waermebild': {"quelle": "code", "fn": "modulraster", "opts": {"seed": "demo-pv", "ratio": 1.6, "befunde": [{"x": 32, "y": 41, "art": "zelle"}, {"x": 68, "y": 63, "art": "strang"}], "marken": false, "labels": false, "mode": "thermal"}, "art": "Beispiel", "motiv": "PV Anlage auf einem Hallendach, Beispielwerte", "sicht": "Wärmebild"},
  'demo-gebaeude-foto': {"quelle": "code", "fn": "dachaufsicht", "opts": {"seed": "demo-gebaeude", "marken": false, "labels": false, "tone": "hell", "mode": "luftbild"}, "art": "Beispiel", "motiv": "Wohnhaus mit Schieferdach", "sicht": "Sichtbares Licht"},
  'demo-gebaeude-waermebild': {"quelle": "code", "fn": "dachaufsicht", "opts": {"seed": "demo-gebaeude", "marken": false, "labels": false, "tone": "nacht"}, "art": "Beispiel", "motiv": "Wohnhaus mit Schieferdach, Beispielwerte", "sicht": "Wärmebild"},
  'demo-punktwolke-halle': {"quelle": "code", "fn": "punktwolke", "opts": {"tone": "nacht", "labels": false}, "art": "Beispiel", "motiv": "Gewerbehalle", "sicht": "Punktwolke"},
  'hero-pv-thermografie': {"quelle": "code", "fn": "modulraster", "opts": {"mode": "thermal", "rings": true, "legende": true}, "art": "Beispiel", "motiv": "Hallendach mit PV Anlage, Beispielwerte", "sicht": "Wärmebild"},
  'hero-dachinspektion': {"quelle": "ki", "fn": "dachaufsicht", "art": "Grafik", "motiv": "Wohnhaus, Dach von oben mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Ziegeldach mit Kamin und Dachfenster, nahe der Mitte ein verrutschter Ziegel", "sicht": "Luftbild, Steilblick"}},
  'hero-gebaeudethermografie': {"quelle": "code", "fn": "dachaufsicht", "opts": {"tone": "nacht", "legende": true}, "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben, Beispielwerte", "sicht": "Wärmebild"},
  'hero-drohnenvermessung': {"quelle": "code", "fn": "gelaendeschnitt", "art": "Beispiel", "motiv": "Halde mit Schnitt und Volumen, Beispielwerte", "sicht": "Höhenlinien, Schnitt"},
  'hero-3d-modell': {"quelle": "code", "fn": "punktwolke", "art": "Beispiel", "motiv": "Gewerbehalle, Beispielwerte", "sicht": "Punktwolke"},
  'hero-baudokumentation': {"quelle": "ki", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Rohbau senkrecht von oben mit Bodenplatte, Kran und Lagerflächen", "sicht": "Luftbild, Aufsicht"}},
  'hero-3d-visualisierung': {"quelle": "ki", "fn": "punktwolke", "opts": {"tone": "nacht", "labels": false}, "art": "Grafik", "motiv": "Gewerbehalle", "sicht": "Punktwolke", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Wohnstraße, auf freiem Grundstück ein weißes Massenmodell", "sicht": "Luftbild, Steilblick"}},
  'hero-luftaufnahmen': {"quelle": "ki", "fn": "hoehenlinien", "opts": {"labels": false}, "art": "Grafik", "motiv": "Höhenlinien, kein Kartenausschnitt", "sicht": "Grafik", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Bearbeitung: Embleme entfernt, Kennzeichen leer", "sicht": "Luftbild, Schrägblick"}},
  'hero-industrieinspektion': {"quelle": "ki", "fn": "modulraster", "opts": {"mode": "plan"}, "art": "Grafik", "motiv": "Hallendach mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Hallendach mit Lüftern, Rohren, Kabeltrassen, Lichtkuppeln, Wartungssteg", "sicht": "Luftbild, Steilblick"}},
  'hero-wild-und-landwirtschaft': {"quelle": "ki", "fn": "hoehenlinien", "opts": {"tone": "nacht", "labels": false}, "art": "Grafik", "motiv": "Ein Punkt in der Fläche", "sicht": "Grafik", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "neuer Versuch, Wiese füllt das Bild", "sicht": "Luftbild, Aufsicht"}},
  'detail-pv-zelle': {"quelle": "code", "fn": "modulraster", "opts": {"seed": "hero-pv-thermografie", "mode": "thermal", "marken": false, "labels": false, "ausschnitt": [352, 44, 138, 104]}, "art": "Beispiel", "motiv": "Module mit einer wärmeren Zelle, Beispielwerte", "sicht": "Wärmebild"},
  'detail-dach-schaden': {"quelle": "ki", "fn": "dachaufsicht", "opts": {"labels": false, "ausschnitt": [296, 96, 208, 156]}, "art": "Grafik", "motiv": "Dachfenster und First mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Kaminanschluss mit gerissener, abstehender Blechverwahrung (4:3)", "sicht": "Luftbild, Nahsicht"}},
  'detail-aufmass-plan': {"quelle": "code", "fn": "dachaufsicht", "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben, Beispielwerte", "sicht": "Plan mit Maßen"},
  'detail-baustelle-vergleich': {"quelle": "ki", "fn": "flugraster", "opts": {"tone": "nacht"}, "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Dieselbe Baustelle im Abstand von vier Wochen nebeneinander (4:3)", "sicht": "Luftbild, Aufsicht"}},
  'hero-branche-solar': {"quelle": "ki", "fn": "modulraster", "opts": {"mode": "luftbild", "marken": false}, "art": "Grafik", "motiv": "PV Anlage auf einem Hallendach", "sicht": "Sichtbares Licht", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Prompt präzisiert, dann Bearbeitung zu Arbeitskleidung mit Helm", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-dachdecker': {"quelle": "ki", "fn": "dachaufsicht", "opts": {"mode": "luftbild", "marken": false}, "art": "Grafik", "motiv": "Wohnhaus mit Schieferdach", "sicht": "Sichtbares Licht", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Zwei Dachdecker von hinten, Lattung und neue Ziegel, Gerüst", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-bauunternehmen': {"quelle": "ki", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Große Baustelle mit zwei Kränen, Baugrube, Containerreihe", "sicht": "Luftbild, Aufsicht"}},
  'hero-branche-architekten': {"quelle": "ki", "fn": "punktwolke", "art": "Beispiel", "motiv": "Gewerbehalle, Beispielwerte", "sicht": "Punktwolke", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Bearbeitung: Tasten und Maßstab ohne Zeichen", "sicht": "Foto, Tisch von oben"}},
  'hero-branche-hausverwaltung': {"quelle": "ki", "fn": "dachaufsicht", "art": "Grafik", "motiv": "Wohnhaus, Dach von oben mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Wohnanlage aus vier Häusern mit Innenhof und Stellplätzen", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-industrie': {"quelle": "ki", "fn": "modulraster", "opts": {"mode": "plan"}, "art": "Grafik", "motiv": "Hallendach mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Gewerbegebiet mit großen Hallendächern, teils mit PV", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-landwirtschaft-jagd': {"quelle": "ki", "fn": "flugraster", "opts": {"feld": true}, "art": "Beispiel", "motiv": "Feld mit markierter Fläche, Beispielwerte", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Feldrand im Morgenlicht, Hochsitz am Waldrand, Mais", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-kommunen': {"quelle": "ki", "fn": "flugraster", "opts": {"tone": "nacht"}, "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Ortskern mit Rathaus, Schule, Sporthalle, Parkplatz", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-versicherungen': {"quelle": "ki", "fn": "dachaufsicht", "art": "Grafik", "motiv": "Wohnhaus, Dach von oben mit Prüfpunkten", "sicht": "Plan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Sturmschaden am Ziegeldach, Plane mit Latten beschwert", "sicht": "Luftbild, Steilblick"}},
  'hero-branche-energieberater': {"quelle": "code", "fn": "dachaufsicht", "opts": {"tone": "nacht", "legende": true}, "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben, Beispielwerte", "sicht": "Wärmebild"},
  'hero-region-saarland': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Saarbrücken", "Neunkirchen", "Homburg", "Saarlouis", "St. Wendel"]}, "art": "Grafik", "motiv": "Kernorte im Saarland ab Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-rheinland-pfalz': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Kaiserslautern", "Trier", "Mainz"]}, "art": "Grafik", "motiv": "Kernorte in Rheinland-Pfalz ab Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-saarbruecken': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Saarbrücken"]}, "art": "Grafik", "motiv": "Saarbrücken und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-neunkirchen': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Neunkirchen"]}, "art": "Grafik", "motiv": "Neunkirchen und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-homburg': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Homburg"]}, "art": "Grafik", "motiv": "Homburg und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-saarlouis': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Saarlouis"]}, "art": "Grafik", "motiv": "Saarlouis und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-st-wendel': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["St. Wendel"]}, "art": "Grafik", "motiv": "St. Wendel und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-kaiserslautern': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Kaiserslautern"]}, "art": "Grafik", "motiv": "Kaiserslautern und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-trier': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Trier"]}, "art": "Grafik", "motiv": "Trier und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-region-mainz': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"fokus": ["Mainz"]}, "art": "Grafik", "motiv": "Mainz und Ottweiler", "sicht": "Karte mit Gradnetz"},
  'hero-leistungen': {"quelle": "code", "fn": "dreiSichten", "art": "Beispiel", "motiv": "Ein Hallendach in drei Sichten, Beispielwerte", "sicht": "Detail, Wärmebild, 3D"},
  'hero-branchen': {"quelle": "ki", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Ortsrand mit Wohnhäusern, zwei Hallen, kleiner Baustelle, Feldern", "sicht": "Luftbild, Schrägblick"}},
  'hero-einsatzgebiet': {"quelle": "ki", "fn": "hoehenlinien", "opts": {"labels": false}, "art": "Grafik", "motiv": "Höhenlinien, kein Kartenausschnitt", "sicht": "Grafik", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Hügelland mit Wald, Feldern, Dorf und Landstraße aus großer Höhe", "sicht": "Luftbild, Schrägblick"}},
  'hero-preise': {"quelle": "code", "fn": "bericht", "opts": {"seed": "preise"}, "art": "Beispiel", "motiv": "Seiten eines Flugbefunds, Beispielwerte", "sicht": "Bericht"},
  'hero-projekte': {"quelle": "code", "fn": "gelaendeschnitt", "art": "Beispiel", "motiv": "Halde mit Schnitt und Volumen, Beispielwerte", "sicht": "Höhenlinien, Schnitt"},
  'hero-technik': {"quelle": "code", "fn": "drohne", "art": "Grafik", "motiv": "Drohne, vereinfacht. Zeigt nicht das eingesetzte Modell", "sicht": "Draufsicht, Seitenansicht"},
  'hero-ratgeber': {"quelle": "code", "fn": "hoehenlinien", "opts": {"labels": false}, "art": "Grafik", "motiv": "Höhenlinien, kein Kartenausschnitt", "sicht": "Grafik"},
  'hero-ueber-uns': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"seed": "ueber-uns"}, "art": "Grafik", "motiv": "Basis Ottweiler mit Kernorten", "sicht": "Karte mit Gradnetz"},
  'hero-partner': {"quelle": "foto", "fn": "flugraster", "opts": {"tone": "nacht"}, "art": "Grafik", "motiv": "Flugbahn über einem Grundstück", "sicht": "Flugplan"},
  'hero-kontakt': {"quelle": "foto", "fn": "einsatzgebiet", "opts": {"seed": "kontakt"}, "art": "Grafik", "motiv": "Basis Ottweiler mit Kernorten", "sicht": "Karte mit Gradnetz"},
  'hero-ratgeber-pv-thermografie-kosten': {"quelle": "code", "fn": "modulraster", "opts": {"mode": "luftbild"}, "art": "Grafik", "motiv": "PV Anlage auf einem Hallendach mit Prüfpunkten", "sicht": "Sichtbares Licht"},
  'hero-ratgeber-dachinspektion-drohne-kosten': {"quelle": "code", "fn": "dachaufsicht", "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte", "sicht": "Plan mit Maßen"},
  'hero-ratgeber-drohnenvermessung-genauigkeit-kosten': {"quelle": "ki", "fn": "gelaendeschnitt", "art": "Beispiel", "motiv": "Halde mit Schnitt und Volumen, Beispielwerte", "sicht": "Höhenlinien, Schnitt", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Messmarke auf Schotter, dahinter Baugrundstück mit Pflöcken", "sicht": "Foto, Bodennähe"}},
  'hero-ratgeber-waermebildkamera-leihen-oder-beauftragen': {"quelle": "ki", "fn": "dachaufsicht", "opts": {"tone": "nacht"}, "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben, Beispielwerte", "sicht": "Wärmebild", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Hand mit Wärmebildkamera vor einer Fassade, Raureif", "sicht": "Foto, Bodennähe"}},
  'hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz': {"quelle": "code", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn innerhalb einer Grundstücksgrenze", "sicht": "Flugplan"},
  'hero-ratgeber-kitzrettung-drohne-ablauf': {"quelle": "ki", "fn": "hoehenlinien", "opts": {"tone": "nacht", "labels": false}, "art": "Grafik", "motiv": "Ein Punkt in der Fläche", "sicht": "Grafik", "foto": {"art": "Symbolbild, mit KI erzeugt", "motiv": "Bearbeitung: graue Felgen, ohne Markenmerkmale", "sicht": "Luftbild, Steilblick"}},
  'beispiel-pv-befund': {"quelle": "code", "fn": "modulraster", "opts": {"mode": "thermal", "legende": true, "hotCol": 10}, "art": "Beispiel", "motiv": "Hallendach mit PV Anlage, Beispielwerte", "sicht": "Wärmebild"},
  'beispiel-dach-befund': {"quelle": "code", "fn": "dachaufsicht", "art": "Beispiel", "motiv": "Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte", "sicht": "Plan mit Maßen"},
  'beispiel-aufmass': {"quelle": "code", "fn": "gelaendeschnitt", "art": "Beispiel", "motiv": "Halde mit Schnitt und Volumen, Beispielwerte", "sicht": "Höhenlinien, Schnitt"},
  'beispiel-baustelle': {"quelle": "code", "fn": "flugraster", "art": "Grafik", "motiv": "Flugbahn über einer Baustelle mit Aufnahmepunkten", "sicht": "Flugplan"},
  'beispiel-3d-modell': {"quelle": "code", "fn": "punktwolke", "opts": {"tone": "nacht"}, "art": "Beispiel", "motiv": "Gewerbehalle, Beispielwerte", "sicht": "Punktwolke"},
  'beispiel-wildschaden': {"quelle": "code", "fn": "flugraster", "opts": {"feld": true}, "art": "Beispiel", "motiv": "Feld mit markierter Schadfläche, Beispielwerte", "sicht": "Plan"},
  /*
   * Eigene neutrale Drohne (Render Agent, public/images/drohne-*.webp). Kein Nachbau der DJI Matrice 5T.
   * Solange die Datei fehlt, steht die Grafik der eigenen Drohne. Die Zeile unter dem Bild ist fest (voice-guide.md 9.3, 9.4).
   */
  'drohne-hero-dunkel': { quelle: 'ki', fn: 'drohne', opts: { tone: 'nacht', labels: false }, art: 'Symbolbild', motiv: 'Eigene neutrale Drohne, nicht das eingesetzte Modell', sicht: 'Produktbild', caption: DROHNE_CAPTION, foto: { art: 'Symbolbild', motiv: 'Eigene neutrale Drohne, nicht das eingesetzte Modell', sicht: 'Produktbild' } },
  'drohne-hero-hell': { quelle: 'ki', fn: 'drohne', opts: { labels: false }, art: 'Symbolbild', motiv: 'Eigene neutrale Drohne, nicht das eingesetzte Modell', sicht: 'Produktbild', caption: DROHNE_CAPTION, foto: { art: 'Symbolbild', motiv: 'Eigene neutrale Drohne, nicht das eingesetzte Modell', sicht: 'Produktbild' } },
  'drohne-gondel': { quelle: 'ki', fn: 'drohne', opts: { tone: 'nacht', labels: false, seed: 'drohne-gondel' }, art: 'Symbolbild', motiv: 'Kameragondel der eigenen neutralen Drohne', sicht: 'Nahsicht', caption: DROHNE_CAPTION, foto: { art: 'Symbolbild', motiv: 'Kameragondel der eigenen neutralen Drohne', sicht: 'Nahsicht' } },
  'drohne-draufsicht': { quelle: 'ki', fn: 'drohne', opts: { labels: false, seed: 'drohne-draufsicht' }, art: 'Symbolbild', motiv: 'Eigene neutrale Drohne von oben', sicht: 'Draufsicht', caption: DROHNE_CAPTION, foto: { art: 'Symbolbild', motiv: 'Eigene neutrale Drohne von oben', sicht: 'Draufsicht' } },
  'schmuck-abschluss-hell': { quelle: 'code', fn: 'hoehenlinien', opts: { labels: false }, art: 'Grafik', motiv: 'Höhenlinien um einen Punkt', sicht: 'Grafik' },
  /*
   * Go Live (07.12.2026): neue Bildplätze für KI Fotos (Liste 04_images/neue-slots-golive.json). Bis die Datei kommt, steht
   * ein ruhiges Marken Visual ohne Zahlen (Hochformate hell, Bildbänder im Ton nacht, auf Fotokacheln immer nacht).
   */
  'problem-pv-thermografie': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "pv"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-dachinspektion': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "mode": "luftbild"}, art: 'Grafik', motiv: 'Dach eines Wohnhauses von oben', sicht: 'Grafik' },
  'problem-gebaeudethermografie': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false}, art: 'Grafik', motiv: 'Dach eines Wohnhauses von oben', sicht: 'Grafik' },
  'problem-drohnenvermessung': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "halde"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-3d-modell': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "3d"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-baudokumentation': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false}, art: 'Grafik', motiv: 'Flugbahn über einer Baustelle', sicht: 'Grafik' },
  'problem-3d-visualisierung': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "baulücke"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-luftaufnahmen': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "luft"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-industrieinspektion': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "industrie-insp"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-wild-und-landwirtschaft': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "feld": true}, art: 'Grafik', motiv: 'Feld mit Flugbahn', sicht: 'Grafik' },
  'ablauf-pv-thermografie': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-pv-thermografie"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-dachinspektion': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-dachinspektion"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-gebaeudethermografie': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-gebaeudethermografie"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-drohnenvermessung': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-drohnenvermessung"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-3d-modell': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-3d-modell"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-baudokumentation': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-baudokumentation"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-3d-visualisierung': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-3d-visualisierung"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-luftaufnahmen': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-luftaufnahmen"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-industrieinspektion': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-industrieinspektion"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'ablauf-wild-und-landwirtschaft': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "ablauf-wild-und-landwirtschaft"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-branche-solar': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "solar"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-branche-dachdecker': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "mode": "luftbild", "seed": "dachdecker"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-bauunternehmen': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "bau"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-architekten': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "seed": "architekten"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-hausverwaltung': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "seed": "hv"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-industrie': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "industrie"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'problem-branche-kommunen': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "seed": "kommunen"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-landwirtschaft-jagd': { quelle: 'ki', fn: 'flugraster', opts: {"labels": false, "feld": true, "seed": "mais"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-versicherungen': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "seed": "vers"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'problem-branche-energieberater': { quelle: 'ki', fn: 'dachaufsicht', opts: {"labels": false, "seed": "eb"}, art: 'Grafik', motiv: 'Schematische Darstellung', sicht: 'Grafik' },
  'band-ratgeber-pv-thermografie-kosten': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-pv-thermografie-kosten"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-dachinspektion-drohne-kosten': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-dachinspektion-drohne-kosten"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-drohnenvermessung-genauigkeit-kosten': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-drohnenvermessung-genauigkeit-kosten"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-waermebildkamera-leihen-oder-beauftragen': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-waermebildkamera-leihen-oder-beauftragen"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz': { quelle: 'ki', fn: 'einsatzgebiet', opts: {"tone": "nacht", "labels": false}, art: 'Grafik', motiv: 'Einsatzgebiet ab Ottweiler', sicht: 'Grafik' },
  'band-ratgeber-kitzrettung-drohne-ablauf': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-kitzrettung-drohne-ablauf"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-pv-anlage-pruefen-wann-wie-oft': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-pv-anlage-pruefen-wann-wie-oft"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-drohne-wohngebiet-datenschutz': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-drohne-wohngebiet-datenschutz"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-ratgeber-gebaeudethermografie-innen-oder-aussen': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "band-ratgeber-gebaeudethermografie-innen-oder-aussen"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-preise-objekte': { quelle: 'ki', fn: 'flugraster', opts: {"tone": "nacht", "labels": false, "seed": "preise"}, art: 'Grafik', motiv: 'Flugbahn über einem Grundstück', sicht: 'Grafik' },
  'band-technik-wetter': { quelle: 'ki', fn: 'dachaufsicht', opts: {"tone": "nacht", "labels": false, "seed": "wetter"}, art: 'Grafik', motiv: 'Dach eines Wohnhauses im Wärmebild', sicht: 'Grafik' },
  'team-joel-westenburger': {"quelle": "initialen", "initialen": "JW"},
  'team-luca-weigerding': {"quelle": "initialen", "initialen": "LW"},
};
