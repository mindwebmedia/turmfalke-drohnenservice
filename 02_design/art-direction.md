# Art Direction: Bilder und Marken Visuals

Stand: 03.12.2026, Design Agent. Für den Bild Agenten und den UI Agenten.
Gilt zusammen mit `design-system.md` (Farben, Bildrahmen, Kennzeichnung), `04_images/SLOTS.md` (Bildplätze, Maße) und `03_content/voice-guide.md` Abschnitt 9.4 (Wortlaut der Kennzeichnungen).

| Datei | Inhalt |
|---|---|
| `visuals/brand-visuals.js` | Referenzcode der Marken Visuals (SVG aus Code, ohne Abhängigkeiten, läuft im Browser und in Node) |
| `visuals/slot-map.json` | Zuordnung aller 71 Bildplätze: Quelle, Aufruf des Marken Visuals, Texte für den Plankopf, neue Alternativtexte |
| `preview/visuals/*.png` | jede Variante gerendert (1200 x 800), dazu die Paare für den Schieber (1280 x 800) |
| `scripts/build_slot_map.py` | erzeugt `slot-map.json` und die Tabelle in Abschnitt 5, prüft gegen `site/content/visuals.json` |
| `scripts/render_visuals.py` | rendert alle Varianten neu |

---

## 0. Kurzfassung

**Leitidee:** Ein ruhiger Punkt über dem Objekt. Darunter wird die Fläche zum Messbild. Jedes Bild der Marke ist ein Blick von oben: ruhig, genau, mit Legende.

**Die eine Regel: Daten kommen aus Code. Orte kommen aus der Kamera.**

| Was das Bild zeigt | Woher es kommt | Kennzeichnung |
|---|---|---|
| Wärmebild, Punktwolke, Plan, Karte, Bericht | immer aus Code, in unseren Farben und unserer Wärmebild Skala. **Nie mit KI.** | „Beispiel“ (mit Zahlen) oder „Grafik“ (ohne Zahlen) |
| Dach, Halle, Baustelle, Wiese, Landschaft | Foto. Solange es keine eigenen Aufnahmen gibt: KI Bild | „Symbolbild, mit KI erzeugt“ |
| Menschen mit Gesicht, Team, erkennbare Orte der Region, der eigene Einsatz | nur echte Fotos von Joel. Bis dahin steht das Marken Visual | „Foto“ mit Namen |

Warum so streng: Ein mit KI erzeugtes Wärmebild wäre eine erfundene Messung. Ein gezeichnetes Wärmebild mit dem Wort „Beispiel“ ist ehrlich und sieht auf jeder Seite gleich aus.

**Stand der 71 Bildplätze:** 33 bleiben Marken Visuals aus Code. 22 bekommen ein KI Foto. 14 warten auf echte Fotos von Joel. 2 sind Porträts.

**Aufgaben:**

* **Bild Agent:** 22 KI Fotos in der Reihenfolge aus Abschnitt 1.9, nach den Regeln aus Abschnitt 1 und 2. Dateiname ist der Name des Bildplatzes. In `site/content/visuals.json` das Feld `label` auf „Symbolbild, mit KI erzeugt“ setzen. Keine Wärmebilder, keine Karten, keine Berichte, keine Bildschirme mit Oberfläche erzeugen.
* **UI Agent:** `VisualPlaceholder.tsx` durch die Marken Visuals ersetzen, Zuordnung aus `visuals/slot-map.json`. Für Bildplätze mit Quelle „Code“ den Alternativtext aus `slot-map.json` nach `visuals.json` übernehmen. Bildrahmen und Plankopf nach `design-system.md` 8.16.

---

## 1. Fotografische Bildsprache für KI Bilder

### 1.1 Haltung

Jedes Foto sieht aus wie ein Bild aus einem Einsatz, nicht wie Werbung. Drei Fragen entscheiden über die Abnahme:

1. Könnte dieses Bild aus einem Inspektionsflug stammen?
2. Gibt es genau ein Objekt, um das es geht?
3. Bleibt das Bild ruhig, wenn es nur 360 Pixel breit ist?

### 1.2 Perspektive

| Sicht | Winkel | Einsatz | Regel |
|---|---|---|---|
| **Aufsicht** | senkrecht nach unten | Baustelle, Wiese, Feld, Modulfeld | wie ein Orthofoto. Kanten des Objekts liegen parallel zum Bildrand (höchstens 5 Grad gedreht) |
| **Steilblick** | 60 bis 75 Grad | Dach, Halle, Wohnanlage, Ortskern | Standard für Gebäude. Dachflächen und eine Fassadenkante sind sichtbar |
| **Schrägblick** | 35 bis 45 Grad | nur `hero-luftaufnahmen`, `hero-branchen`, `hero-einsatzgebiet` | Horizont liegt außerhalb des Bildes |
| **Nahsicht** | von oben, mit Tele | Details: Ziegel, Kaminanschluss | das Detail füllt das Bild |
| **Bodennähe** | Augenhöhe oder Tisch von oben | nur drei Bildplätze: Messmarke, Wärmebildkamera in der Hand, Schreibtisch des Planers | Ausnahme, weil das Motiv es verlangt |

* Kein Himmel, kein Horizont, keine Wolken. Der Himmel ist das Klischee der Branche.
* Das Objekt füllt 60 bis 80 Prozent des Bildes. Rundum bleibt ein Rand aus Umgebung.
* Die Bildmitte bleibt wichtig: Andere Seitenverhältnisse schneiden mittig zu.
* Keine Weitwinkelverzerrung, keine gekippte Kamera.

### 1.3 Licht

| Licht | Wofür | Beschreibung |
|---|---|---|
| **Bedeckt** (Standard) | Gebäude, Baustelle, Industrie | weiches Tageslicht, keine harten Schatten, Flächen gut lesbar |
| **Morgen** | Wiese, Feld, Landschaft, Dachdetails | tiefe Sonne von links oben, lange weiche Schatten, etwas Nebel in Senken |
| **Sonne am Vormittag** | PV Anlagen | klares Licht, kurze scharfe Schatten. PV Thermografie braucht Sonne, das Bild soll dazu passen |
| **Kalte Dämmerung** | Wohnhäuser im Zusammenhang mit Gebäudethermografie | blaue Stunde, Raureif. Gebäudethermografie findet an kalten Morgen statt |
| **Abend** | nur `hero-luftaufnahmen` | tiefe Sonne, Wärme zurückgenommen, kein oranger Himmel |

Nie: Sonnenuntergang als Motiv, Gegenlicht mit Blendflecken, Nacht, HDR Anmutung.

### 1.4 Farbstimmung

Die Fotos sollen neben Weiß, Ultraviolett und der Wärmebild Skala bestehen, ohne mit dem gelben Hauptbutton zu streiten.

* **Kühl und leicht gedämpft.** Schatten gehen ins Blauviolette, Lichter bleiben neutral. Sättigung etwa 10 bis 15 Prozent unter „natürlich“.
* **Farbträger im Bild:** Schiefergrau, Anthrazit, gedecktes Ziegelrot, Sandsteinrot, tiefes Grün von Mischwald, Grau von Blech und Dachbahn.
* **Kein Gelb als Blickfang.** Signalgelb gehört dem Button „Preis berechnen“. Also: keine blühenden Rapsfelder, keine gelben Bagger im Vordergrund, keine gelben Warnwesten groß im Bild. Baumaschinen in Weiß, Grau oder Rot. Kleine gelbe Dinge im Hintergrund sind kein Problem.
* **Kein Orange und Türkis** als Farblook, keine Vignette, kein Filmkorn als Effekt.
* Sicherung in der Oberfläche (UI Agent): Fotos im Bildrahmen bekommen `filter: saturate(0.92)`. Marken Visuals und spätere echte Wärmebilder bekommen keinen Filter.

### 1.5 Landschaft und Bauweise im Saarland und in Rheinland-Pfalz

Die Bilder sollen nach hier aussehen und nicht nach Kalifornien. Belegte Anker:

* **Bruchstein und Ziegeldach im Saarland.** Die Prämienhäuser der Bergleute im Saarrevier wurden in Bruchstein gemauert und mit Ziegeln gedeckt ([Wikipedia, Prämienhaus](https://de.wikipedia.org/wiki/Pr%C3%A4mienhaus)). Für Dörfer im Saarland heißt das: verputzte Häuser und Bruchstein, Satteldächer, Tonziegel.
* **Schiefer an Mosel und Eifel.** Moselschiefer ist die Handelsbezeichnung für Schiefer aus dem Raum Mayen, Polch, Müllenbach und Trier. Der Name kommt vom Transportweg über die Mosel, die Gruben liefern Dachschiefer ([Wikipedia, Moselschiefer](https://de.wikipedia.org/wiki/Moselschiefer)). Für Bilder aus Rheinland-Pfalz und dem nördlichen Saarland: dunkle Schieferdächer zwischen Ziegeldächern.
* **Buntsandstein und Mischwald in der Pfalz.** Den Pfälzerwald prägt Buntsandstein, 82 bis 90 Prozent seiner Fläche sind bewaldet, vor allem mit Buche, Kiefer und Eiche ([Wikipedia, Pfälzerwald](https://de.wikipedia.org/wiki/Pf%C3%A4lzerwald)). Für Landschaften: bewaldete Hügel, rötlicher Sandstein an Mauern und Sockeln.

Gestalterische Setzung (nicht belegt, sondern unsere Wahl für ein stimmiges Bild):

* Gewerbe: Hallen mit Trapezblech und heller Dachbahn, Lichtbänder, Ladehöfe. Keine Glaspaläste.
* Wohnen: freistehende Häuser und Reihen mit Satteldach, schmale Grundstücke mit Garten, Garagen. Keine Villen, keine Flachdach Bungalows im Stil amerikanischer Vororte.
* Landschaft: Hügel, Wiesen, Mais und Getreide, Hecken, Waldränder, an Mosel, Saar und Nahe auch Weinberge in Reihen.
* Straßen: schmal, mit Mittelstreifen oder ohne. Keine breiten Schnellstraßen, keine Palmen, keine Pools.

**Keine erkennbaren echten Orte.** Kein KI Bild zeigt die Saarschleife, die Porta Nigra, den Mainzer Dom, die Ludwigskirche, das Weltkulturerbe Völklinger Hütte oder ein anderes Wahrzeichen. Ein erfundenes Bild eines echten Orts wäre eine Täuschung. Die Seiten der Regionen bekommen deshalb gar kein KI Bild (Abschnitt 5).

### 1.6 Motive je Leistung

| Leistung | Bildplatz | Das Bild zeigt | Sicht | Licht | Quelle |
|---|---|---|---|---|---|
| PV Thermografie | `hero-pv-thermografie` | Modulfeld als Wärmebild, eine heiße Zelle mit Ringen, ein warmer Strang | Aufsicht | | Code |
| Dachinspektion | `hero-dachinspektion` | Ziegeldach mit First, Kamin und Dachfenster. Ein Ziegel nahe der Bildmitte ist verrutscht | Nahsicht oder Steilblick | Morgen | KI |
| Gebäudethermografie | `hero-gebaeudethermografie` | Dach eines Wohnhauses als Wärmebild: First, Dachfenster und Traufe sind wärmer | Aufsicht | | Code |
| Drohnenvermessung | `hero-drohnenvermessung` | Höhenlinien einer Halde, Schnitt von A nach B, Volumen | Aufsicht und Schnitt | | Code |
| 3D Modell | `hero-3d-modell` | Gewerbehalle als Punktwolke mit einem Maß | schräg von oben | | Code |
| Baudokumentation | `hero-baudokumentation` | Rohbau mit Bodenplatte, Kran, Baugrube und Lagerflächen | Aufsicht | bedeckt | KI |
| 3D Visualisierung | `hero-3d-visualisierung` | Wohnstraße aus der Luft. Auf einem freien Grundstück steht ein geplanter Baukörper als weißes Massenmodell | Steilblick | bedeckt | KI |
| Luftaufnahmen | `hero-luftaufnahmen` | Firmengelände eines Handwerksbetriebs: Halle mit Büro, Hof, Zufahrt, Bäume | Schrägblick | Abend | KI |
| Industrieinspektion | `hero-industrieinspektion` | Hallendach mit Lüftern, Rohrleitungen, Kabeltrassen, Lichtkuppeln und Wartungssteg | Steilblick | bedeckt | KI |
| Wild und Landwirtschaft | `hero-wild-und-landwirtschaft` | Hohe Wiese mit Fahrspuren, etwas Morgennebel, Waldrand an einer Seite. Sonst nichts | Aufsicht | Morgen | KI |

Abweichungen von den Motivideen in `SLOTS.md`, bewusst:

* **Keine Überblendung von Foto und Wärmebild in einem KI Bild.** Die Motivideen für PV, Gebäude und Wiese sahen das vor. Nach der einen Regel kommt das Wärmebild aus Code. Wo beides nebeneinander stehen soll, leistet das der Schieber mit einem Paar aus Code (Abschnitt 4.11).
* **Keine eingeblendeten Ausschnitte** (Industrie). Ein Ausschnitt im Bild ist Gestaltung und gehört in die Oberfläche.
* **Baudokumentation mit einem Bauzustand.** Zwei deckungsgleiche Zustände gelingen mit KI selten. Wenn das Werkzeug ein Bild gezielt verändern kann: zweiten Zustand aus dem ersten ableiten. Wenn die Kanten nicht deckungsgleich bleiben: nur ein Zustand.

### 1.7 Motive für Branchen, Übersichten und Ratgeber

| Bildplatz | Das Bild zeigt | Sicht | Licht |
|---|---|---|---|
| `hero-branchen` | Ortsrand: Wohnhäuser, zwei Hallen, eine kleine Baustelle und Felder treffen in einem Bild zusammen | Schrägblick | bedeckt |
| `hero-branche-solar` | Flachdach einer Halle mit langen Modulreihen. Zwei Monteure klein und von oben zwischen den Reihen | Steilblick | Sonne am Vormittag |
| `hero-branche-dachdecker` | Zwei Dachdecker auf einem Steildach, von oben und von hinten: eine Hälfte mit Lattung, Ziegelstapel, Gerüst an der Traufe | Steilblick | bedeckt |
| `hero-branche-bauunternehmen` | Größere Baustelle mit zwei Kränen, Baugrube, Containern | Aufsicht | bedeckt |
| `hero-branche-architekten` | Schreibtisch von oben: Lageplan aus Papier mit Linien ohne lesbare Schrift, Maßstab, Stift, Laptop. Der Bildschirm zeigt nur ein weißes Gebäudemodell auf dunklem Grund, keine Bedienelemente | Tisch von oben | Fensterlicht |
| `hero-branche-hausverwaltung` | Wohnanlage aus vier Häusern mit Satteldach, Höfe, Stellplätze, Bäume | Steilblick | bedeckt |
| `hero-branche-industrie` | Gewerbegebiet mit mehreren großen Hallendächern, einige mit PV, dazwischen Straßen und Parkflächen | Steilblick | bedeckt |
| `hero-branche-landwirtschaft-jagd` | Feldrand im ersten Licht: Wiese, Hochsitz aus Holz am Waldrand, ein Streifen Mais, etwas Nebel | Steilblick | Morgen |
| `hero-branche-kommunen` | Ortskern einer kleinen Stadt: Rathaus, Schule mit Hof, Sporthalle mit Flachdach, Parkplatz. Kein Wahrzeichen | Steilblick | bedeckt |
| `hero-branche-versicherungen` | Ziegeldach nach einem Sturm: eine Stelle mit fehlenden und gebrochenen Ziegeln, Lattung sichtbar, graue Plane über einem Teil | Steilblick | bedeckt |
| `hero-einsatzgebiet` | Weites Hügelland mit Wald, Feldern, einem kleinen Dorf und einer Landstraße, aus großer Höhe | Schrägblick | Morgen |
| `hero-ratgeber-drohnenvermessung-genauigkeit-kosten` | Messmarke (Quadrat mit schwarz weißem Schachmuster) auf Schotter, scharf. Dahinter unscharf ein Baugrundstück mit Pflöcken | Bodennähe | bedeckt |
| `hero-ratgeber-waermebildkamera-leihen-oder-beauftragen` | Eine Hand hält eine handliche Wärmebildkamera vor eine verputzte Hausfassade. Das Gerät ist ein schlichter mattgrauer Körper von hinten, der Bildschirm ist nicht zu sehen | Bodennähe | kalte Dämmerung |
| `hero-ratgeber-kitzrettung-drohne-ablauf` | Hohe Wiese im ersten Licht mit langen Schatten. Am Feldrand steht ein Traktor mit Mähwerk, in gedecktem Rot oder Grün | Steilblick | Morgen |
| `detail-dach-schaden` | Kaminanschluss an einem Ziegeldach: die Bleiverwahrung hat einen Riss und steht an einer Ecke ab | Nahsicht | bedeckt |
| `detail-baustelle-vergleich` | Zwei Luftbilder derselben Baustelle im Abstand von vier Wochen. Nur liefern, wenn sie deckungsgleich gelingen | Aufsicht | bedeckt |

Menschen: nur klein, von oben oder von hinten, in Arbeitskleidung ohne Aufschrift. Nie ein Gesicht, nie ein Blick in die Kamera.

### 1.8 Do und Don't

| Do | Don't |
|---|---|
| Blick von oben, ein Objekt, ruhiger Rand | Himmel, Horizont, Wolken, Sonnenuntergang |
| weiches oder tiefes Licht, gedeckte Farben | HDR, starke Sättigung, Blendflecken, Farblook in Orange und Türkis |
| Dächer, Hallen und Landschaft wie in der Region | Vororte in amerikanischer Art, Glasfassaden, Palmen, Pools |
| leere Flächen ohne Schrift | Firmenschilder, Kennzeichen, Hausnummern, Logos, Kundenlogos, Siegel |
| Menschen klein, von hinten oder von oben | Gesichter, Porträts, gestellte Teams, Handschlag |
| Szene ohne Drohne (die Kamera ist die Drohne) | Drohne als Motiv, Drohne vor Himmel, jede Ähnlichkeit mit einem echten Produkt |
| Schäden schlicht und glaubhaft (ein Ziegel, ein Riss) | Drama: Feuer, Rauch, Unwetter, Einsturz |
| gerade Kanten, plausible Bauteile | verbogene Firstlinien, verschmolzene Ziegel, Modulreihen, die ineinanderlaufen |
| Maschinen in Weiß, Grau, Rot | Gelb als Blickfang, blühender Raps |
| | Wärmebilder, Karten, Pläne, Berichte, Bildschirme mit Oberfläche aus KI |
| | erkennbare echte Orte und Wahrzeichen |

### 1.9 Reihenfolge und Abnahme

Reihenfolge nach dem Rang aus `SLOTS.md` (kleiner Rang kommt früher in die Vorschau). Die ersten sechs zuerst, sie stehen im ersten Bildschirm von Leistungsseiten:

1. `hero-dachinspektion`
2. `hero-baudokumentation`
3. `hero-3d-visualisierung`
4. `hero-luftaufnahmen`
5. `hero-industrieinspektion`
6. `hero-wild-und-landwirtschaft`
7. `hero-branchen`
8. `hero-branche-solar`, `-dachdecker`, `-bauunternehmen`, `-architekten`, `-hausverwaltung`, `-industrie`, `-landwirtschaft-jagd`, `-kommunen`, `-versicherungen`
9. `hero-einsatzgebiet`
10. `hero-ratgeber-drohnenvermessung-genauigkeit-kosten`, `hero-ratgeber-waermebildkamera-leihen-oder-beauftragen`, `hero-ratgeber-kitzrettung-drohne-ablauf`
11. nur wenn Budget bleibt: `detail-dach-schaden`, `detail-baustelle-vergleich` (beide heute auf keiner Seite verwendet)

Kein Budget für: alle Bildplätze mit Quelle „Code“ oder „Foto Joel“ in Abschnitt 5.

Abnahme je Bild. Ein Nein heißt neu erzeugen oder weglassen (dann bleibt das Marken Visual stehen):

| Prüfpunkt | |
|---|---|
| Keine Schrift, keine Ziffern, keine Logos, keine Schilder, keine Kennzeichen | |
| Kein Gesicht, keine Person im Vordergrund | |
| Keine Drohne oder nur die eigene nach Abschnitt 2 | |
| Kein Himmel, kein Horizont | |
| Geometrie stimmt: Kanten gerade, Ziegel und Module einzeln erkennbar, keine doppelten Bauteile | |
| Kein Gelb als Blickfang, Farben gedeckt und kühl | |
| Kein erkennbarer echter Ort | |
| Das Motiv passt zum Alternativtext in `visuals.json` (sonst den Text dort anpassen) | |
| Datei: Name des Bildplatzes, WebP, Maße nach `SLOTS.md`, unter 300 KB | |
| `label` in `visuals.json` gesetzt: „Symbolbild, mit KI erzeugt“ | |

### 1.10 Englische Prompt Bausteine

Ein Prompt entsteht aus fünf Teilen: **Grundton + Motiv + Sicht + Licht + Ort**, danach der Block **Vermeiden**. Die Bausteine sind ganze Sätze und lassen sich ohne Umbau aneinanderhängen. Seitenverhältnis und Größe stehen in `SLOTS.md` (meist 3:2, 1800 x 1200).

**Grundton (immer):**

```text
Photorealistic aerial photograph taken by a camera drone. Calm, documentary and precise, like a frame from an inspection flight. Natural colors with a cool, slightly muted grade. Everything in sharp focus. Small-town and rural southwest Germany.
```

**Sicht (einen wählen):**

```text
[AUFSICHT]   Seen straight down from above at 90 degrees, like an orthophoto. Edges of the subject run parallel to the image borders.
[STEILBLICK] Steep view from above at about 70 degrees. Roof surfaces and one facade edge are visible.
[SCHRAEG]    Oblique aerial view at about 40 degrees. The horizon stays outside the frame.
[NAHSICHT]   Telephoto close-up from above. The detail fills the frame.
[BODEN]      Close-up at eye level with shallow depth of field and a quiet background.
[TISCH]      A desk seen from directly above, objects neatly arranged.
```

**Licht (einen wählen):**

```text
[BEDECKT]    Soft overcast daylight without hard shadows.
[MORGEN]     Early morning with low sun from the upper left, long soft shadows and a little mist in low ground.
[SONNE]      Clear mid-morning sun with short, crisp shadows.
[DAEMMERUNG] Cold winter dawn in the blue hour, frost on roofs and lawns.
[ABEND]      Low evening sun with long shadows, warmth held back, no orange sky.
```

**Ort (einen wählen, wenn Umgebung zu sehen ist):**

```text
[DORF]       A village in Saarland: plastered and quarry-stone houses with gable roofs, clay tiles in red-brown and anthracite, a few slate roofs, narrow plots with gardens, wooded hills around.
[GEWERBE]    A commercial area: halls with trapezoidal sheet metal and light grey membrane roofs, skylight strips, loading yards, vans and trucks without lettering.
[PFALZ]      Rhineland-Palatinate: vineyard rows on a slope, walls of red sandstone, mixed forest of beech, oak and pine.
[FELD]       Meadows, maize and grain fields with hedges and forest edges. No rapeseed in bloom.
```

**Vermeiden (immer, als letzter Absatz oder als negativer Prompt):**

```text
No text, no letters, no numbers, no logos, no signs, no license plates, no watermark. No sky and no horizon in the frame. No people in the foreground and no recognizable faces. No drone visible. No lens flare, no HDR look, no heavy saturation, no teal and orange grading, no vignette, no fisheye distortion. No yellow objects as eye-catchers. No landmarks and no recognizable real places. Straight edges and plausible construction: no warped roof lines, no melted tiles, no merged solar modules.
```

**Motiv je Bildplatz (ein Absatz, steht nach dem Grundton):**

```text
hero-dachinspektion [NAHSICHT oder STEILBLICK] [MORGEN] [DORF]
A clay tile gable roof of a detached house with ridge, a brick chimney with lead flashing and one roof window. One tile near the center has slipped out of line and leaves a narrow dark gap. A gutter runs along the lower edge.

hero-baudokumentation [AUFSICHT] [BEDECKT]
A construction site of an apartment building in shell state: a concrete floor slab with wall outlines, one tower crane, the edge of the excavation pit, stacked formwork and rebar, one site container, tire tracks in the soil. Machines in white, grey or red.

hero-3d-visualisierung [STEILBLICK] [BEDECKT] [DORF]
A residential street with houses and gardens. On one empty plot stands a planned house as a clean white architectural massing model without textures. It is clearly a model and casts a soft shadow.

hero-luftaufnahmen [SCHRAEG] [ABEND] [GEWERBE]
The premises of a medium-sized craft business: a hall with an office annex, a paved yard, parking spaces, an access road and a row of trees along the edge. No company lettering anywhere.

hero-industrieinspektion [STEILBLICK] [BEDECKT]
The roof of an industrial hall with ventilation units, pipe runs, cable trays, skylight domes and a narrow maintenance walkway. Grey sheet metal and bitumen surfaces.

hero-wild-und-landwirtschaft [AUFSICHT] [MORGEN] [FELD]
A tall uncut meadow with soft tractor tracks and light morning mist. A forest edge runs along one side. Nothing else in the field.

hero-branchen [SCHRAEG] [BEDECKT] [DORF]
The edge of a small town where detached houses with gardens, two halls, a small construction site and fields meet in one frame.

hero-branche-solar [STEILBLICK] [SONNE] [GEWERBE]
The flat roof of a hall with long rows of solar modules. Two installers in plain work clothes, seen small and from above, stand between the rows.

hero-branche-dachdecker [STEILBLICK] [BEDECKT] [DORF]
Two roofers at work on a pitched roof, seen from above and from behind. One half of the roof shows bare battens, the other half new clay tiles. Stacks of tiles, a roof ladder and scaffolding along the eaves.

hero-branche-bauunternehmen [AUFSICHT] [BEDECKT]
A larger construction site with two tower cranes, a deep excavation pit with shoring, site containers in a row and material stores. Machines in white, grey or red.

hero-branche-architekten [TISCH]
Soft window light from the left. A large paper site plan with fine drawn lines but no readable text, a scale ruler, a pencil and an open laptop. The laptop screen shows only a simple white 3D model of a building on a dark background, with no interface elements.

hero-branche-hausverwaltung [STEILBLICK] [BEDECKT] [DORF]
A residential complex of four apartment houses with gable roofs, courtyards between them, a parking area and mature trees.

hero-branche-industrie [STEILBLICK] [BEDECKT] [GEWERBE]
A commercial area with several large hall roofs, some of them covered with solar modules, with roads and parking areas in between.

hero-branche-landwirtschaft-jagd [STEILBLICK] [MORGEN] [FELD]
A field edge at first light: a meadow, a wooden raised hide at the forest edge and a strip of maize.

hero-branche-kommunen [STEILBLICK] [BEDECKT] [DORF]
The center of a small town: a town hall, a school with its schoolyard, a sports hall with a flat roof and a parking area. An ordinary place without landmarks.

hero-branche-versicherungen [STEILBLICK] [BEDECKT] [DORF]
A pitched tile roof after a storm: one patch with missing and broken tiles and visible battens. A grey tarpaulin, weighted with wooden battens, covers part of the damage.

hero-einsatzgebiet [SCHRAEG] [MORGEN] [FELD]
Wide rolling hill country seen from high altitude: forest, fields, one small village and a winding country road.

hero-ratgeber-drohnenvermessung-genauigkeit-kosten [BODEN] [BEDECKT]
A square ground control target with a black and white checker pattern lies on gravel, in sharp focus. Behind it, out of focus, an open building plot with wooden survey stakes.

hero-ratgeber-waermebildkamera-leihen-oder-beauftragen [BODEN] [DAEMMERUNG]
A hand holds a compact handheld thermal camera toward the plastered facade of a house. The device is a plain matte dark grey body seen from behind. Its screen is not visible and it carries no markings.

hero-ratgeber-kitzrettung-drohne-ablauf [STEILBLICK] [MORGEN] [FELD]
A tall meadow at first light with long shadows. At the edge of the field a tractor with a mounted mower stands still. The tractor is muted red or green.

detail-dach-schaden [NAHSICHT] [BEDECKT]
The joint between a brick chimney and a clay tile roof. The lead flashing has a visible crack and has lifted at one corner.
```

**Beispiel für einen ganzen Prompt** (`hero-dachinspektion`):

```text
Photorealistic aerial photograph taken by a camera drone. Calm, documentary and precise, like a frame from an inspection flight. Natural colors with a cool, slightly muted grade. Everything in sharp focus. Small-town and rural southwest Germany. A clay tile gable roof of a detached house with ridge, a brick chimney with lead flashing and one roof window. One tile near the center has slipped out of line and leaves a narrow dark gap. A gutter runs along the lower edge. Steep view from above at about 70 degrees. Roof surfaces and one facade edge are visible. Early morning with low sun from the upper left, long soft shadows and a little mist in low ground. A village in Saarland: plastered and quarry-stone houses with gable roofs, clay tiles in red-brown and anthracite, a few slate roofs, narrow plots with gardens, wooded hills around.

No text, no letters, no numbers, no logos, no signs, no license plates, no watermark. No sky and no horizon in the frame. No people in the foreground and no recognizable faces. No drone visible. No lens flare, no HDR look, no heavy saturation, no teal and orange grading, no vignette, no fisheye distortion. No yellow objects as eye-catchers. No landmarks and no recognizable real places. Straight edges and plausible construction: no warped roof lines, no melted tiles, no merged solar modules.
```

---

## 2. Die eigene Drohne („Ringrahmen“)

### 2.1 Grundsatz

**Die beste Drohne im Bild ist keine.** Der Blick von oben ist schon die Drohne. Das Briefing verlangt Ergebnisse statt Gerät, und jedes gezeigte Gerät lädt zum Vergleich mit einem Produkt ein.

Wo doch eine Drohne zu sehen sein soll (Technik, Ablauf, einzelne Symbolbilder), ist es immer dieselbe eigene Form. Sie folgt der Leitidee: ein Punkt in einem Ring.

Referenz: `visuals/brand-visuals.js`, Funktion `drohne()`. Gerendert: `preview/visuals/09-drohne-hell.png` und `09-drohne-nacht.png`.

### 2.2 Form

Alle Maße beziehen sich auf den Durchmesser D des Rings (im Bild wirkt das Gerät wie 50 bis 70 cm).

| Teil | Form | Maß |
|---|---|---|
| **Rahmen** | ein dünner, geschlossener Kreisring. Er läuft durch die vier Motorträger | Durchmesser D, Rohrstärke 0,035 D |
| **Rotoren** | vier, mit je drei Blättern. Mitte genau auf dem Ring, bei 45, 135, 225 und 315 Grad | Durchmesser 0,36 D. Spannweite des Geräts also 1,36 D |
| **Körper** | runde flache Scheibe in der Mitte | Durchmesser 0,26 D, Höhe 0,10 D |
| **Speichen** | vier gerade Stege vom Körper zu den Motorträgern | Stärke 0,035 D |
| **Sensorkuppel** | Halbkugel unten in der Mitte, mit einem schmalen Ring am Ansatz | Durchmesser 0,14 D |
| **Beine** | vier kurze gerade Stützen unter den Motorträgern | Länge 0,16 D |
| **Richtungsmarke** | ein kurzer Balken vorn auf dem Ring | Länge 0,13 D |

### 2.3 Farbe und Material

* Rahmen, Speichen, Motorträger, Beine: mattes dunkles Violettgrau (Nachtviolett `#171234`).
* Körper: mattes Hellgrau (`#D9D6E9`).
* Ring an der Sensorkuppel und Richtungsmarke: Ultraviolett (`#7552DB`).
* Rotorblätter: dunkel, im Flug als blasse Scheibe.
* Alles matt. Kein Glanz, kein Chrom, kein sichtbares Carbongewebe.

### 2.4 Ausdrücklich nicht

Kein Merkmal, an dem man ein Produkt eines echten Herstellers erkennen könnte. Das Gerät im Einsatz ist eine DJI Matrice 5T. Deren Produktdesign wird nicht nachgebaut (Briefing Abschnitt 2 und 3).

* keine klappbaren Arme mit Gelenk, keine Arme in X Form ohne Ring
* kein kantiger Rumpf, kein Akku als Block obenauf
* keine Kamera an einem Schwenkarm vorn unter der Nase, kein Kamerakopf mit mehreren Linsen nebeneinander
* keine Sensoraugen an der Front, kein „Gesicht“
* keine Landekufen, keine hohen Landebeine
* kein Käfig um das ganze Gerät, keine Ringe um jeden einzelnen Rotor
* keine Antennen, keine Leuchten, keine Lichtstreifen
* kein Weiß mit Glanz, kein Orange, kein Rot als Akzent
* keine Logos, kein Text, keine Ziffern, keine Aufkleber

Geprüft ist die Unverwechselbarkeit nicht. Ein Abgleich mit eingetragenen Designs steht in `FAKTEN_OFFEN.md`.

### 2.5 Einsatz

| Wo | Wie |
|---|---|
| Seite Technik (`hero-technik`) | die Zeichnung aus Code. Plankopf: Art „Grafik“, Motiv „Drohne, vereinfacht. Zeigt nicht das eingesetzte Modell“ |
| KI Fotos | im Regelfall keine Drohne (Block „Vermeiden“ enthält „No drone visible“) |
| KI Foto mit Drohne, nur wenn das Motiv es verlangt | höchstens 5 Prozent der Bildbreite, nie in der Bildmitte, nie vor Himmel. Die Zeichnung `preview/visuals/09-drohne-hell.png` als Bildreferenz mitgeben. Erkennt man die Form nicht eindeutig wieder: Bild ohne Drohne nehmen |
| Icon | das Icon `drone` aus dem Icon Set steht nur auf der Seite Technik. Die eigene Drohne ist kein Icon und kein Logo |

Prompt Baustein, falls eine Drohne im Bild sein muss (ersetzt „No drone visible“):

```text
One small quadcopter far away, seen from above: a thin circular ring frame passes through four rotor mounts, a round flat body sits in the center, four straight spokes connect body and ring. Matte dark violet grey with a light grey body. No lights, no markings, no camera arm at the front. It takes up less than five percent of the image width.
```

Empfehlung für später: Die Form einmal als 3D Modell bauen und alle Bilder mit Drohne daraus rendern. KI hält eine eigene Form nicht verlässlich über mehrere Bilder.

---

## 3. Wärmebilder: nur als gekennzeichnetes Beispiel

1. **Jedes Wärmebild auf der Website ist bis zum ersten echten Auftrag eine Zeichnung aus Code** (Modulraster und Dachaufsicht im Ton Nacht). Kein Wärmebild aus KI, kein Foto mit Farbfilter.
2. **Kennzeichnung immer sichtbar:** im Plankopf Art „Beispiel“ und Sicht „Wärmebild“. Im Block `viewer` und `examples` das Feld `badge` („Beispiel“) und die Bildunterschrift wörtlich: „Beispiel zur Veranschaulichung. Kein Kundenprojekt.“
3. **Zahlen sind Beispielwerte.** Die Skala im Bild („20 °C“ bis „65 °C“) und Werte wie „+18 K“ stehen nur dort, wo das Wort „Beispielwerte“ im Plankopf steht (Feld Motiv). Kleine Bilder ohne Plankopf zeigen keine Zahlen (`labels: false`).
4. **Die Skala ist immer dieselbe:** die fünf Stufen `--ds-color-thermal-1` bis `-5`, in OKLab gemischt (Funktion `makeThermal`). Keine Regenbogenskala. Das heiße Ende ist Glutweiß, kein Gelb.
5. **Auffälligkeiten sind schlicht und fachlich plausibel:** eine wärmere Zelle, ein gleichmäßig wärmerer Strang, ein warmer Streifen an einem Modul (PV). First, Dachfenster, Traufe (Gebäude). Keine Aussage über Ursache oder Verlust im Bild. Das steht im Text und ist dort vorsichtig formuliert (Leitfaden für Texte 9.5).
6. **Paare für den Schieber** kommen aus demselben Aufruf (Abschnitt 4.11). Die Seite im sichtbaren Licht ist ebenfalls gezeichnet. Solange das so ist, passt die Beschriftung „Foto“ im Feld `visibleLabel` nicht. Vorschlag an die Copy Agenten: „Sichtbares Licht“. Steht in `FAKTEN_OFFEN.md`.
7. **Später, mit echten Aufnahmen:** Echte Wärmebilder behalten die Palette der Auswertung. Sie tragen Art „Foto“, Sicht „Wärmebild“ und im vierten Feld das Datum der Aufnahme. Gezeigt werden sie nur mit schriftlicher Zustimmung des Kunden, ohne Adresse und ohne erkennbare Firma.

---

## 4. Marken Visuals aus Code

### 4.1 Grundregeln

* **Wo sie stehen:** auf jedem Bildplatz ohne Datei (`site/public/images/<name>.webp` fehlt) und dauerhaft auf allen Bildplätzen mit Quelle „Code“.
* **Form:** SVG mit `viewBox="0 0 600 400"` (3:2) und `preserveAspectRatio="xMidYMid slice"`. Andere Verhältnisse schneiden mittig zu. Alles Wichtige liegt deshalb zwischen x 60 und 540, y 50 und 350.
* **Zwei Töne:** `tone: 'hell'` (Grund Papierviolett `#F4F3FB`, Linien Ultraviolett) und `tone: 'nacht'` (Grund Nachtviolett `#171234`, Linien Flieder, Daten in der Wärmebild Skala).
* **Rund ist nur der Punkt und sein Ring.** Jedes Visual hat genau einen ruhigen Punkt: Gipfel, heiße Zelle, Standort über der Halle, Startpunkt, Basis Ottweiler.
* **Signalgelb kommt in keinem Visual vor.** Die Prüfung in Abschnitt 4.13 sucht danach.
* **Gleicher `seed`, gleiches Bild.** Der seed ist der Name des Bildplatzes, wenn nichts anderes angegeben ist. So bekommt jede Seite ihr eigenes Bild, und es bleibt bei jedem Bau gleich.
* **Schrift im Bild:** Sofia Sans Condensed, 12 bis 15 Einheiten, Gewicht 600 oder 700. Jede Beschriftung trägt die Klasse `tf-l`. Ist der Bildrahmen schmaler als 26rem (416 px), blendet CSS sie aus (`@container (max-width: 26rem) { .tf-l { display: none } }`). Mit `labels: false` entstehen sie gar nicht.
* **Zugänglichkeit:** Jedes SVG trägt `role="img"` und einen Namen („Grafik: …“ oder „Beispiel: …“). Der Alternativtext der Website kommt aus `visuals.json`. Als reiner Schmuck (Abschlussblock): `aria-hidden="true"` am Behälter.
* **Erzeugen zur Bauzeit.** Die Funktionen liefern Text. Die Website erzeugt die SVG beim Bau und bindet sie statisch ein. Im ersten Bildschirm läuft dafür kein Skript im Browser.
* **Größe:** 2 bis 26 KB je SVG, Drei Sichten 72 KB.

Aufruf:

```js
const V = require('./visuals/brand-visuals.js');   // im Browser: window.TurmfalkeVisuals
const svg = V.modulraster({ seed: 'hero-pv-thermografie', mode: 'thermal', rings: true, legende: true });
```

Optionen, die alle Funktionen verstehen:

| Option | Werte | Wirkung |
|---|---|---|
| `seed` | Text oder Zahl | bestimmt alle Zufallswerte. Text wird gehasht (`V.hash`) |
| `tone` | `'hell'` (Standard), `'nacht'` | Farbwelt |
| `labels` | `false` | keine Beschriftung, keine Maßzahlen |
| `marken` | `false` | keine nummerierten Befundpunkte (für den Viewer, der eigene zeichnet) |
| `ausschnitt` | `[x, y, Breite, Höhe]` | zeigt nur diesen Teil der Zeichenfläche (für Details) |
| `palette` | Objekt | überschreibt Farben aus `V.PAL` |
| `className` | Text | Klasse am `svg` |

### 4.2 Variante 1: Höhenlinien (`hoehenlinien`)

**Zweck:** das ruhigste Visual. Schmuck im Abschlussblock, Grund für das Vorschaubild beim Teilen, Platzhalter für Landschaft.
**Aufbau:** Ein Gelände aus fünf weichen Hügeln (Gaußglocken). Vier liegen zufällig im Feld x 80 bis 520, y 60 bis 340, der fünfte ist der Hauptgipfel bei x 330 bis 420, y 150 bis 210. Dazu ein leichtes Gefälle nach links. Höhenwerte auf einem Raster mit 12,5 Einheiten Weite, daraus 13 Höhenlinien mit Marching Squares, verbunden und mit quadratischen Kurven geglättet.
**Linien:** jede vierte ist eine Zähllinie (1,6 stark, volle Farbe), die anderen fein (1 stark, 50 Prozent Deckkraft, im Ton Nacht 38 Prozent).
**Beschriftung:** Höhenzahl auf jeder Zähllinie, an ihrer flachsten Stelle, mit Grundfarbe hinterlegt. Am Gipfel der Punkt mit Ring und eine Höhe mit einer Nachkommastelle.
**Optionen:** `punkt: false` lässt den Punkt weg.
**Wichtig:** Die Höhen sind frei erfunden. Auf Seiten mit Ortsbezug nur mit `labels: false`, im Plankopf steht „Höhenlinien, kein Kartenausschnitt“.

### 4.3 Variante 2: Modulraster (`modulraster`)

**Zweck:** die PV Anlage von oben. Wichtigstes Messbild der Marke.
**Aufbau:** Hallendach als Rechteck x 40 bis 560, y 40 bis 360, Firstlinie bei y 200. Zwei Modulfelder (A oben ab y 62, B unten ab y 212) mit je 18 mal 3 Modulen. Ein Modul misst 24 mal 40, der Abstand 3. Drei Plätze sind Lichtkuppeln statt Module (Spalte 6 und 13 in Feld A, Reihe 2, und Spalte 9 in Feld B, Reihe 1).

| `mode` | Darstellung | Ton |
|---|---|---|
| `'plan'` | Umrisszeichnung: Module mit feiner Linie und Mittelstrich, Dach weiß | hell |
| `'luftbild'` | sichtbares Licht: dunkle Module mit feinem Zellraster auf heller Dachbahn mit Nähten. Alle Module sehen gleich aus | hell |
| `'thermal'` | Wärmebild: jedes Modul in der Skala bei 0,27 mit leichtem Rauschen. Dach bei 0,07 | nacht |
| `'points'` | jedes Modul als 3 mal 5 Messpunkte (nur in Variante 8 verwendet) | hell |

**Auffälligkeiten im Wärmebild (Standard):**

1. **Heiße Zelle** in Feld A, Reihe 1, Spalte 14 (Option `hotCol` verschiebt die Spalte): Quadrat 12 mal 12 in Skala 1,0 mit weichem Glühen (Radius 36).
2. **Warmer Strang:** sechs Module nebeneinander in Feld B, Reihe 3, bei Skala 0,47.
3. **Warmer Streifen** (Bypassdiode): das linke Drittel eines Moduls in Feld A, Reihe 3, bei Skala 0,70.

**Optionen:**

* `rings: true`: drei Ellipsen um die heiße Zelle, aus der Mitte gerückt (Halbachsen 40 mal 34, 70 mal 58, 106 mal 86), weiß mit 85, 55 und 30 Prozent Deckkraft. Sie tragen die Klasse `tf-ring` und `pathLength="1"`. Das ist der eine bewegte Moment der Website (Abschnitt 4.12). Dazu die Beschriftung „+18 K“.
* `legende: true`: Skala unten rechts mit „20 °C“ und „65 °C“.
* `befunde: [{ x, y, art }]` mit `ratio`: legt die Auffälligkeiten dorthin, wo der Viewer seine Markierungen zeichnet. `x` und `y` in Prozent des sichtbaren Bildes, `art` ist `'zelle'`, `'strang'` oder `'diode'`, `ratio` ist Breite durch Höhe des Bildplatzes (16:10 ist 1.6). Es erscheinen nur die genannten Auffälligkeiten. Die Funktion `V.zelleBei(x, y, ratio)` liefert das Modul, das einem Punkt am nächsten liegt.

**Markierungen:** nummerierte Punkte (Radius 11) neben jeder Auffälligkeit, nie darauf. Weiß im Wärmebild, Ultraviolett im Plan.

### 4.4 Variante 3: Punktwolke (`punktwolke`)

**Zweck:** das 3D Ergebnis. Standbild des Viewers, erster Bildschirm für 3D Modell.
**Aufbau:** eine Gewerbehalle aus Punkten in fester Schrägsicht (um 38 Grad gedreht, 52 Grad geneigt, Maßstab 6,9 Einheiten je Meter).

| Teil | Maße in Metern |
|---|---|
| Halle | Grundfläche 44 mal 24, Traufe 8 hoch, Satteldach mit First 11 hoch längs der Halle |
| Anbau | 14 mal 14, 5 hoch, Flachdach, an der Stirnseite |
| Boden | rund 900 Punkte, nach außen dünner |
| Bäume | fünf Kugeln aus je 46 Punkten, 2,5 bis 7,5 hoch |

Punktabstand 1,15 m auf dem Dach, 1,5 m an den Wänden. Sichtbar sind nur Wände, die zur Kamera zeigen. Die Punkte fallen nach Höhe in fünf Stufen, jede mit eigener Farbe, Größe und Deckkraft (unten blass und klein, oben kräftig und groß).
**Der Punkt:** steht 30 m über der Halle, mit gestrichelter Lotlinie zum First.
**Beschriftung:** Maßlinie an der Längsseite mit „44,0 m“.
**Für den drehbaren Viewer** siehe Abschnitt 4.12 (dieselbe Halle als Szene `halle`).

### 4.5 Variante 4: Dachaufsicht (`dachaufsicht`)

**Zweck:** das Wohnhaus von oben. Plan für Dachinspektion und Aufmaß, Wärmebild für Gebäudethermografie.
**Aufbau:** Satteldach als Rechteck x 120 bis 480, y 90 bis 290, First bei y 190. Quergiebel unten in der Mitte (Fünfeck 250,290 bis 310,235 bis 370,290 bis 370,350 bis 250,350). Ein kleines Dachfenster oben rechts (398,150, Seite 18), zwei Dachflächenfenster unten links (je 30 mal 40). Ziegelreihen als feine Linien alle 10 Einheiten.

| Darstellung | Aufruf | Inhalt |
|---|---|---|
| **Plan** | `tone: 'hell'` | Umrisse in Ultraviolett, Maßlinien „14,40 m“ und „8,00 m“, Nordpfeil, drei Prüfpunkte |
| **Sichtbares Licht** | `tone: 'hell', mode: 'luftbild'` | Schieferdach: obere Fläche hell (`#8582A0`), untere im Schatten (`#625F7E`), Fenster hell. Keine Maße |
| **Wärmebild** | `tone: 'nacht'` | Dachflächen bei Skala 0,20 und 0,25. Warm: der First (Linie bei 0,90 mit Glühen), das kleine Dachfenster (0,95), die Rahmen der zwei Dachflächenfenster (0,78), eine Stelle an der Traufe links (0,58). Mit `legende: true` die Skala „2 °C“ bis „14 °C“ |

**Markierungen:** 1 am First, 2 am Dachfenster, 3 an der Traufe.

### 4.6 Variante 5: Flugraster (`flugraster`)

**Zweck:** zeigt die Arbeit: ein Grundstück wird in Bahnen abgeflogen. Für Baudokumentation, Ablauf, Regeln.
**Aufbau:** Grundstück als Fünfeck (92,300 bis 138,92 bis 428,62 bis 522,172 bis 470,332), Grenze als Strichpunktlinie. Darin zwei Gebäudeumrisse und ein gestrichelter Weg. Die Flugbahn läuft in sieben Bahnen mit 36 Einheiten Abstand, um 7 Grad gedreht, als ein durchgehender Linienzug mit Wenden außerhalb der Grenze. Alle 40 Einheiten ein Aufnahmepunkt. Um jeden Punkt die Fläche eines Bildes als blasses Rechteck (60 mal 46), auf das Grundstück beschnitten.
**Der Punkt:** der Start, mit Ring und dem Wort „Start“.
**Option `feld: true`:** statt der Gebäude ein Feld mit Saatreihen und einer unregelmäßigen, schraffierten Schadfläche mit Flächenangabe („0,84 ha“). Für Wildschaden.

### 4.7 Variante 6: Geländeschnitt (`gelaendeschnitt`)

**Zweck:** das Messergebnis der Vermessung: Höhenlinien, Schnitt, Volumen.
**Aufbau:** oben die Aufsicht: eine Halde aus zwei Hügeln (Mitte 290,128 und 430,150) mit acht Höhenlinien. Eine Schnittlinie A nach B als Strichpunktlinie bei y 128, Endpunkte als Kreise mit Buchstaben. Unten der Schnitt: das Profil entlang der Linie als gefüllte Fläche über einer Grundlinie bei y 362, Überhöhung 92 Einheiten. Gestrichelte Lote verbinden Aufsicht und Schnitt.
**Der Punkt:** der höchste Punkt, in der Aufsicht.
**Beschriftung:** Höhe „6,20 m“ am Gipfel des Profils, rechts „1.240 m³“ in Schriftgröße 20 mit dem Wort „Volumen“. Alle Werte sind Beispielwerte.

### 4.8 Variante 7: Einsatzgebiet (`einsatzgebiet`)

**Zweck:** die Karte ohne Kartendienst. Ersetzt `einsatzgebiet-karte` und steht auf den Seiten der Regionen.
**Aufbau:** Ottweiler als Punkt mit Ring bei 236,236. Drei Kreise für 50, 100 und 150 km Luftlinie (Maßstab 2,2 Einheiten je km): der erste durchgezogen, der zweite gestrichelt, der dritte gepunktet, jeder mit seiner Zahl auf der Linie. Acht Kernorte als kleine Punkte mit Namen, gesetzt nach Koordinaten in einfacher Projektion (Länge mal Kosinus der Breite).
**Keine Grenzen, keine Flüsse, keine Straßen.** Das ist Absicht: Die Karte zeigt nur, was wir belegen können.
**Option `fokus: ['Saarbrücken']`:** hebt einen oder mehrere Orte hervor (Punkt mit Ring, Name fett, gestrichelte Linie von Ottweiler). Für die Seiten der Regionen.
**Offen:** Die Koordinaten stammen aus dem Gedächtnis und sind nicht nachgemessen. Die Ringe zeigen Luftlinie, die Anfahrtszonen der Preise meinen Fahrstrecke. Beides steht in `FAKTEN_OFFEN.md`. Der Plankopf nennt deshalb immer „Luftlinie“.

### 4.9 Variante 8: Drei Sichten (`dreiSichten`)

**Zweck:** das Versprechen in einem Bild: ein Flug, drei Sichten. Erster Bildschirm der Startseite und der Übersicht der Leistungen.
**Aufbau:** dasselbe Hallendach aus Variante 2, in drei senkrechte Streifen von je 200 Einheiten geteilt, getrennt durch weiße Linien (3 stark):

1. **Zoom** (links, hell): der Plan. Darüber eine runde Lupe (Mitte 112,250, Radius 62), die ein Modul 3,1 fach vergrößert und einen Riss im Glas zeigt. Zwei gestrichelte Linien führen von der Lupe zu der Stelle im Plan. Die Lupe ist rund, weil sie ein Punkt mit Ring ist.
2. **Wärmebild** (Mitte, Nacht): heiße Zelle in Spalte 10. Mit `rings: true` die drei Ringe, auf den Streifen beschnitten.
3. **3D Aufmaß** (rechts, hell): die Module als Messpunkte, unten eine Maßlinie „14,2 m“.

**Beschriftung:** drei Schilder oben links in jedem Streifen („Zoom“, „Wärmebild“, „3D Aufmaß“), dunkel auf hell und umgekehrt.

### 4.10 Variante 9 und 10: Drohne und Berichtsseiten

**Variante 9: Eigene Drohne (`drohne`).** Technische Zeichnung nach Abschnitt 2: links die Draufsicht (Ring mit Radius 104, Rotoren als gestrichelte Kreise mit drei Blättern, Körper, Sensorkuppel, Richtungsmarke), rechts die Seitenansicht (Rahmen als Linie, Rotoren als flache Ellipsen, Körper, Kuppel, Beine, Bodenlinie). Maßlinien „D“ unter beiden Ansichten, zwei Zeilen Beschriftung.

**Variante 10: Berichtsseiten (`bericht`).** Zeigt den Flugbefund, bis es einen echten Beispielbericht gibt. Drei Seiten im Hochformat (150 mal 212, Verhältnis A4), nebeneinander bei x 60, 225 und 390, y 94, auf Papierviolett. Jede Seite ist weiß mit einer Linie als Rand, ohne Schatten und ohne Drehung.

1. **Deckblatt:** oben der Punkt mit Ring und das Wort „Flugbefund“. Darunter zwei graue Balken für das Objekt, ein kleiner Lageplan (Dachumriss mit Modulfeld) und unten zwei Balken für Datum und Ort.
2. **Prioritätenliste:** Überschrift, dann drei Gruppen in dieser Reihenfolge: „Zuerst prüfen“ (Fehlerfarbe `#AA1E25`), „Beobachten“ (Hinweisfarbe `#974C00`), „Unauffällig“ (Erfolgsfarbe `#036D3D`). Jede Gruppe hat einen farbigen Punkt, den Namen und ein bis drei Zeilen aus grauen Balken.
3. **Befund:** oben zwei kleine Bilder nebeneinander (Wärmebild mit heißer Zelle, daneben dasselbe im sichtbaren Licht), darunter der Lageplan mit einem Befundpunkt, drei Balken Text und das Schild der Stufe.

Text im Bild steht nur dort als Wort, wo er ein fester Begriff ist („Flugbefund“, die drei Stufen). Alles andere sind Balken. Keine Namen, keine Adressen, keine Messwerte.

### 4.11 Paare für den Schieber

Ein Paar entsteht aus einem Aufruf mit zwei Darstellungen. Gleicher seed und gleiche Optionen ergeben deckungsgleiche Bilder.

```js
// PV Anlage: Befunde liegen dort, wo die Inhalte ihre Markierungen setzen (32/41 und 68/63 Prozent im Format 16:10)
const PAAR_PV = { seed: 'demo-pv', ratio: 1.6, marken: false, labels: false,
                  befunde: [{ x: 32, y: 41, art: 'zelle' }, { x: 68, y: 63, art: 'strang' }] };
V.modulraster({ ...PAAR_PV, mode: 'luftbild' });   // demo-pv-foto
V.modulraster({ ...PAAR_PV, mode: 'thermal' });    // demo-pv-waermebild

// Wohnhaus
const PAAR_HAUS = { seed: 'demo-gebaeude', marken: false, labels: false };
V.dachaufsicht({ ...PAAR_HAUS, tone: 'hell', mode: 'luftbild' });   // demo-gebaeude-foto
V.dachaufsicht({ ...PAAR_HAUS, tone: 'nacht' });                    // demo-gebaeude-waermebild
```

* Die Markierungen zeichnet der Viewer selbst (Feld `findings`), deshalb `marken: false`.
* Ändern die Copy Agenten die Lage eines Befunds, wandert die Auffälligkeit mit: `befunde` aus `findings` füllen (`severity: 'critical'` ist `'zelle'`, sonst `'strang'`).
* Gerendert mit den Markierungen zur Kontrolle: `preview/visuals/paar-*.png`.

### 4.12 Bewegung und Canvas

**Der eine Moment (SVG, CSS).** Nur im ersten Bildschirm und nur einmal nach dem Laden: Die Ringe um die heiße Zelle zeichnen sich.

```css
@media (prefers-reduced-motion: no-preference) {
  [data-hero] .tf-ring { stroke-dasharray: 1; stroke-dashoffset: 1; animation: tf-draw var(--ds-duration-draw) var(--ds-ease-out) 200ms forwards; }
  [data-hero] .tf-ring:nth-child(2) { animation-delay: 320ms; }
  [data-hero] .tf-ring:nth-child(3) { animation-delay: 440ms; }
}
@keyframes tf-draw { to { stroke-dashoffset: 0; } }
```

Das Bild ist vorher vollständig da, nur die Ringe fehlen. Größe und Lage ändern sich nicht. Mit reduzierter Bewegung stehen die Ringe sofort. Sonst bewegt sich in keinem Visual etwas.

**Drehbare Punktwolke (Canvas oder WebGL, Interaktiv Agent).** Die Szene `halle` zeigt dieselbe Halle wie Variante 3, damit Standbild und Szene zusammenpassen.

| Punkt | Vorgabe |
|---|---|
| Geometrie | Maße aus der Tabelle in 4.4. Ursprung an einer Ecke der Halle, Drehpunkt in der Hallenmitte (22, 12, 4) |
| Startansicht | wie das Standbild: um 38 Grad gedreht, 52 Grad geneigt |
| Farben | Grund `--ds-color-contrast`. Punkte nach Höhe in fünf Stufen: Boden `#7552DB` mit 50 Prozent, bis 4 m `#7552DB` mit 80 Prozent, bis 8,2 m `#D4C9FB` mit 75 Prozent, bis 10 m `#D4C9FB`, darüber `#FFFFFF`. Werte zur Laufzeit aus den CSS Variablen lesen |
| Punkte | rund, 1,5 bis 2,4 Pixel mal `devicePixelRatio`, nach Tiefe sortiert oder mit Tiefenpuffer. Kein Leuchten, kein Nebel |
| Bedienung | Ziehen dreht, Tasten für Drehen und Zoom, Pfeiltasten. Neigung zwischen 20 und 80 Grad begrenzt |
| Start | erst nach Klick auf „Punktwolke laden“. Keine Drehung von selbst |
| Reduzierte Bewegung | keine Trägheit nach dem Loslassen |
| Der Punkt | steht 30 m über der Halle und dreht mit. Er bleibt immer gleich groß |

**Wärmebild Schieber:** zwei SVG übereinander, das obere mit `clip-path: inset(0 0 0 X%)`. Kein Canvas nötig.

**Vorschaubild beim Teilen (`og-standard`, 1200 x 630):** Grund Nachtviolett. Rechts `hoehenlinien({ tone: 'nacht', labels: false })`, nach links mit einer Maske ausgeblendet wie im Abschlussblock. Links, 80 Pixel vom Rand: das Logo in Weiß und darunter der Claim „Aus einem Flug wird eine Entscheidung.“ in Sofia Sans Condensed 700, 56 Pixel, weiß. Kein Gelb. Der UI Agent rendert das Bild nach der Lieferung des Logos als PNG (soziale Netze zeigen kein SVG).

### 4.13 Prüfung

`node` genügt, um alle Varianten zu prüfen:

```js
const V = require('./visuals/brand-visuals.js');
for (const fn of ['hoehenlinien','modulraster','punktwolke','dachaufsicht','flugraster','gelaendeschnitt','einsatzgebiet','dreiSichten','drohne','bericht'])
  for (const tone of ['hell','nacht']) {
    const svg = V[fn]({ seed: 'test', tone, rings: true, legende: true });
    if (/NaN|undefined/.test(svg)) throw new Error(fn + ' fehlerhaft');
    if (/#FFD60F|#F2C50C|#E6B701/i.test(svg)) throw new Error(fn + ' enthält Signalgelb');
  }
```

Danach `python3 -I scripts/render_visuals.py` und die Bilder ansehen.

---

## 5. Zuordnung aller Bildplätze

Quelle der Tabelle: `visuals/slot-map.json` (dort auch die neuen Alternativtexte). Der `seed` ist der Name des Bildplatzes, wenn der Aufruf keinen nennt.

* **Code:** bleibt ein Marken Visual. Der Bild Agent erzeugt nichts.
* **KI Foto:** der Bild Agent liefert ein Foto. Bis dahin steht das genannte Marken Visual.
* **Foto Joel:** nur ein echtes Foto. Bis dahin steht das genannte Marken Visual.
* **Foto Person:** Porträt. Ohne Foto zeigt die Seite kein Visual, sondern eine Kachel im Format 4:5 auf Markenfläche (`--ds-color-brand-soft`) mit den Initialen in Sofia Sans Condensed 700, Ultraviolett, Schriftgröße 30 Prozent der Kachelbreite.

Spalten „Art“, „Motiv“ und „Sicht“ sind die Texte für den Plankopf des Marken Visuals. Liegt ein KI Foto vor, lautet der Plankopf: Art „Symbolbild, mit KI erzeugt“, Motiv aus dem Alternativtext, Sicht „Luftbild“.

<!-- SLOTS:START -->
**Allgemein**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-startseite` | Code | `dreiSichten({ rings: true })` | Beispiel | Ein Hallendach in drei Sichten, Beispielwerte | Zoom, Wärmebild, 3D |
| `og-standard` | Code | `hoehenlinien({ tone: 'nacht', labels: false })` | Grafik | Höhenlinien um einen Punkt | Grafik |
| `bericht-beispiel` | Code | `bericht()` | Beispiel | Seiten eines Flugbefunds, Beispielwerte | Bericht |
| `viewer-beispiel` | Code | `punktwolke({ tone: 'nacht' })` | Beispiel | Gewerbehalle im Online Viewer | Punktwolke |
| `einsatzgebiet-karte` | Code | `einsatzgebiet()` | Grafik | Einsatzgebiet ab Ottweiler | Karte, Luftlinie |
| `ablauf-flug` | Foto Joel | `flugraster()` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `auswertung-arbeitsplatz` | Code | `dreiSichten({ seed: 'auswertung' })` | Beispiel | Ein Hallendach in drei Sichten, Beispielwerte | Zoom, Wärmebild, 3D |
| `drei-sichten` | Code | `dreiSichten()` | Beispiel | Ein Hallendach in drei Sichten, Beispielwerte | Zoom, Wärmebild, 3D |

**Demo**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `demo-pv-foto` | Code | `modulraster({ ...PAAR_PV, mode: 'luftbild' })` | Beispiel | PV Anlage auf einem Hallendach | Sichtbares Licht |
| `demo-pv-waermebild` | Code | `modulraster({ ...PAAR_PV, mode: 'thermal' })` | Beispiel | PV Anlage auf einem Hallendach, Beispielwerte | Wärmebild |
| `demo-gebaeude-foto` | Code | `dachaufsicht({ ...PAAR_HAUS, tone: 'hell', mode: 'luftbild' })` | Beispiel | Wohnhaus mit Schieferdach | Sichtbares Licht |
| `demo-gebaeude-waermebild` | Code | `dachaufsicht({ ...PAAR_HAUS, tone: 'nacht' })` | Beispiel | Wohnhaus mit Schieferdach, Beispielwerte | Wärmebild |
| `demo-punktwolke-halle` | Code | `punktwolke({ tone: 'nacht', labels: false })` | Beispiel | Gewerbehalle | Punktwolke |

**Leistung**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-pv-thermografie` | Code | `modulraster({ mode: 'thermal', rings: true, legende: true })` | Beispiel | Hallendach mit PV Anlage, Beispielwerte | Wärmebild |
| `hero-dachinspektion` | KI Foto | `dachaufsicht()` | Grafik | Wohnhaus, Dach von oben mit Prüfpunkten | Plan |
| `hero-gebaeudethermografie` | Code | `dachaufsicht({ tone: 'nacht', legende: true })` | Beispiel | Wohnhaus, Dach von oben, Beispielwerte | Wärmebild |
| `hero-drohnenvermessung` | Code | `gelaendeschnitt()` | Beispiel | Halde mit Schnitt und Volumen, Beispielwerte | Höhenlinien, Schnitt |
| `hero-3d-modell` | Code | `punktwolke()` | Beispiel | Gewerbehalle, Beispielwerte | Punktwolke |
| `hero-baudokumentation` | KI Foto | `flugraster()` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `hero-3d-visualisierung` | KI Foto | `punktwolke({ tone: 'nacht', labels: false })` | Grafik | Gewerbehalle | Punktwolke |
| `hero-luftaufnahmen` | KI Foto | `hoehenlinien({ labels: false })` | Grafik | Höhenlinien, kein Kartenausschnitt | Grafik |
| `hero-industrieinspektion` | KI Foto | `modulraster({ mode: 'plan' })` | Grafik | Hallendach mit Prüfpunkten | Plan |
| `hero-wild-und-landwirtschaft` | KI Foto | `hoehenlinien({ tone: 'nacht', labels: false })` | Grafik | Ein Punkt in der Fläche | Grafik |
| `detail-pv-zelle` | Code | `modulraster({ seed: 'hero-pv-thermografie', mode: 'thermal', marken: false, labels: false, ausschnitt: [352, 44, 138, 104] })` | Beispiel | Module mit einer wärmeren Zelle, Beispielwerte | Wärmebild |
| `detail-dach-schaden` | KI Foto | `dachaufsicht({ labels: false, ausschnitt: [296, 96, 208, 156] })` | Grafik | Dachfenster und First mit Prüfpunkten | Plan |
| `detail-aufmass-plan` | Code | `dachaufsicht()` | Beispiel | Wohnhaus, Dach von oben, Beispielwerte | Plan mit Maßen |
| `detail-baustelle-vergleich` | KI Foto | `flugraster({ tone: 'nacht' })` | Grafik | Flugbahn über einem Grundstück | Flugplan |

**Branche**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-branche-solar` | KI Foto | `modulraster({ mode: 'luftbild', marken: false })` | Grafik | PV Anlage auf einem Hallendach | Sichtbares Licht |
| `hero-branche-dachdecker` | KI Foto | `dachaufsicht({ mode: 'luftbild', marken: false })` | Grafik | Wohnhaus mit Schieferdach | Sichtbares Licht |
| `hero-branche-bauunternehmen` | KI Foto | `flugraster()` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `hero-branche-architekten` | KI Foto | `punktwolke()` | Beispiel | Gewerbehalle, Beispielwerte | Punktwolke |
| `hero-branche-hausverwaltung` | KI Foto | `dachaufsicht()` | Grafik | Wohnhaus, Dach von oben mit Prüfpunkten | Plan |
| `hero-branche-industrie` | KI Foto | `modulraster({ mode: 'plan' })` | Grafik | Hallendach mit Prüfpunkten | Plan |
| `hero-branche-landwirtschaft-jagd` | KI Foto | `flugraster({ feld: true })` | Beispiel | Feld mit markierter Fläche, Beispielwerte | Plan |
| `hero-branche-kommunen` | KI Foto | `flugraster({ tone: 'nacht' })` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `hero-branche-versicherungen` | KI Foto | `dachaufsicht()` | Grafik | Wohnhaus, Dach von oben mit Prüfpunkten | Plan |
| `hero-branche-energieberater` | Code | `dachaufsicht({ tone: 'nacht', legende: true })` | Beispiel | Wohnhaus, Dach von oben, Beispielwerte | Wärmebild |

**Region**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-region-saarland` | Foto Joel | `einsatzgebiet({ fokus: ['Saarbrücken', 'Neunkirchen', 'Homburg', 'Saarlouis', 'St. Wendel'] })` | Grafik | Kernorte im Saarland ab Ottweiler | Karte, Luftlinie |
| `hero-region-rheinland-pfalz` | Foto Joel | `einsatzgebiet({ fokus: ['Kaiserslautern', 'Trier', 'Mainz'] })` | Grafik | Kernorte in Rheinland-Pfalz ab Ottweiler | Karte, Luftlinie |
| `hero-region-saarbruecken` | Foto Joel | `einsatzgebiet({ fokus: ['Saarbrücken'] })` | Grafik | Saarbrücken und Ottweiler | Karte, Luftlinie |
| `hero-region-neunkirchen` | Foto Joel | `einsatzgebiet({ fokus: ['Neunkirchen'] })` | Grafik | Neunkirchen und Ottweiler | Karte, Luftlinie |
| `hero-region-homburg` | Foto Joel | `einsatzgebiet({ fokus: ['Homburg'] })` | Grafik | Homburg und Ottweiler | Karte, Luftlinie |
| `hero-region-saarlouis` | Foto Joel | `einsatzgebiet({ fokus: ['Saarlouis'] })` | Grafik | Saarlouis und Ottweiler | Karte, Luftlinie |
| `hero-region-st-wendel` | Foto Joel | `einsatzgebiet({ fokus: ['St. Wendel'] })` | Grafik | St. Wendel und Ottweiler | Karte, Luftlinie |
| `hero-region-kaiserslautern` | Foto Joel | `einsatzgebiet({ fokus: ['Kaiserslautern'] })` | Grafik | Kaiserslautern und Ottweiler | Karte, Luftlinie |
| `hero-region-trier` | Foto Joel | `einsatzgebiet({ fokus: ['Trier'] })` | Grafik | Trier und Ottweiler | Karte, Luftlinie |
| `hero-region-mainz` | Foto Joel | `einsatzgebiet({ fokus: ['Mainz'] })` | Grafik | Mainz und Ottweiler | Karte, Luftlinie |

**Seite**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-leistungen` | Code | `dreiSichten()` | Beispiel | Ein Hallendach in drei Sichten, Beispielwerte | Zoom, Wärmebild, 3D |
| `hero-branchen` | KI Foto | `flugraster()` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `hero-einsatzgebiet` | KI Foto | `hoehenlinien({ labels: false })` | Grafik | Höhenlinien, kein Kartenausschnitt | Grafik |
| `hero-preise` | Code | `bericht({ seed: 'preise' })` | Beispiel | Seiten eines Flugbefunds, Beispielwerte | Bericht |
| `hero-projekte` | Code | `gelaendeschnitt()` | Beispiel | Halde mit Schnitt und Volumen, Beispielwerte | Höhenlinien, Schnitt |
| `hero-technik` | Code | `drohne()` | Grafik | Drohne, vereinfacht. Zeigt nicht das eingesetzte Modell | Draufsicht, Seitenansicht |
| `hero-ratgeber` | Code | `hoehenlinien({ labels: false })` | Grafik | Höhenlinien, kein Kartenausschnitt | Grafik |
| `hero-ueber-uns` | Foto Joel | `einsatzgebiet({ seed: 'ueber-uns' })` | Grafik | Basis Ottweiler mit Kernorten | Karte, Luftlinie |
| `hero-partner` | Foto Joel | `flugraster({ tone: 'nacht' })` | Grafik | Flugbahn über einem Grundstück | Flugplan |
| `hero-kontakt` | Foto Joel | `einsatzgebiet({ seed: 'kontakt' })` | Grafik | Basis Ottweiler mit Kernorten | Karte, Luftlinie |

**Ratgeber**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `hero-ratgeber-pv-thermografie-kosten` | Code | `modulraster({ mode: 'luftbild' })` | Grafik | PV Anlage auf einem Hallendach mit Prüfpunkten | Sichtbares Licht |
| `hero-ratgeber-dachinspektion-drohne-kosten` | Code | `dachaufsicht()` | Beispiel | Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte | Plan mit Maßen |
| `hero-ratgeber-drohnenvermessung-genauigkeit-kosten` | KI Foto | `gelaendeschnitt()` | Beispiel | Halde mit Schnitt und Volumen, Beispielwerte | Höhenlinien, Schnitt |
| `hero-ratgeber-waermebildkamera-leihen-oder-beauftragen` | KI Foto | `dachaufsicht({ tone: 'nacht' })` | Beispiel | Wohnhaus, Dach von oben, Beispielwerte | Wärmebild |
| `hero-ratgeber-drohnenflug-regeln-saarland-rheinland-pfalz` | Code | `flugraster()` | Grafik | Flugbahn innerhalb einer Grundstücksgrenze | Flugplan |
| `hero-ratgeber-kitzrettung-drohne-ablauf` | KI Foto | `hoehenlinien({ tone: 'nacht', labels: false })` | Grafik | Ein Punkt in der Fläche | Grafik |

**Beispiel**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `beispiel-pv-befund` | Code | `modulraster({ mode: 'thermal', legende: true, hotCol: 10 })` | Beispiel | Hallendach mit PV Anlage, Beispielwerte | Wärmebild |
| `beispiel-dach-befund` | Code | `dachaufsicht()` | Beispiel | Wohnhaus, Dach von oben mit Prüfpunkten, Beispielwerte | Plan mit Maßen |
| `beispiel-aufmass` | Code | `gelaendeschnitt()` | Beispiel | Halde mit Schnitt und Volumen, Beispielwerte | Höhenlinien, Schnitt |
| `beispiel-baustelle` | Code | `flugraster()` | Grafik | Flugbahn über einer Baustelle mit Aufnahmepunkten | Flugplan |
| `beispiel-3d-modell` | Code | `punktwolke({ tone: 'nacht' })` | Beispiel | Gewerbehalle, Beispielwerte | Punktwolke |
| `beispiel-wildschaden` | Code | `flugraster({ feld: true })` | Beispiel | Feld mit markierter Schadfläche, Beispielwerte | Plan |

**Team**

| Bildplatz | Quelle | Marken Visual | Art | Motiv im Plankopf | Sicht |
|---|---|---|---|---|---|
| `team-joel-westenburger` | Foto Person | `kein Visual: Kachel mit Initialen` |  |  |  |
| `team-luca-weigerding` | Foto Person | `kein Visual: Kachel mit Initialen` |  |  |  |
<!-- SLOTS:END -->

Hinweise zur Tabelle:

* **Startseite:** Der erste Bildschirm zeigt die Drei Sichten mit Ringen und kein Foto. Grund: Die H1 nennt Wärmebild, Zoom und 3D. Das Bild zeigt genau das, es trägt die Leitidee und den einen bewegten Moment, und es ist als Beispiel ehrlich.
* **Seiten der Regionen:** Karte mit hervorgehobenem Ort statt Luftbild. Sie zeigt, wo der Ort zu unserer Basis liegt. Ein KI Bild einer echten Stadt gibt es nicht.
* **`hero-technik`:** Die Zeichnung zeigt die eigene, vereinfachte Drohne und nicht das eingesetzte Gerät. Das steht im Plankopf.
* **`hero-preise`:** Empfehlung an Architekt und Copy: Auf der Seite Preise ohne Bild im ersten Bildschirm arbeiten, damit Umschalter und Tabelle früher sichtbar sind.
* **`bericht-beispiel` und `hero-preise`:** zeigen Variante 10, bis ein echter Beispielbericht als PDF vorliegt. Dann ersetzt eine Abbildung der echten Seiten die Zeichnung.

---

## 6. Übergabe

**An den Bild Agenten**

1. Nur die 22 Bildplätze mit Quelle „KI Foto“, in der Reihenfolge aus 1.9.
2. Prompt aus den Bausteinen in 1.10. Seitenverhältnis und Maße aus `SLOTS.md`.
3. Abnahme nach 1.9. Lieber ein Bildplatz ohne Foto als ein Foto mit Fehler: Das Marken Visual steht ohnehin da.
4. In `site/content/visuals.json` je geliefertem Bild `label: "Symbolbild, mit KI erzeugt"` setzen und `alt` an das tatsächliche Motiv anpassen.
5. Nichts erzeugen für Quelle „Code“, „Foto Joel“ und „Foto Person“.

**An den UI Agenten**

1. `visuals/brand-visuals.js` und `visuals/slot-map.json` in die Website übernehmen. `VisualPlaceholder.tsx` ruft je Bildplatz `V[fn]({ seed: name, ...opts })` auf und setzt das SVG zur Bauzeit ein.
2. Bildrahmen mit Plankopf (`design-system.md` 8.16). Texte aus `slot-map.json` (`art`, `motiv`, `sicht`). Kleine Bilder in Karten: Kennzeichnung unten links, `labels: false`.
3. Für Bildplätze mit Quelle „Code“: `alt` aus `slot-map.json` nach `visuals.json` übernehmen.
4. Die Ringe nur im ersten Bildschirm animieren (4.12).
5. Fotos im Bildrahmen: `filter: saturate(0.92)`.
6. Farben der Visuals kommen aus `V.PAL`. Ändern sich Tokens, dort nachziehen oder `palette` übergeben.
