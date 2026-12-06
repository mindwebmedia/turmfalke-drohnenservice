# Recherche zum Logo: Turmfalke Drohnenservice

Stand: 03.12.2026, Logo Agent. Grundlage für die Entwürfe in `runden/` und die Entscheidung in `README.md`.

## 0. Methode und Grenzen

* Das gemeinsame Suchkontingent des Teams war aufgebraucht. Es war keine einzige freie Websuche mehr möglich.
* Stattdessen: 24 Seiten mit bekannter Adresse direkt gelesen (WebFetch). Das liefert Text und Quelltext, keine Bilder. Ein Bildabgleich fremder Zeichen war deshalb nicht möglich.
* Jede Aussage trägt eine von zwei Kennzeichnungen: **[belegt]** mit Link (heute gelesen) oder **[Fachwissen]** (aus dem Gedächtnis, heute nicht nachgeprüft). Aussagen über das Aussehen fremder Logos sind fast immer [Fachwissen] und gehören vor der Freigabe an echten Bildern geprüft (siehe `FAKTEN_OFFEN.md`).
* Nicht erreichbar: Seite des DPMA zur Klassifikation der Bildbestandteile, Material Design (braucht Skript), Volltexte der Studien (nur Kurzfassungen).

## 1. Was Logos stark macht

| Regel | Quelle | Folge für Turmfalke |
|---|---|---|
| Ein Logo kennzeichnet, es verkauft nicht. Seine Bedeutung kommt aus der Qualität dessen, wofür es steht, nicht umgekehrt. Das Motiv ist zweitrangig. Wichtig: gefällig, in einer Farbe druckbar, in sehr kleiner Größe lesbar. Sieben Maßstäbe: unterscheidbar, sichtbar, brauchbar, einprägsam, allgemein verständlich, haltbar, zeitlos. | [belegt] [Paul Rand, „Logos, Flags, and Escutcheons“, 1991](https://www.paulrand.design/writing/articles/1991-logos-flags-and-escutcheons.html) | Das Zeichen muss die Leistung nicht abbilden. Es muss eine einfache, eigene Form sein, die in 16 Pixeln und in einer Farbe hält. |
| 195 Logos, bewertet nach 13 Merkmalen. Für hohe Wiedererkennung: sehr natürlich, sehr harmonisch, mäßig ausgearbeitet. | [belegt, nur Kurzfassung] [Henderson und Cote 1998, Journal of Marketing 62 (2), 14 bis 30](https://doi.org/10.1177/002224299806200202) über [Crossref](https://api.crossref.org/works/10.1177/002224299806200202) | „Mäßig ausgearbeitet“ heißt: nicht der nackte Kreis, aber auch keine Zeichnung. Eine einfache Form mit genau einer Eigenheit. „Harmonisch“ heißt: gleiche Strichstärken, wenige Winkel, ausgewogene Gewichte. |
| Logos, deren Text oder Bild die Leistung beschreibt, werden leichter verarbeitet und besser bewertet (sechs Studien, 597 Logos ausgewertet). Der Effekt ist bei bekannten Marken schwächer. | [belegt, nur Kurzfassung] [Luffarelli, Mukesh, Mahmood 2019, Journal of Marketing Research](https://doi.org/10.1177/0022243719845000) über [Semantic Scholar](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1177/0022243719845000?fields=title,abstract,year,authors,venue) | Für eine neue, unbekannte Marke zählt Beschreibung. Sie kommt bei uns aus dem Zusatz „Drohnenservice“ im Schriftzug. Das Zeichen darf abstrakt bleiben, sollte aber nach Messbild aussehen und nicht nach beliebigem Schmuck. |
| Das Zeichen kommt aus dem Verfahren (Dreiecke der Triangulation), nicht aus dem Gerät. Der Schutzraum ist über die Schrifthöhe geregelt, Strichstärke von Schrift und Zeichen stehen in festem Verhältnis. | [belegt] [Pix4D Markenleitfaden](https://brand.pix4d.com/guidelines/logo) | Schutzraum über die Höhe des großen T. Strichstärke der Ringe an die Stammstärke der Schrift koppeln. |
| Icons für kleine Größen: festes Raster, Rand zur Kante, eine Strichstärke, mindestens 2 Einheiten Abstand zwischen Elementen (im 24er Raster), Kanten am Pixelraster, geringe Dichte, Prüfung mit Weichzeichner. Unsymmetrische Formen optisch statt rechnerisch mittig setzen. | [belegt] [Lucide Icon Design Guide](https://lucide.dev/guide/design/icon-design-guide) | Übertragen auf 16 Pixel: Strich und Abstand mindestens 1,5 Pixel (deckt sich mit dem Logo Briefing). Kreismitten und Radien auf halbe Einheiten des 16er Rasters legen. |
| Ein Kreis wirkt kleiner als ein Quadrat gleicher Breite. Flächengleich ist er erst bei 112,84 Prozent. Bei Formen mit Loch zählt die Fläche der Hülle. Dreiecke am Schwerpunkt ausrichten, nicht an der Mitte des Rahmens. | [belegt] [Bjango, Optical adjustments](https://bjango.com/articles/opticaladjustments/) | Das runde Zeichen darf in der Höhe leicht über Versalhöhe und Grundlinie des Schriftzugs hinausgehen. Eine unsymmetrische Bildmarke wird im Quadrat nach Schwerpunkt gesetzt, nicht nach Rahmen. |
| Runde und spitze Formen brauchen Überhang über Grundlinie und Versalhöhe (rund 1 bis 3 Prozent), sonst wirken sie zu klein. Waagerechte Striche wirken bei gleicher Stärke dicker als senkrechte. Wo sich Striche treffen, entsteht ein dunkler Fleck. Helle Zeichen auf dunklem Grund überstrahlen und wirken fetter. | [Fachwissen] Grundlagen der Schriftgestaltung | Maßlinien etwas dünner als der rechnerische Wert. Ringe berühren sich nicht. Für die negative Fassung prüfen, ob die Striche um 2 bis 4 Prozent schlanker sein müssen. |
| Unterscheidbare Markenelemente wirken über Eigenständigkeit und über die Zeit: immer dieselbe Form, überall. | [Fachwissen] Ehrenberg Bass Institut, Jenni Romaniuk, „Building Distinctive Brand Assets“ | Die Form des Zeichens kehrt in der Oberfläche wieder (Punkt im Ring bei Belegen, Auswahl, Fortschritt). Das stärkt die Wiedererkennung, verlangt aber, dass das Zeichen mehr ist als der Auswahlpunkt. |

### Technische Regeln für die Dateien

| Regel | Quelle |
|---|---|
| Sechs Dateien genügen: `favicon.ico` (32 Pixel), SVG Icon, `apple-touch-icon.png` (180 Pixel, Zeichen rund 140 Pixel groß, mit Farbfläche), 192 und 512 Pixel für Android, eine maskierbare Fassung mit 512 Pixeln. Im SVG wechselt die Farbe über `prefers-color-scheme`. | [belegt] [Evil Martians, How to Favicon](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs) |
| Maskierbare Symbole: deckende Fläche, alles Wichtige in einem Kreis in der Mitte mit Radius 40 Prozent der Breite. „any“ und „maskable“ als getrennte Dateien. | [belegt] [web.dev, Maskable icons](https://web.dev/articles/maskable-icon) |
| Google Suche: Favicon quadratisch, mindestens 8 Pixel, empfohlen größer als 48 Pixel, feste Adresse. | [belegt] [Google Search Central](https://developers.google.com/search/docs/appearance/favicon-in-search) |
| Vorschaubild beim Teilen: 1200 mal 630 Pixel, Verhältnis 1,91 zu 1, höchstens 8 MB. | [belegt] [Meta, Sharing Images](https://developers.facebook.com/docs/sharing/webmasters/images/) |

## 2. Zeichen mit Falken und Greifvögeln, die es schon gibt

### 2.1 In der Branche und in der Region

| Marke | Befund | Abstand |
|---|---|---|
| **Falcon Eye, Saarbrücken** (FPV Film, Webdesign) | [belegt] Im Kopf der Seite stehen ein Vogelbild (`bird.png`) und ein Schriftzug (`wordmark.png`). Dunkler Auftritt (`theme-color #161b21`). Leitsatz „ZWEI AUGEN · EIN FALKE“, Oberfläche wie die Anzeige einer FPV Brille (REC, Höhe, Tempo). Quelle: [falcon-eye.de](https://falcon-eye.de). Das Bild des Vogels konnten wir nicht ansehen. | Kein Vogel als Bild, kein Auge, kein dunkler Grundauftritt, keine Anzeigen. |
| **D-MILAN Drohnenservice, Mittelhessen** | [belegt] Logo als Bilddatei, Farbe Dunkelgrün (`#2b5741`), Schwerpunkt Landwirtschaft und Wildtierschutz, Leitsatz mit „Blick von oben“. Quelle: [drohnenservice-milan.de](https://drohnenservice-milan.de). Ob ein Rotmilan abgebildet ist, lässt der Quelltext offen. | Kein Greifvogel als Silhouette, kein Grün. |
| **Cyberhawk** (Inspektion, Schottland) | [belegt] Dateien heißen „chevrons“ und „3 bars“, in Gelb und Schwarz. Ein Vogel ist im Quelltext nicht belegt. Quelle: [thecyberhawk.com](https://thecyberhawk.com) | Keine drei Winkel, kein Gelb mit Schwarz. |

### 2.2 Bekannte Falken und Vogelzeichen

| Marke | Befund | Abstand |
|---|---|---|
| **FALKE** (Strümpfe, Schmallenberg) | [belegt] Die Marke ist der gesperrte Schriftzug „F A L K E“, 1946 gestaltet, 1950 geschützt. Quelle: [Wikipedia](https://de.wikipedia.org/wiki/Falke_(Unternehmen)) | „Turmfalke“ nie in gesperrten Versalien. Gemischte Schreibung, schmale Schrift. |
| **Atlanta Falcons** | [belegt] Seit 2003 ein kraftvoller, angriffslustiger Falke, der dem Buchstaben F ähnelt. Farben Schwarz, Rot, Silber. Quelle: [Wikipedia](https://en.wikipedia.org/wiki/Atlanta_Falcons) | Kein Vogel, der einen Buchstaben bildet. Keine Angriffshaltung. |
| **Lufthansa** | [belegt] Stilisierter Kranich im Flug, von einem Kreis umschlossen, Otto Firle 1918. Quelle: [Wikipedia](https://en.wikipedia.org/wiki/Lufthansa) | Kein Vogel im Ring. |
| Falken Reifen, Falk Stadtpläne, Mannschaften mit Falken, Hawk-Eye (Ballverfolgung), Kestrel (Messgeräte, Fahrräder), Vogelschutzverbände, Bundesadler, Adler Mode, American Eagle, Hollister, der frühere Twitter Vogel | [Fachwissen] nicht nachgeprüft, kein Bildabgleich | siehe Muster unten |

Wiederkehrende Muster bei Greifvogelzeichen [Fachwissen]:

1. Kopf im Profil mit Schnabelhaken und Auge.
2. Sturzflug als Pfeil oder Keil nach vorn unten.
3. Schwingen von vorn, symmetrisch, wie im Wappen.
4. Vogel im Kreis oder im Schild.
5. Flügel aus Streifen, die Tempo andeuten.
6. Ein Buchstabe wird zum Vogel.

Jedes dieser Muster ist für uns gesperrt. Ein Vogelzeichen, das keines davon nutzt, muss den Falken über etwas anderes zeigen: über das, was nur der Turmfalke tut (Abschnitt 4).

### 2.3 Zeichen aus Punkt und Ring

Für Richtung A ist nicht der Falke die Verwechslungsgefahr, sondern die Familie der Ringzeichen [Fachwissen]: Zielscheibe (zum Beispiel Target), Auswahlpunkt in Formularen, Schallplatte, Auge, Zeichen für Funk und WLAN, Ortung, das At Zeichen, Sprachassistenten mit Ring. Das Logo Briefing nennt dieselben Risiken. Folge: Ringe nie um dieselbe Mitte, höchstens zwei, ganze Ringe statt Bögen auf einer Seite, dazu eine Eigenheit, die nur aus unserer Geschichte kommt.

### 2.4 Markenregister

Bildmarken werden nach der Wiener Klassifikation verschlagwortet [Fachwissen, Seite des DPMA nicht abrufbar]. Für die Recherche vermutlich einschlägig: Abschnitt 3.7 (Vögel, darin Adler, Falken, Geier) und Abschnitt 26.1 (Kreise, Ellipsen, auch mehrere ineinander) sowie 26.11 (Linien). Die genauen Nummern muss die Kanzlei bestimmen. Eine Ähnlichkeitsrecherche hat nicht stattgefunden.

## 3. Klischees der Drohnenbranche

Eine Galerie mit Drohnenlogos, ausgezählt nach Titeln und Beschreibungen [belegt] ([99designs](https://99designs.com/inspiration/logos/drone)):

| Motiv | Häufigkeit (ungefähr) |
|---|---|
| Drohne oder Quadrocopter als Silhouette | 10 bis 12 |
| Monogramm aus Buchstaben | über 10 |
| Vögel und geflügelte Tiere (davon dreimal Adler) | 7 bis 8 |
| Kameralinse | 6 bis 7 |
| Flügel, Flugzeug | 5 |
| Auge | 4 |
| Propeller | 3 bis 4 |
| Fadenkreuz, Schild | 1 |

Dazu aus der Wettbewerbsanalyse des Design Agenten (`02_design/design-system.md` 1.2): Drohne als Hauptbild, Überschriften über „Perspektive“ und „von oben“, das Wortfeld Sky, Aero, Copter, Eye.

Was niemand nutzt: das Ergebnis. Höhenlinie, Isotherme, Maßlinie, Raster. Genau dort liegt die Leitidee der Marke.

## 4. Der Turmfalke im Rüttelflug

| Tatsache | Quelle |
|---|---|
| Der Vogel bleibt in 10 bis 20 Metern Höhe über einer Stelle stehen und sucht den Boden ab. | [belegt] [Wikipedia, Turmfalke](https://de.wikipedia.org/wiki/Turmfalke) |
| **Der Kopf bleibt über dem Fixpunkt.** Der Körper gleitet kurz nach hinten, bis der Hals gestreckt ist, dann holt ihn ein Flügelschlag wieder nach vorn. | [belegt] wie oben |
| Der Schwanz (Stoß) ist dabei breit gefächert und leicht nach unten geknickt. Die Flügel schlagen schnell und etwa waagerecht. | [belegt] wie oben und [Wikipedia, Rüttelflug](https://de.wikipedia.org/wiki/R%C3%BCttelflug) |
| Männchen: grauer Kopf, grauer Stoß mit schwarzer Endbinde. Größe 31 bis 37 Zentimeter. | [belegt] [NABU](https://www.nabu.de/tiere-und-pflanzen/voegel/portraets/turmfalke/) |
| Er nimmt ultraviolettes Licht wahr und brütet an Kirchtürmen und Gebäuden. | [belegt] NABU |
| Alter Turm in Ottweiler: 47 Meter hoch, davon 21 Meter Haube („Zibbelkapp“), Mauern 3 Meter dick. Die Seite erwähnt Wichhäuschen, nennt aber keine Zahl und keinen Grundriss. | [belegt] [ich-geh-wandern.de](https://www.ich-geh-wandern.de/ottweiler) |

Was daraus für die Form folgt:

* **Der Kopf ist der ruhige Punkt, wörtlich.** Alles andere am Vogel bewegt sich. Das ist die Brücke zwischen Richtung A (Punkt) und Richtung B (Vogel).
* Das Merkmal, an dem man den rüttelnden Turmfalken erkennt, ist nicht der Schnabel, sondern der **gefächerte Stoß**. Ein Vogelzeichen ohne Schnabelhaken, mit Punkt und Fächer, hält Abstand zu allen Mustern aus 2.2.
* Die Zahl der Wichhäuschen bleibt unbelegt. Ein Zeichen, das sie zitiert, wäre eine Behauptung ohne Beleg und läge zudem nah an der Drohne mit vier Rotoren.

## 5. Folgerungen: Maßstäbe für die Entwürfe

1. **Eine Idee, eine Eigenheit.** Punkt und Ring allein sind Allgemeingut. Der Entwurf braucht genau ein Merkmal, das aus Turm, Falke oder Messbild kommt.
2. **16 Pixel zuerst.** Raster mit 16 Einheiten, kein Strich und kein Abstand unter 1,5 Einheiten, Mitten und Radien auf halben Einheiten.
3. **Eine Farbe, geschlossene Flächen.** Ringe sind in den Dateien gefüllte Formen, keine Linien mit Stärke.
4. **Nicht Zielscheibe, nicht Auge, nicht WLAN, nicht Drohne, nicht At Zeichen.** Jede Runde wird darauf angesehen, auch unscharf und in klein.
5. **Kein Muster aus 2.2.** Kein Profilkopf, kein Sturzflug, keine Schwingen von vorn, kein Vogel im Ring, kein Buchstabe als Vogel.
6. **Schrift und Zeichen als ein Körper.** Strichstärke der Ringe aus der Stammstärke der Schrift, runde Form mit Überhang, Abstand nach optischem Gewicht.
7. **Beschreibung über den Zusatz.** „Drohnenservice“ steht in jeder Fassung mit Namen.
