# 04_images: KI Fotos für Turmfalke Drohnenservice

Stand: 04.12.2026, Bild Agent (erste Runde nach Abbruch des Vorgängers, zweite Runde „mehr Fotos“ siehe unten). Regeln: `02_design/art-direction.md` (verbindlich), Bildplätze: `SLOTS.md` und `02_design/visuals/slot-map.json`.

## Zweite Runde: mehr Fotos (04.12.2026)

Auftrag: Joel möchte deutlich mehr Fotos. Für jeden Bildplatz, der bisher ein Marken Visual aus Code oder einen Platzhalter für ein Foto von Joel zeigt und an dem ein Foto sinnvoll ist, ein KI Foto im Stil der ersten Serie. Dazu neue Bildplätze für Zwischenbilder auf langen Seiten und für den Ablauf.

* **50 neue Bilder**, alle `gpt_image_2_6`, 3:2, 2k, high, je 2 Credits. **100 Credits** verbraucht (Stand vorher 1.124, nachher 1.024). Budget der Runde 250, Rest 150.
* **29 bestehende Bildplätze** bekommen ein Foto (15 bisher Code, 14 bisher „Foto Joel“), dazu **21 neue Bildplätze** (Liste: `neue-bildplaetze.json`).
* **Ablage:** alle 50 in Higgsfield, Projekt „Turmfalke Website“, Ordner „01 Auswahl Website“. Nichts verworfen, weil nichts gesichtet werden konnte (nächster Punkt).
* **Nicht gesichtet.** Die Werkzeuge liefern nur URLs. Die Vorschau über die Higgsfield Sandbox (wie in Runde 1) hat das Berechtigungssystem in dieser Runde abgelehnt, ein Download in die Arbeitsumgebung war ausgeschlossen. Jeder Eintrag trägt deshalb `"sichtung": "ungesichtet"`. **Vor dem Einbau jedes Bild nach 1.9 prüfen** (Schrift, Logos, Kennzeichen, Gesichter, Himmel, Geometrie der Module und Dächer, Drohnenform) und das Feld auf `geprueft` oder `verworfen` setzen. Verworfene Bilder in Higgsfield nach „03 Entwürfe und Verworfen“ verschieben.
* **Schutz:** `site/scripts/pull-images.mjs` überspringt Einträge mit `sichtung` „ungesichtet“ oder „verworfen“. Mit `--ungesichtet` lädt es sie trotzdem (nur für eine Durchsicht am eigenen Rechner). Einträge der ersten Runde haben das Feld nicht und laufen wie bisher. Probelauf `--trocken`: 22 Einträge ohne Schalter, 72 mit `--ungesichtet`, neue Bildplätze werden ohne weitere Änderung als `<slot>.webp` in 3:2 (1800 x 1200) abgelegt.
* **Maße** im Manifest (2048 x 1360) sind aus Runde 1 bei gleichen Einstellungen übernommen, nicht nachgemessen.

**Abweichung von art-direction.md, auf Joels Wunsch:** Regionen, Über uns, Partner, Kontakt und Ablauf waren „nur echtes Foto“, die Leistungs Heros für PV Thermografie, Gebäudethermografie, Vermessung und 3D Modell sowie Startseite, Leistungen, Preise, Projekte, Technik und Ratgeber waren Marken Visuals. Jetzt gibt es dort Symbolbilder. Weiter ausgeschlossen: Wärmebilder, Karten, Pläne, Berichte und Bildschirme mit Inhalt (bleiben Code). Die Regionsbilder zeigen typische Landschaft, Bauweise oder Industrie und **keinen bestimmten Ort**; ihr Alternativtext sagt das ausdrücklich. Die eigene Drohne erscheint nur in `hero-technik` (etwa ein Sechstel der Bildbreite) und `ablauf-flug` (klein vor der Fassade), beide mit Referenzblatt und Zeichnung als Vorlage und mit `hinweis_bildunterschrift`.

**Für den UI Agenten (nicht von mir geändert):** In `site/content/visuals.json` für jedes gelieferte und geprüfte Bild `label: "Symbolbild, mit KI erzeugt"` setzen und `alt` aus dem Manifest übernehmen. Wichtig bei den Regionen: Der heutige Alternativtext („Saarbrücken aus der Luft“ usw.) behauptet einen Ort, den das Bild nicht zeigt, er muss ersetzt werden. Ebenso bei `hero-startseite`, `hero-pv-thermografie`, `hero-gebaeudethermografie`, `hero-drohnenvermessung`, `hero-3d-modell`, `hero-leistungen`, `hero-preise`, `hero-projekte`, `hero-technik`, `hero-ratgeber`, `hero-branche-energieberater` und den beiden Ratgeber Heros, deren alter Text ein Wärmebild, eine Karte oder einen Plan beschreibt. Die 21 neuen Bildplätze in `visuals.json` eintragen und auf den Seiten an der vorgeschlagenen Position einsetzen (`neue-bildplaetze.json`), danach `npm run docs`.

### Bestehende Bildplätze mit neuem Foto

| Bildplatz | Job | Motiv (Alternativtext) | bisher |
|---|---|---|---|
| `hero-pv-thermografie` | 6b23d9fb | Flachdach einer Gewerbehalle mit Reihen von Solarmodulen senkrecht von oben im Vormittagslicht | Marken Visual aus Code |
| `hero-startseite` | 13295158 | Gewerbehalle mit großer Solaranlage auf dem Flachdach im Morgenlicht aus der Luft, daneben eine kleinere Halle, Hof und Bäume | Marken Visual aus Code |
| `hero-gebaeudethermografie` | 023c2a9c | Wohnhaus mit Satteldach an einem frostigen Wintermorgen aus der Luft, Raureif auf Dach und Garten, hinter zwei Fenstern brennt Licht | Marken Visual aus Code |
| `hero-drohnenvermessung` | 382f4cc1 | Kieswerk senkrecht von oben mit drei Halden aus Sand und Schotter, einem Radlader und Fahrspuren | Marken Visual aus Code |
| `hero-3d-modell` | 8dc0916c | Altes Fabrikgebäude aus Backstein mit Sheddach und angebauter Halle aus Blech aus der Luft | Marken Visual aus Code |
| `hero-leistungen` | 26c9f4f7 | Dorfrand aus der Luft mit Hof, Scheune mit Solarmodulen, Wohnhäusern mit Ziegeldach und einer kleinen Halle | Marken Visual aus Code |
| `hero-preise` | 27a7bff8 | Einfamilienhaus mit Ziegeldach und kleiner Solaranlage aus der Luft, daneben Garage und Garten | Marken Visual aus Code |
| `hero-projekte` | 8ecc3baa | Baustelle einer neuen Gewerbehalle senkrecht von oben mit Stahlgerüst, Mobilkran und gestapelten Wandpaneelen | Marken Visual aus Code |
| `hero-technik` | dc88e7ea | Eigene, vereinfachte Drohne mit Ringrahmen auf einer Startmatte in einer gemähten Wiese, daneben ein Transportkoffer | Marken Visual aus Code |
| `hero-ratgeber` | c95b5d5c | Schreibtisch von oben mit zugeklapptem Laptop, Kaffeetasse, gefaltetem Lageplan, Dachziegel und Messmarke | Marken Visual aus Code |
| `hero-ueber-uns` | 16df476a | Büro in einem Bruchsteinhaus mit Schreibtisch am Fenster, zugeklapptem Laptop und Transportkoffer für die Ausrüstung | Foto Joel, bis dahin Marken Visual |
| `hero-partner` | be9fa58b | Zwei Personen von hinten vor einem eingerüsteten Wohnhaus, eine mit Schutzhelm zeigt auf das Dach, die andere hält ein Tablet | Foto Joel, bis dahin Marken Visual |
| `hero-kontakt` | 8f35a248 | Ortskern eines Dorfs mit verputzten Häusern und Bruchsteinhäusern um einen kleinen Platz aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `ablauf-flug` | f2fc031b | Pilot von hinten mit Fernsteuerung vor einer Gewerbehalle, vor der Fassade fliegt klein die eigene, vereinfachte Drohne | Foto Joel, bis dahin Marken Visual |
| `auswertung-arbeitsplatz` | 20e9b1a1 | Arbeitsplatz am Fenster mit aufgeklapptem Laptop von hinten, Transportkoffer, Speicherkarten und Kaffeetasse | Marken Visual aus Code |
| `hero-branche-energieberater` | 0c09f842 | Mehrfamilienhaus aus den Sechzigern mit Balkonen und Satteldach an einem frostigen Morgen aus der Luft | Marken Visual aus Code |
| `hero-ratgeber-pv-thermografie-kosten` | e68fb9d0 | Bauernhof mit Solarmodulen auf dem langen Scheunendach aus der Luft, daneben Wohnhaus, Hof und Felder | Marken Visual aus Code |
| `hero-ratgeber-dachinspektion-drohne-kosten` | bf6155a3 | Wohnhaus mit Schieferdach, zwei Gauben und Kamin aus der Luft im Morgenlicht | Marken Visual aus Code |
| `hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz` | a8e5c3c2 | Gemähte Wiese am Ortsrand senkrecht von oben, auf dem Feldweg klein ein Pilot mit Koffer und Startmatte, mit Abstand zu den Häusern | Marken Visual aus Code |
| `hero-region-saarland` | 837784a4 | Hügelland mit Dorf, Wiesen, Hecken und Mischwald im Morgenlicht aus der Luft, typisch für das Saarland, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-rheinland-pfalz` | 034870af | Weinberge am Hang über einem kleinen Winzerdorf, Mauern aus rotem Sandstein und Mischwald, typisch für Rheinland-Pfalz, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-saarbruecken` | e3694cd8 | Altbauviertel einer Stadt aus der Luft mit Mehrfamilienhäusern um 1900, Innenhöfen und Bäumen, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-neunkirchen` | e85e9096 | Bergmannssiedlung mit kleinen Doppelhäusern und langen Gärten, am Rand eine Gewerbehalle, aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-homburg` | 74b540cc | Industriegebiet mit großen Produktionshallen am Waldrand aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-saarlouis` | 2a67252b | Fluss mit Uferwiesen und Pappelreihe am Rand einer Kleinstadt im Morgenlicht aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-st-wendel` | 02252476 | Weidelandschaft mit Hecken, Bauernhof und kleinen Wäldern im Morgenlicht aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-kaiserslautern` | 23666d78 | Mischwald mit Felsen aus rotem Sandstein und Wohngebiet am Waldrand aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-trier` | f35a95da | Steile Weinberge auf Schieferboden über einem Fluss mit Winzerdorf und Schieferdächern aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |
| `hero-region-mainz` | e82685eb | Sanfte Hügel mit Weinbergen in langen Reihen, Feldwegen und einem Winzerdorf aus der Luft, kein bestimmter Ort | Foto Joel, bis dahin Marken Visual |

### Neue Bildplätze

| Bildplatz | Job | Seite | Position | Motiv (Alternativtext) |
|---|---|---|---|---|
| `zwischen-pv-thermografie` | cf4b87dd | `/leistungen/pv-thermografie` | nach problem | Solarmodule in Nahaufnahme mit Staub, Vogelkot und einem Sprung im Glas über einer Zelle |
| `zwischen-dachinspektion` | 8cbdcc18 | `/leistungen/dachinspektion` | nach problem | Dachrinne an einem Ziegeldach mit Laub und Moos in Nahaufnahme von oben |
| `zwischen-gebaeudethermografie` | b9b836de | `/leistungen/gebaeudethermografie` | nach problem | Reihenhäuser an einem frostigen Morgen aus der Luft, auf zwei Dächern ist der Raureif stellenweise getaut |
| `zwischen-drohnenvermessung` | 25534bab | `/leistungen/drohnenvermessung` | nach process | Neubaugebiet mit frischen Straßen und leeren Grundstücken senkrecht von oben, zwei Messmarken am Boden |
| `zwischen-3d-modell` | e4a682dd | `/leistungen/3d-modell` | nach process | Altes Bauernhaus mit angebauter Scheune unter einem langen Ziegeldach aus der Luft, Mauern aus Bruchstein |
| `zwischen-baudokumentation` | c178d1dd | `/leistungen/baudokumentation` | nach process | Bewehrung und Schalung einer Betondecke in Nahaufnahme von oben |
| `zwischen-3d-visualisierung` | ad440925 | `/leistungen/3d-visualisierung` | nach process | Baulücke in einer Dorfstraße aus der Luft, freies Grundstück mit Wiese und Obstbäumen zwischen zwei Häusern |
| `zwischen-luftaufnahmen` | 781c590e | `/leistungen/luftaufnahmen` | nach process | Weingut mit Innenhof, Wohnhaus aus Sandstein und Weinbergen im Abendlicht aus der Luft |
| `zwischen-industrieinspektion` | cf1f87e1 | `/leistungen/industrieinspektion` | nach problem | Flachdach mit Blasen in der Dachbahn, Pfütze und offener Naht an einer Lichtkuppel in Nahaufnahme |
| `zwischen-wild-und-landwirtschaft` | 5f44dadc | `/leistungen/wild-und-landwirtschaft` | nach problem | Maisfeld senkrecht von oben mit einer Fläche niedergedrückter Pflanzen nach Wildschaden |
| `ablauf-vorbereitung` | ae516e8a | `/ und Leistungsseiten (Block process)` | Block process, Schritt Vorbereitung | Vorbereitung am Feldweg von oben: offener Transportkoffer mit Akkus und Fernsteuerung, daneben Startmatte und Pilot |
| `ablauf-auswertung` | b2d64122 | `/ und Leistungsseiten (Block process)` | Block process, Schritt Auswertung | Person von hinten am Schreibtisch bei der Auswertung am Laptop, der Bildschirm ist abgewandt |
| `ueber-uns-ausruestung` | baa3e285 | `/ueber-uns` | nach team | Ausrüstung von oben auf einer Werkbank: offener Koffer, Akkus, Fernsteuerung, Messmarken und Startmatte |
| `einsatzgebiet-anfahrt` | 6abb264b | `/einsatzgebiet` | nach serviceArea | Landstraße durch Hügelland mit Feldern, Hecken und Wald, darauf klein ein Transporter, aus der Luft |
| `zwischen-region-saarland` | 6b0b4464 | `/drohnenservice-saarland` | nach useCases | Gewerbegebiet auf einem ehemaligen Industriegelände mit alten Backsteinhallen und neuen Hallen aus der Luft, kein bestimmter Ort |
| `zwischen-region-rheinland-pfalz` | 735bb204 | `/drohnenservice-rheinland-pfalz` | nach useCases | Dorf mit Schieferdächern auf einer Hochfläche mit Feldern, Hecken und Windrädern aus der Luft, kein bestimmter Ort |
| `zwischen-ratgeber-pv-thermografie-kosten` | 67b17f94 | `/ratgeber/pv-thermografie-kosten` | im articleBody, etwa in der Mitte | Solarpark mit langen Modulreihen und gemähtem Gras senkrecht von oben |
| `zwischen-ratgeber-dachinspektion-drohne-kosten` | 9bd57099 | `/ratgeber/dachinspektion-drohne-kosten` | im articleBody, etwa in der Mitte | Wohnhaus mit Gerüst an der Traufe und Dachleiter auf dem Ziegeldach aus der Luft |
| `zwischen-ratgeber-drohnenvermessung-genauigkeit-kosten` | cca7b1c0 | `/ratgeber/drohnenvermessung-genauigkeit-kosten` | im articleBody, etwa in der Mitte | Holzpflock mit rot weißer Markierung auf einem Baugrundstück, dahinter unscharf ein Bagger |
| `zwischen-ratgeber-waermebildkamera-leihen-oder-beauftragen` | 9476f35e | `/ratgeber/waermebildkamera-leihen-oder-beauftragen` | im articleBody, etwa in der Mitte | Verputzte Hausfassade mit Fenstern und Rollladenkästen an einem frostigen Morgen in der Dämmerung |
| `zwischen-ratgeber-kitzrettung-drohne-ablauf` | 80507ea1 | `/ratgeber/kitzrettung-drohne-ablauf` | im articleBody, etwa in der Mitte | Rehkitz liegt eingerollt im hohen Gras, von oben |

Nicht erzeugt, bleibt Code: alle Wärmebilder und Schieber Paare (`demo-*`, `detail-pv-zelle`, `beispiel-*`), `bericht-beispiel`, `viewer-beispiel`, `einsatzgebiet-karte`, `drei-sichten`, `detail-aufmass-plan`, `og-standard`. Porträts bleiben echte Fotos.


## Erste Runde

### Kurzfassung

* **22 von 22 Bildplätzen mit Quelle „KI Foto“ sind belegt**, in der Reihenfolge aus art-direction.md 1.9, dazu die beiden Detailbilder aus Punkt 11.
* **Drohnen Serie (Gruppe `drohne-serie`):** Referenzblatt der eigenen neutralen Drohne plus sechs Szenen (PV Park, Dachlandschaft, Baustelle, Industriehalle, Wiese am Waldrand, Boden vor dem Start). Keine Bildplätze zugeordnet.
* **Modell:** GPT Image 2.6 (`gpt_image_2_6`) über Higgsfield, Auflösung 2k, Qualität high. Originale: 2048 x 1360 (3:2), Detail Kamin 2336 x 1744 (4:3).
* **Credits:** 76 verbraucht (38 Aufträge zu je 2 Credits, davon 60 für die Website und 16 für die Drohnen Serie). Stand vorher 1.200, nachher 1.124. Der Vorgänger hatte nichts ausgegeben. Vom Budget (450) bleiben 374.
* **Kennzeichnung:** jedes Bild „Symbolbild, mit KI erzeugt“. Keine Wärmebilder, Karten, Berichte oder Bildschirmoberflächen aus KI.
* **Selbst geprüft:** jedes Bild im Vollbild und in vergrößerten Ausschnitten angesehen (Vorschau über die Higgsfield Sandbox). Fehlerhafte Bilder verworfen oder gezielt bearbeitet, siehe unten.

## Dateien

| Datei | Inhalt |
|---|---|
| `manifest.json` | alle gelieferten Bilder: Bildplatz, URL in voller Auflösung, Job ID, Maße, deutscher Alternativtext, Kennzeichnung, Vorschlag für den Plankopf, exakt gesendeter Prompt, Modell, Einstellungen, Credits, verworfene Versuche, Prüfvermerk |
| `../site/scripts/pull-images.mjs` | lädt die Bilder auf einem Rechner mit Internet und legt sie als WebP in `site/public/images/` ab |
| `neue-bildplaetze.json` | Runde 2: neue Bildplätze mit Seite, Position, Seitenverhältnis, Alternativtext und Job |
| `FAKTEN_OFFEN.md` | was Joel vor dem Livegang bestätigen oder entscheiden muss |
| `prompts.py` | Prompt Bausteine des Vorgängers (unverändert). Wo ein Prompt abweicht, gilt der Prompt im Manifest |
| `SLOTS.md` | erzeugte Übersicht der Bildplätze (nicht von Hand ändern) |

## Ort in Higgsfield

Projekt **„Turmfalke Website“** (Projekt ID `8523ecda-4b8f-4c88-978d-e6480bab616d`), drei Ordner:

| Ordner | Inhalt |
|---|---|
| 01 Auswahl Website | Runde 1: die 21 gewählten Einzelbilder, die beiden Zustände der Baustelle und die Montage `detail-baustelle-vergleich` (hochgeladene Datei). Runde 2: 50 weitere Bilder, noch ungesichtet |
| 02 Drohne Serie | Referenzblatt, sechs Szenen und die Zeichnung ohne Beschriftung, die als Vorlage diente |
| 03 Entwürfe und Verworfen | acht verworfene Versuche oder Ausgangsbilder von Bearbeitungen |

## Einbinden in die Website

1. Auf einem Rechner mit Internet im Ordner `site`: `node scripts/pull-images.mjs` (nur Bildplätze) oder `node scripts/pull-images.mjs --alle` (zusätzlich die Drohnen Serie). Das Skript schneidet mittig auf das Seitenverhältnis des Bildplatzes zu, bringt es auf die Maße aus SLOTS.md (3:2 = 1800 x 1200, 4:3 = 1600 x 1200) und speichert WebP mit Qualität 80. Die Drohnen Serie behält 3:2 mit langer Kante 2000 px. Falls `sharp` fehlt: `npm install --no-save sharp`.
2. `npm run gen` (meldet die erkannten Bilder), danach `npm run docs`.
3. **Noch offen, nicht von mir geändert** (Auftrag: keine weiteren Projektdateien): In `site/content/visuals.json` je geliefertem Bild `label: "Symbolbild, mit KI erzeugt"` setzen und `alt` aus dem Manifest übernehmen. Das betrifft den UI Agenten. Besonders wichtig bei `hero-baudokumentation`, `hero-industrieinspektion` und `hero-wild-und-landwirtschaft`: Deren alter Alternativtext beschreibt zwei Zustände, einen eingeblendeten Ausschnitt oder ein Wärmebild, die es nach art-direction.md 1.6 im Foto nicht gibt.
4. Plankopf: Im Manifest steht je Bild ein Vorschlag (`plankopf.art`, `motiv`, `sicht`). Für die drei Motive in Bodennähe lautet die Sicht „Foto“ statt „Luftbild“.

Dateigröße: Detailreiche Luftbilder liegen bei Qualität 80 und 1800 x 1200 erfahrungsgemäß bei etwa 400 bis 500 KB (Probe in der Sandbox), also über dem Ziel von 300 KB aus SLOTS.md und unter der Warnschwelle von 600 KB. Wer kleiner will: `--qualitaet 65` (Probe: rund 340 bis 360 KB) oder kleinere Maße im Skript.

## Gelieferte Bilder

| Bildplatz | Job | Motiv (Alternativtext) | Anmerkung |
|---|---|---|---|
| `hero-dachinspektion` | 60a06e55 | Ziegeldach mit Kamin und Dachfenster, nahe der Mitte ein verrutschter Ziegel | |
| `hero-baudokumentation` | bd77267e | Rohbau senkrecht von oben mit Bodenplatte, Kran und Lagerflächen | ein Bauzustand (1.6) |
| `hero-3d-visualisierung` | 707a7626 | Wohnstraße, auf freiem Grundstück ein weißes Massenmodell | |
| `hero-luftaufnahmen` | f7a7251b | Firmengelände eines Handwerksbetriebs im Abendlicht | bearbeitet: Embleme an Fahrzeugen entfernt |
| `hero-industrieinspektion` | 7f6830d7 | Hallendach mit Lüftern, Rohren, Kabeltrassen, Lichtkuppeln, Wartungssteg | |
| `hero-wild-und-landwirtschaft` | c0bb75c0 | Hohe Wiese mit Fahrspuren und Morgennebel, Waldrand | zweiter Versuch |
| `hero-branchen` | 148ad450 | Ortsrand mit Wohnhäusern, zwei Hallen, kleiner Baustelle, Feldern | |
| `hero-branche-solar` | 640c4e03 | Flachdach mit Modulreihen, zwei Monteure mit Helm zwischen den Reihen | zweiter Versuch, dann bearbeitet |
| `hero-branche-dachdecker` | 3e427f7e | Zwei Dachdecker von hinten, Lattung und neue Ziegel, Gerüst | |
| `hero-branche-bauunternehmen` | 18067575 | Große Baustelle mit zwei Kränen, Baugrube, Containerreihe | |
| `hero-branche-architekten` | 9201ba89 | Schreibtisch mit Lageplan, Maßstab, Stift, Laptop mit weißem Modell | bearbeitet: Tasten und Maßstab ohne Zeichen |
| `hero-branche-hausverwaltung` | e0972e86 | Wohnanlage aus vier Häusern mit Innenhof und Stellplätzen | |
| `hero-branche-industrie` | 3aef00db | Gewerbegebiet mit großen Hallendächern, teils mit PV | |
| `hero-branche-landwirtschaft-jagd` | 67a9a21a | Feldrand im Morgenlicht, Hochsitz am Waldrand, Mais | |
| `hero-branche-kommunen` | 81e2ccf1 | Ortskern mit Rathaus, Schule, Sporthalle, Parkplatz | |
| `hero-branche-versicherungen` | 3091512d | Sturmschaden am Ziegeldach, Plane mit Latten beschwert | |
| `hero-einsatzgebiet` | 760dd44e | Hügelland mit Wald, Feldern, Dorf und Landstraße aus großer Höhe | |
| `hero-ratgeber-drohnenvermessung-genauigkeit-kosten` | c2e0e6e3 | Messmarke auf Schotter, dahinter Baugrundstück mit Pflöcken | |
| `hero-ratgeber-waermebildkamera-leihen-oder-beauftragen` | 98072f01 | Hand mit Wärmebildkamera vor einer Fassade, Raureif | oben rechts ein kleiner Streifen Himmel |
| `hero-ratgeber-kitzrettung-drohne-ablauf` | 0b241d43 | Hohe Wiese im Morgenlicht, Traktor mit Mähwerk am Feldrand | bearbeitet: Traktor ohne Markenfarben |
| `detail-dach-schaden` | e6980a76 | Kaminanschluss mit gerissener, abstehender Blechverwahrung (4:3) | heute auf keiner Seite verwendet |
| `detail-baustelle-vergleich` | b87d5e35 + 97c4d8c4 | Dieselbe Baustelle im Abstand von vier Wochen nebeneinander (4:3) | Zustand 2 aus Zustand 1 abgeleitet, Deckungsgleichheit per Differenzbild geprüft, heute auf keiner Seite verwendet |

Drohnen Serie (`drohne-serie`, ohne Bildplatz): `drohne-referenzblatt` (55341563), `drohne-pv-park` (fce766f0), `drohne-dachlandschaft` (40cd1109), `drohne-baustelle` (50541695), `drohne-industriehalle` (5fff3f6c), `drohne-wiese-waldrand` (64e41c53), `drohne-boden-start` (cb4246e9).

## Abnahme und Korrekturen

Geprüft nach art-direction.md 1.9: Schrift, Ziffern, Logos, Kennzeichen, Gesichter, Drohne, Himmel, Geometrie, Gelb als Blickfang, echte Orte, Passung zum Alternativtext. Verworfen oder bearbeitet:

| Bildplatz | Problem im ersten Versuch | Lösung |
|---|---|---|
| `hero-branche-solar` | ein Monteur steht auf einem Modul, Freizeitkleidung; im zweiten Versuch Anzug und Krawatte | Prompt präzisiert, dann Bearbeitung zu Arbeitskleidung mit Helm |
| `hero-luftaufnahmen` | Herstelleremblem an Transporter und Pkw | Bearbeitung: Embleme entfernt, Kennzeichen leer |
| `hero-branche-architekten` | Buchstaben auf der Tastatur, Ziffern am Maßstab | Bearbeitung: Tasten und Maßstab ohne Zeichen |
| `hero-ratgeber-kitzrettung-drohne-ablauf` | grüner Traktor mit roten Felgen erinnert an einen bekannten Hersteller | Bearbeitung: graue Felgen, ohne Markenmerkmale |
| `hero-wild-und-landwirtschaft` | Häuser und Straße im Bild | neuer Versuch, Wiese füllt das Bild |

Kleine Abweichungen vom Text in `prompts.py`: Bei `hero-branche-landwirtschaft-jagd` und `hero-ratgeber-kitzrettung-drohne-ablauf` fehlt der Satz „Roof surfaces and one facade edge are visible“, weil der Baustein Steilblick für Gebäude gedacht ist und auf einem Feld nicht passt.

## Eigene Drohne

Grundlage ist die Zeichnung `drohne()` aus `02_design/visuals/brand-visuals.js` ohne Beschriftung (vom Vorgänger in Higgsfield hochgeladen, Medien ID `e8e1950a`). Daraus entstand das Referenzblatt, das zusammen mit der Zeichnung als Vorlage für alle sechs Szenen diente. Keine DJI Bilder als Vorlage, keine Logos, keine Schrift. Die Form bleibt über die Serie gut wiedererkennbar (Ring, vier Motoren auf dem Ring, Speichen, helle Scheibe, violette Marke). Kleine Streuung: Die Richtungsmarke ist als kurzer Bügel statt flacher Balken geraten.

Einsatz: art-direction.md 2.1 und 2.5 sehen in Fotos höchstens eine kleine Drohne vor (5 Prozent der Bildbreite). Die Serie ist Joels ausdrücklicher Wunsch und deshalb keinem Bildplatz zugeordnet. Vorschlag: Seite Technik (unter der Zeichnung), Ablauf, Social Media, Präsentationen. Immer mit Kennzeichnung und dem Satz „Eigene, vereinfachte Drohne. Zeigt nicht das eingesetzte Modell.“ (steht im Manifest unter `hinweis_bildunterschrift`).

## Nicht erzeugt

Alle Bildplätze mit Quelle „Code“ (Marken Visuals), „Foto Joel“ (Regionen, Über uns, Partner, Kontakt, Ablauf) und die Porträts. Dort bleiben die Marken Visuals oder Initialen stehen. (Stand erste Runde. In der zweiten Runde kamen dort Symbolbilder hinzu, siehe oben.)
