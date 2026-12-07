# Designsystem Turmfalke Drohnenservice

Stand: 03.12.2026, Design Agent. Verbindlich für Logo Agent, Bild Agent und UI Agent.
Grundlage: `00_brief.md`, `01_naming/decision.json`, `03_content/voice-guide.md`, `site/src/styles/tokens.css` (Namen des Architekten).

Dateien in diesem Ordner:

| Datei | Inhalt | Für wen |
|---|---|---|
| `design-system.md` | dieses Dokument: Recherche, Entscheidungen, Maße aller Bausteine | alle |
| `tokens.css` | echte Werte für alle Tokens des Architekten, dazu 18 neue (mit NEU markiert), Schriften mit `@font-face` | UI Agent |
| `tokens.json` | dieselben Werte maschinenlesbar (erzeugt aus `tokens.css`) | UI Agent, Werkzeuge |
| `contrast-report.md` | 77 gerechnete Farbpaare, Prüfung der Wärmebild Skala (erzeugt, 0 Verstöße) | UI Agent, QA |
| `art-direction.md` | Bildsprache für KI Bilder, eigene Drohne, Wärmebild Regeln, neun Marken Visuals | Bild Agent, UI Agent |
| `logo-brief.md` | drei Konzeptrichtungen, Abstandsregeln, Größen, Farbvarianten | Logo Agent |
| `preview.html` | eine Datei ohne fremde Adressen: zeigt das ganze System und den ersten Bildschirm | alle |
| `preview/` | gerenderte PNG (Chrome), Prüfbilder, frühere Runden unter `preview/runden/` | alle |
| `visuals/brand-visuals.js` | Referenzcode der neun Marken Visuals (SVG aus Code) | UI Agent |
| `fonts/` | die vier Schriftdateien mit Lizenztext (SIL OFL 1.1) | UI Agent, Logo Agent |
| `scripts/` | Bau der Vorschau, Kontrastprüfung, Rendern, Icon Auszug | UI Agent, QA |
| `FAKTEN_OFFEN.md` | offene Punkte für Joel | Joel |

Rangfolge bei Widersprüchen: Briefing, dann Leitfaden für Texte (Wortlaute), dann dieses Dokument (Aussehen). Wo dieses Dokument und `preview.html` voneinander abweichen, gilt `tokens.css`.

---

> **Hinweis (07.12.2026):** Für Aussehen und Bewegung gilt die Fassung „Flugmodus“ (`redesign-flugmodus.md`): dunkle Seite, Signalgelb als laute Farbe, riesige Schrift, Scroll Szene. Sie geht diesem Dokument vor, wo sie widerspricht. Unverändert gelten hier: Schriften, Logo, Kennzeichnung der Bilder, Kontraste, die Regel „nie ein dauerhaft sichtbarer CTA“.

## 0. Kurzfassung

**Leitidee: der ruhige Punkt.** Ein ruhiger Punkt über dem Objekt. Darunter wird die Fläche zum Messbild. Der Turmfalke steht im Rüttelflug an einer Stelle in der Luft. Von dort wird lesbar, was unten liegt: als Höhenlinie, Raster, Wärmebild, Punktwolke.

**Persönlichkeit:** ruhig, genau, offen, bodenständig.

**Farben:**

| Rolle | Name | Wert | Token |
|---|---|---|---|
| Primärfarbe | Ultraviolett | `#502FB0` | `--ds-color-brand` |
| Aktionsfarbe (nur „Preis berechnen“) | Signalgelb | `#FFD60F` | `--ds-color-action` (NEU) |
| Text und dunkle Fläche | Nachtviolett | `#171234` | `--ds-color-ink`, `--ds-color-contrast` |
| Grafik und Fokus | Helles Ultraviolett | `#7552DB` | `--ds-color-accent`, `--ds-color-focus` |
| Seite | Weiß | `#FFFFFF` | `--ds-color-bg` |
| Ruhige Fläche | Papierviolett | `#F4F3FB` | `--ds-color-surface-muted` |
| Erfolg, Hinweis, Fehler | | `#036D3D`, `#974C00`, `#AA1E25` | `success`, `warning`, `danger` |
| Wärmebild Skala (nur Daten) | kalt bis heiß | `#171234`, `#5A2391`, `#D0357D`, `#FF9340`, `#FFEBD3` | `--ds-color-thermal-1` bis `-5` |

**Schriften:** Sofia Sans Condensed (Überschriften, Buttons, Preise) und Sofia Sans (Text). npm: `@fontsource-variable/sofia-sans-condensed`, `@fontsource-variable/sofia-sans`. Beide SIL OFL 1.1, variabel, selbst gehostet.

**Die fünf wichtigsten Regeln:**

1. Gelb heißt immer und nur „Preis berechnen“. Je Bildschirm höchstens ein gelber Button.
2. Rund ist nur der Punkt (und der Ring um ihn). Alle Flächen sind eckig mit 2 bis 10 px Radius.
3. Jedes Bild sagt, was es ist: Bildrahmen mit Plankopf (Art, Motiv, Sicht) oder Kennzeichnung im Bild.
4. Die Wärmebild Skala gehört den Daten. Sie färbt nie Buttons, Flächen oder Schmuck.
5. Text ist mindestens 18 px, Bedienflächen sind mindestens 48 px hoch, Zeilen höchstens rund 75 Zeichen lang.

### 0.1 Apple Fassung (04.12.2026, nach Joels Rückmeldung)

Joel: „Mach es ein bisschen im Apple Style, weil es zur Drohne passt.“ Und: „Mach NIE wieder einen dauerhaft sichtbaren Button (wie die feste Leiste ‚Preis berechnen‘), das drückt die Conversion. Call to Action Buttons immer nur dort, wo es passt, nie dauerhaft sichtbar.“ Diese Fassung geht den älteren Abschnitten vor, wo sie widersprechen:

| Thema | Neu | ersetzt |
|---|---|---|
| **Kein dauerhaft sichtbarer CTA** | Keine feste Leiste, kein Button in der Kopfzeile, nichts mit `position: fixed` oder `sticky`, das einen CTA trägt. CTAs nur im Inhalt, dort wo sie passen. | 3.3 Regel 2, 8.10, 8.11 |
| Kopfzeile | 56 px, Weiß leicht durchscheinend mit Unschärfe. Logo, wenige Punkte (Leistungen, Technik, Preise, Projekte, Über uns), Telefonsymbol. Am Handy ein ruhiges Vollbildmenü mit großen Punkten, ohne Button. | 8.10, 5.4 (keine Unschärfe) |
| Erster Bildschirm | zentriert: kleine Zeile, große kurze H1, ein Satz, gelbe Pille plus Link mit Pfeil, darunter ein großes Bild über die Breite (am Handy randlos) | 8.17 (zwei Spalten) |
| Typografie | Schriften bleiben (Sofia Sans Condensed für Überschriften, Sofia Sans für Text). Klare Stufen: H1 38 bis 80 px, H2 32 bis 56 px, H3 22 bis 28 px, Unterzeile 19 bis 24 px, große Zahl in Kacheln 36 bis 60 px. Zeilenabstand H1 und H2 1,04. Laufweite H1 und große Zahlen −0,018 em, H2 −0,01 em. Buttons in Sofia Sans 600. | 4.2, Laufweite 0 |
| Radien | weich und groß: 8 px (Kennzeichnung, Segment), 12 px (Felder, Kacheln der Strecke), 20 px (Bilder, Karten), 28 px (Bento Kacheln, Bühnenbilder, Rechner, Menü). Buttons und Umschalter sind Pillen. | 5.3 (eckig, keine Pillen) |
| Flächen | Weiß und Papierviolett im Wechsel, einzelne tiefdunkle Abschnitte in Nachtviolett nur für Technik (Block `tech`, auf Wunsch `stats` und `viewer`), nie zwei hintereinander. Abschlussblock hell, Fußzeile Papierviolett. | 3.6, 8.18, 8.20 |
| Kacheln | Bento Raster: Desktop vier Spalten, Handy zwei. Große Zahl, kleine Beschriftung, ein Satz Bedeutung. Keine Linien, nur Flächen. | Ledger Listen in `tech` und `stats` |
| Linien | keine Linien, wo Weißraum reicht. Linien bleiben in Tabellen, Fragen und Formularen. | 5.4 |
| Links | zweite Aktionen als Link mit Pfeil „Mehr erfahren ›“ (Icon `chevron-right`), ohne Unterstreichung, beim Zeigen unterstrichen. Links im Fließtext bleiben unterstrichen. | 8.2 |
| Bewegung | dezente Einblendung beim Scrollen (Überschriften steigen 32 px auf, Bühnenbilder wachsen von 94 auf 100 %), nur Bewegung, keine Deckkraft, ohne Skript (`animation-timeline: view()`). Aus bei `prefers-reduced-motion`. | 7 (kein Einblenden) |
| Bilder | groß und präsent: Bühnenbild im ersten Bildschirm, Bildbänder, Karten mit Bild. Bilder der Drohne zeigen die eigene neutrale Drohne, Zeile darunter „Symbolbild. Echte Aufnahmen der eigenen Maschine folgen.“ | 2.2 (Drohne nie Hauptbild), 6 |

### 0.2 Go Live Fassung (07.12.2026, Joel: „mehr Apple like, viele schöne Bilder“)

Geht 0.1 und den älteren Abschnitten vor, wo sie widersprechen. Umgesetzt im Branch `golive-design` (`site/src/styles/tokens.css`, `components.css`, `src/components/ui/PhotoTile.tsx`).

| Thema | Neu | ersetzt |
|---|---|---|
| Flächen | Weiß und **Silbergrau `#F5F5F7`** im Wechsel (Token `surface-muted`, neutral, damit Fotos tragen). Nachtviolett als Bühne für ein dunkles Kapitel je Seite: Technik, auf der Startseite direkt gefolgt vom Wärmebild (ein gemeinsames dunkles Kapitel) | Papierviolett `#F4F3FB`, „nie zwei dunkle hintereinander“ für Technik plus Wärmebild |
| Hauptbutton | **Pille in Ultraviolett `#502FB0`** mit weißer Schrift (8,84:1), auf der dunklen Bühne Helles Ultraviolett `#7552DB` (5,27:1). Signalgelb ist aus der Oberfläche genommen. Weiter höchstens drei Hauptbuttons je Seite, nie dauerhaft sichtbar | 3.3 Signalgelb |
| Typografie | H1 40 bis 88 px, H2 34 bis 68 px, Laufweite −0,022 em (H1) und −0,018 em (H2), Zeilenhöhe 1,02. Unterzeilen 19 bis 26 px in Grau. Überschriften in Lesetexten (Ratgeber) 30 bis 44 px | 0.1 Typografie |
| Bilder | Bühnenbild im ersten Bildschirm bis 1360 px breit (Handy randlos 1:1, Tablet 3:2, Desktop 16:9, Radius 32 px). Bildbänder ebenso breit. Kartenbilder Radius 28 px | 0.1 Bilder |
| Fotokacheln | Übersichten (Leistungen, Branchen, Ratgeber, Orte) als Bento Raster aus Fotokacheln: Bild füllt die Kachel, Titel und Preis in Weiß unten links auf einem Schutzverlauf in Nachtviolett (unter dem Text mindestens 72 % deckend, Weiß dort mindestens 7:1). Querverweise als Fotostreifen. Karten der Anwendungsfälle nehmen das Bild der verlinkten Seite | Karten mit kleinem Bild, Textlisten |
| Kennzeichnung | Glasschild oben links im Bild (Weiß auf Nachtviolett 62 %, 5,0:1), auf kleinen Flächen kurz: „KI Symbolbild“, „3D Rendering“, „Beispiel“. Unter großen Bildern die volle Zeile | weißes Schild unten links |
| Icons | Nutzenblöcke ohne Icons (keine Icon Raster), Ablauf mit großen Ziffern statt Punkten und Linien | 8.19, Icons im Nutzenblock |
| Lesetext | Freitext, Fragen und Antworten in einer zentrierten Lesespalte (46 rem und 50 rem), Kapitelkopf darüber | Überschrift links, Text rechts |
| Fehlendes Bild | Marken Visual aus Code. Auf Fotokacheln und in Bildbändern im Ton Nacht, damit es wie ein Bild wirkt. Nie ein leerer Kasten | |
| Neue Bildplätze | 41 Plätze für KI Fotos (Ausgangslage je Leistung und Branche, Ablauf je Leistung, Bildband je Ratgeber, Preise, Technik). Liste mit Format und Motiv: `04_images/neue-slots-golive.json` | |

---

## 1. Recherche

Methode: Auftritte gelesen mit WebFetch (liefert Text, Aufbau und Metadaten einer Seite, keine Farben und Schriften). Aussagen zu Farben anderer Marken stehen deshalb nur dort, wo ein Wert im Quelltext stand. Studien über Verlagsseiten, Semantic Scholar und Crossref. Abruf aller Quellen: 03.12.2026.

### 1.1 Was Marken technischer B2B Dienstleister stark macht

| Auftritt | Beobachtung | Lehre für Turmfalke |
|---|---|---|
| [Pix4D](https://medium.com/@Pix4D/a-new-identity-pix4d-rebrands-for-its-10-year-anniversary-cdec5333084c) (Photogrammetrie, Schweiz) | Das Zeichen kommt aus dem Verfahren (Dreiecke der Triangulation), nicht aus dem Gerät. Grund für den Umbau war die Lesbarkeit in kleinen Größen. Der Markenleitfaden ist öffentlich und regelt Schutzraum über die Schrifthöhe ([brand.pix4d.com](https://brand.pix4d.com/guidelines/logo)). | Motiv aus dem Messbild ableiten. Logo zuerst in 16 px prüfen. |
| [NavVis](https://www.navvis.com) (Laserscanning, München) | Der erste Satz benennt den Kundennutzen als Gegensatz zwischen Plan und Wirklichkeit. Vertrauen über Normen und über Beispieldaten zum Herunterladen. | Beispielbericht als zweiter Button ist der richtige Vertrauensträger. |
| [Propeller](https://www.propelleraero.com) (Erdbau, Australien) | Eine einzige kräftige Farbe im Quelltext (`theme-color #ffDD00`), sonst ruhig. Sprache ohne Fachjargon. Zeigt Ergebnisse (Mengen, Abtrag), nicht Drohnen. | Eine Signalfarbe genügt. Ergebnis zeigen, nicht Gerät. |
| [Cyberhawk](https://thecyberhawk.com) (Inspektion, Schottland) | Greifvogel nur im Namen. Das Zeichen ist abstrakt (Winkel), kein Vogelbild. Belege über Zahlen und Kundenlogos. | Der Name trägt den Vogel. Das Zeichen muss ihn nicht abbilden. |
| [Raptor Maps](https://raptormaps.com) (Solar, USA) | Auch hier kein Vogel im Bild. Ergebnis als Karte der Anlage (digitaler Zwilling). | Karte und Aufsicht als Bildform für PV. |
| [SKYMODEL](https://skymodel.de/en/pv-thermografie/) (PV Thermografie, Deutschland) | Preis steht auf der Seite. Bericht mit Kennzahl je Modul, Beispielbericht als PDF, Verweis auf Normen. | Preis und Beispielbericht sind in Deutschland schon Maßstab der Besten. |
| [Airteam](https://www.airteam.ai) (Dachaufmaß, Berlin) | Laute Zahlen, Du Ansprache, Logowand, 3D Beispiel zum Drehen. | Das drehbare Beispiel übernehmen, die Lautstärke nicht (wir haben keine Zahlen). |
| [DroneDeploy](https://www.dronedeploy.com) | Vollflächiges Baustellenbild, eine Zahl, Logowand, Zitate mit Namen. Überschriften aus Schlagworten. | Aufbau gängig. Ohne Belege wirkt er leer. Wir brauchen eine Form, die ohne Logos trägt. |
| [Skydio](https://www.skydio.com) | Produktbühne: Gerät groß, Sätze kurz. | Gegenmodell. Für einen Dienstleister ohne eigenes Gerät falsch. |
| [Flyability](https://www.flyability.com) | Ablauf in drei Schritten, Fragen und Antworten, Hauptaktion nach jedem Abschnitt wiederholt. | Wiederholung der Hauptaktion bestätigt (Briefing Abschnitt 10). |
| [schlaich bergermann partner](https://www.sbp.de) (Ingenieurbüro, Stuttgart) | Jedes Bild trägt sichtbar den Namen des Fotografen. Das gibt den Seiten etwas Dokumentarisches. | Bildnachweis als Gestaltungsmittel: daraus wird unser Plankopf. |
| [Zeitview](https://techcrunch.com/2023/02/07/drone-imagery-firm-dronebase-rebrands-to-zeitview-lands-55m-investment) (früher DroneBase) | Hat „Drone“ aus dem Namen genommen, weil das Wort auf das Werkzeug verengt. | Bestätigt die Linie des Namings: Ergebnis vor Gerät. |

Was die Starken gemeinsam haben:

1. **Ein Motiv aus der eigenen Arbeit** (Dreieck, Karte, Scan), kein Bild des Werkzeugs.
2. **Wenig Farbe, streng geführt.** Eine Signalfarbe, sonst Schwarz, Weiß, Grau.
3. **Ergebnisse sind anfassbar:** Beispieldaten, Beispielbericht, Viewer.
4. **Nachweise am Bild** (Quelle, Urheber, Art der Darstellung).
5. **Lesbarkeit in klein** entscheidet über das Zeichen.

### 1.2 Wettbewerb im Saarland und in Rheinland-Pfalz

| Anbieter | Befund aus dem Quelltext | Einordnung |
|---|---|---|
| [SaarDrones](https://www.saardrones.de) (Bexbach, laut Seite Merchweiler) | Stärkster fachlicher Auftritt der Region: Inspektion, Innenraum, Kanal, PV Thermografie. Keine Preise. Hauptaktion „Jetzt Anfrage stellen“. Aufbau deutet auf einen Baukasten. | Fachlich ernst, in der Form austauschbar. |
| [Drohnen-Saarland](https://www.drohnen-saarland.de) (Schmelz) | Überschrift „Die Welt von oben“. Baukasten von IONOS (`MyWebsite NOW`). Bilder ohne Alternativtext. Formularbutton heißt „Send“. Keine Preise. | Vorlage. |
| [SaarCopter](https://saarcopter.saarland) (Wallerfangen) | Eigener Bau. Überschrift „Erweitern Sie Ihre Perspektive.“ Preise ab 189 € genannt. Freigestellte Drohne im Flug als Bild. Abzeichen mit Jahreszahl, Flugstunden, Lizenz. Nur Foto, Video, 360 Grad, kein Wärmebild. | Bester Auftritt für Luftbilder, anderes Feld. |
| [Falcon Eye](https://falcon-eye.de) (Saarbrücken) | Eigener Bau, dunkel (`theme-color #161b21`), Oberfläche wie ein Cockpit (Anzeigen für Höhe und Tempo). Leitbild „zwei Augen, ein Falke“, Bilddatei `bird.png`. FPV Film und Webdesign. | Falke und Auge sind hier besetzt. Dunkel und verspielt. Unser Auftritt muss hell, ruhig und ohne Auge sein. |
| [Skylyse](https://www.skylyse.de) (Dannstadt) | Baukasten (Jimdo). Agrardrohnen und Feldroboter. | Anderes Feld. |
| [Nahecopter](https://www.nahecopter.de) (bei Bad Kreuznach) | Baukasten (Jimdo). Überschrift „Willkommen bei NAHECOPTER“. Breites Angebot bis Thermografie und Kitzrettung. Keine Preise. | Breites Angebot, schwache Form. |
| Muth Engineering ([Bericht der Pfalzwerke](https://www.pfalzwerke-netz.de/unternehmen/blog/thermografie-drohne-waermebild-aus-der-Luft_a573661)) | Tochter eines Netzbetreibers, fliegt Thermografie für Gemeinden in der Pfalz. | Zeigt den Bedarf bei Kommunen. Kein Markenauftritt. |

**Austauschbar in der Region:** Baukastenseiten, Überschriften über „Perspektive“ und „von oben“, die Drohne als Hauptbild, Abzeichen mit Lizenzklassen, „Jetzt anfragen“ ohne Preis, das Wortfeld Sky, Aero, Copter, Eye (Naming Bericht 1d).
**Frei:** Preis und Rechner als erste Aktion, Beispielbericht, Wärmebild als Bildsprache, eine helle ruhige Seite mit eigener Schrift, Kennzeichnung jedes Bildes.
Farben der Wettbewerber ließen sich mit unseren Mitteln nicht auslesen (Ausnahme Falcon Eye, dunkel). Die Aussage „niemand in der Region nutzt Violett“ ist deshalb **ungeprüft** und steht in `FAKTEN_OFFEN.md`.

### 1.3 Lesbarkeit und Bedienung: was belegt ist

| Regel | Beleg | Umsetzung |
|---|---|---|
| Text braucht 4,5:1, großer Text (ab 24 px oder 18,5 px fett) 3:1. Werte nicht runden. | [WCAG 2.2, 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | Alle Paare gerechnet, kleinster Textwert 4,94:1 (`contrast-report.md`). |
| Ränder, Icons, Fokusring brauchen 3:1. Ein Button mit lesbarer Beschriftung braucht keinen eigenen Rand. | [WCAG 2.2, 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | Rand der Felder 3,69:1. Signalgelb auf Weiß hat nur 1,41:1, die Beschriftung darauf 12,69:1: zulässig. Zusätzlich Unterkante als Kontur. |
| Ziele mindestens 24 × 24 px (AA), empfohlen 44 × 44 px. | [WCAG 2.2, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | Kleinste Tippfläche 48 px (`--ds-tap`). |
| 48 px Tippfläche mit rund 8 px Abstand entspricht etwa einer Fingerkuppe (9 mm). | [web.dev](https://web.dev/articles/accessible-tap-targets), [NN/g](https://www.nngroup.com/articles/touch-target-size/) (1 cm × 1 cm) | Buttons 48 und 56 px, Abstand zwischen Buttons 12 px. |
| Der Fokus darf nicht ganz verdeckt sein, auch nicht von festen Leisten. Technik: `scroll-padding`. | [WCAG 2.2, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | `scroll-padding-top` (Kopfzeile) und `scroll-padding-bottom` (feste Leiste). |
| Was man zieht, muss auch ohne Ziehen gehen (Tippen auf die Spur, Tasten). | [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | Wärmebild Schieber: Tippen auf das Bild setzt die Kante, zwei Tasten, Pfeiltasten (Abschnitt 8.21). |
| Zeilen höchstens 80 Zeichen (AAA), bewährt 50 bis 75. | [WCAG 2.2, 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html), [Baymard](https://baymard.com/blog/line-length-readability) | Lesebreite 36rem: gemessen 74 Zeichen bei 18 px Sofia Sans. Am Handy 42 Zeichen. |
| Größere Schrift liest sich am Bildschirm besser. Empfehlung für textlastige Seiten: 18 px und mehr. | [Rello, Pielot, Marcos 2016](https://doi.org/10.1145/2858036.2858204) (Zusammenfassung über Semantic Scholar, Volltext nicht geprüft) | Fließtext 18 px auf allen Geräten. |
| GOV.UK setzt Fließtext mit 19 px, auch am Handy, kleinste Stufe 16 px. | [GOV.UK Design System](https://design-system.service.gov.uk/styles/type-scale/) | Unsere kleinste Stufe: 14 px, nur für Kennzeichnungen. Hinweise 16 px. |
| Unter 16 px Schrift im Feld zoomt Safari am iPhone beim Antippen. | [CSS-Tricks](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/) | Felder 18 px. |
| Dunkle Schrift auf hellem Grund ist für Jung und Alt im Vorteil. | [Piepenbrock u. a. 2013](https://doi.org/10.1080/00140139.2013.790485) (Titel und Zusammenfassung, Volltext nicht geprüft) | Heller Standard. Dunkle Blöcke nur als Akzent mit wenig Text. |
| Platzhalter ersetzen keine Beschriftung: sie verschwinden, haben wenig Kontrast, wirken wie ausgefüllt. | [NN/g](https://www.nngroup.com/articles/form-design-placeholders/) | Beschriftung immer über dem Feld. Platzhalter nur als Beispielwert. |
| Fehler am Feld, in Worten, mit Lösung. Eingaben bleiben stehen. Keine Wörter wie „ungültig“. | [GOV.UK](https://design-system.service.gov.uk/components/error-message/) | Abschnitt 8.6. Deckt sich mit dem Leitfaden für Texte 6.5. |
| Prüfen beim Verlassen des Felds, nicht beim Tippen. Meldung verschwindet sofort nach der Korrektur. 31 % der getesteten Shops prüfen gar nicht am Feld. | [Baymard](https://baymard.com/blog/inline-form-validation) | Abschnitt 8.6. |
| Vier Dinge machen eine Seite glaubwürdig: Qualität der Gestaltung, Offenheit vorab (Preise, Kontakt), vollständige aktuelle Inhalte, Verbindung zum übrigen Netz. | [NN/g](https://www.nngroup.com/articles/trustworthy-design/) | Preis im ersten Bildschirm, Telefonnummer immer sichtbar. |
| Der erste Eindruck entsteht in etwa 50 ms. | [Lindgaard u. a. 2006](https://tandfonline.com/doi/abs/10.1080/01449290500330448), [Nature](https://www.nature.com/news/2006/060109/full/news060109-13.html) | Erster Bildschirm ist ruhig: eine Überschrift, ein gelber Punkt, ein Bild. |
| Wenig Komplexität und vertrauter Aufbau gefallen am besten, schon nach 17 bis 50 ms. | [Tuch u. a. 2012](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/38315.pdf) | Aufbau bleibt gewohnt (Logo links, Menü, Button rechts). Eigen ist die Form, nicht die Bedienung. |
| Komplexität und Buntheit erklären rund die Hälfte der Streuung im ersten Urteil (548 Personen, 450 Seiten). | [Reinecke u. a. 2013](https://doi.org/10.1145/2470654.2481281) | Zwei Farbtöne in der Oberfläche, Buntheit nur im Wärmebild. |
| Schriften selbst hosten, WOFF2, nur nötige Zeichen, gezielt vorladen, Ersatzschrift mit `size-adjust`. | [web.dev](https://web.dev/articles/font-best-practices), [Fontsource](https://fontsource.org/docs/getting-started/introduction) | Abschnitt 4.6. |
| Google Fonts vom Google Server ohne Einwilligung: 100 € Schadensersatz. | [LG München I, 20.01.2022, 3 O 17493/20](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612) | Kein Aufruf fremder Schriftserver. |

### 1.4 Farbpsychologie: was belegt ist und was Folklore

**Belegt (mit Grenzen):**

* Farbe und Gefühl sind über Kulturen hinweg ähnlich verknüpft: 4.598 Personen aus 30 Ländern, mittlere Übereinstimmung r = 0,88, mit Abweichungen je Sprache und Lage ([Jonauskaite u. a. 2020](https://doi.org/10.1177/0956797620948810)). Das sind **Zuordnungen**, kein Kaufverhalten.
* Farbton, Sättigung und Helligkeit prägen, wie eine Marke eingeschätzt wird. Vier Studien, Titelbefund: Rot wirkt aufregend, Blau kompetent ([Labrecque und Milne 2012](https://link.springer.com/article/10.1007/s11747-010-0245-y)). Effektgrößen standen in der abrufbaren Fassung nicht, deshalb leiten wir daraus keine Zahl ab.
* Die Forschung ist eine Übersichtsarbeit wert, bleibt aber stark vom Zusammenhang abhängig ([Elliot und Maier 2014](https://doi.org/10.1146/annurev-psych-010213-115035), nur Titel und Themen geprüft).
* Farbe wirkt auf Vertrauen und Zufriedenheit mit einer Website, je nach Kultur verschieden ([Cyr, Head, Larios 2010](https://doi.org/10.1016/j.ijhcs.2009.08.005), nur Zusammenfassung geprüft).
* Was sich von seiner Umgebung abhebt, wird eher bemerkt und behalten (Isolationseffekt, [Hedwig von Restorff 1933](https://lawsofux.com/von-restorff-effect/)). Die Quelle warnt selbst: nie nur über Farbe unterscheiden.
* Regenbogenskalen verzerren Daten. Eine gute Skala steigt gleichmäßig in der Helligkeit, bleibt bei Farbfehlsichtigkeit und in Grau lesbar. Etwa 8 % der Männer und 0,5 % der Frauen sehen Farben eingeschränkt ([Crameri u. a. 2020](https://www.nature.com/articles/s41467-020-19160-7), [matplotlib](https://matplotlib.org/stable/users/explain/colors/colormaps.html)).

**Folklore:**

* „Eine bestimmte Buttonfarbe verkauft am besten.“ Der bekannte Test (roter Button schlägt grünen um 21 %, rund 2.000 Besuche) lief auf einer Seite, die sonst grün war. Entscheidend war der Abstand zur Umgebung, nicht der Farbton ([CXL](https://cxl.com/blog/which-color-converts-the-best/)).
* „Blau schafft Vertrauen“ als Gesetz. Es gibt Hinweise auf Zuordnungen, keinen Beleg, dass ein blauer Dienstleister mehr Anfragen bekommt. Blau ist in der Branche zudem die Normalfarbe und unterscheidet nicht.
* Prozentzahlen wie „Farbe entscheidet zu 90 % über den Kauf“. Dafür haben wir keine prüfbare Quelle gefunden und verwenden sie nicht.

**Folgerung:** Wir begründen keine Farbe mit ihrer angeblichen Wirkung. Die Primärfarbe begründen wir mit Herkunft und Unterscheidung, die Aktionsfarbe mit dem Abstand zu allem anderen (gerechnet in `contrast-report.md`), die Skala mit Lesbarkeit.

### 1.5 Schriften: geprüfte Kandidaten

Geprüft mit `npm view` (alle vorhanden, alle `OFL-1.1`, Version 5.3.0 oder 5.3.1) und mit fontTools an den Dateien der Pakete (Teilmenge latin).

| Schrift (Paket `@fontsource-variable/…`) | Achsen | Datei latin | Tabellenziffern | Befund |
|---|---|---|---|---|
| **sofia-sans-condensed** | wght 1 bis 1000 | 40 KB | ja (`tnum`) | **gewählt für Überschriften.** 23 Zeichen passen bei 33 px in 328 px. Ziffern ruhig, Null ohne Strich. |
| **sofia-sans** | wght 1 bis 1000 | 39 KB | ja | **gewählt für Text.** Gleiche Familie, 0,433 em je Zeichen (deutscher Text), x Höhe 0,488. |
| sofia-sans-semi-condensed | wght | 41 KB | ja | zu breit für lange Wörter am Handy (höchstens 31 px bei 23 Zeichen). |
| archivo | wght, wdth 62 bis 125 | 88 KB | ja | gute Alternative, aber doppelt so schwer und im Bild gewöhnlicher. |
| mona-sans, hubot-sans | wdth, wght | 96 und 91 KB | ja | Null mit Strich in der Standardform, nicht abschaltbar: für Preise ungeeignet. |
| encode-sans | wght, wdth 75 bis 125 | 44 KB | ja | freundlich, aber bei schmalster Weite zu breit (23 Zeichen stoßen an). |
| atkinson-hyperlegible-next | wght | 33 KB | ja | Null mit Strich: für Preise ungeeignet. |
| instrument-sans | wdth, wght | 56 KB | ja | fällt durch: keine Hochzahlen ² ³, kein ±. |
| ibm-plex-sans | wght, wdth | 64 KB | kein Schalter | stark mit IBM verbunden. |
| source-sans-3 | wght | 28 KB | Standard | sehr gut lesbar, wirkt neben der schmalen Überschrift aber fremd. |
| inter (Platzhalter des Architekten) | wght, opsz | 47 KB | ja | allgegenwärtig. 23 Zeichen passen am Handy nur bis 26,8 px: die Platzhalter H1 mit 32 px würde brechen. |

Warum Sofia Sans:

* **Herkunft passt zum Messbild.** Laut Hersteller steht sie in der Tradition technischer Serifenloser des frühen 20. Jahrhunderts, mit weichen Ecken ([Lettersoup, GitHub](https://github.com/lettersoup/Sofia-Sans)). Aus derselben Formenwelt stammt die deutsche Normschrift DIN 1451 (Grundlage von 1906, bekannt von Ortsschildern und Technik, [Wikipedia](https://de.wikipedia.org/wiki/DIN_1451)). Handwerker, Planer und Bauleute lesen diese Formen täglich auf Plänen und Schildern.
* **Die schmale Weite löst ein deutsches Problem.** Unsere Hauptkeywords sind lang: Baustellendokumentation (23 Zeichen), Gebäudethermografie (19), Industrieinspektion (19). Gemessen passen 23 Zeichen bei 360 px Bildschirmbreite bis 36,7 px Schriftgröße in eine Zeile. Mit Inter wären es 26,8 px.
* **Verwandt mit der Mutter, aber leiser.** MindWebMedia setzt Anton (schmal, sehr fett). Sofia Sans Condensed ist ebenfalls schmal, aber technisch und ruhig.
* **Eine Familie, zwei Weiten.** Das genügt (zusammen 79 KB zum Vorladen).

Fehlende Zeichen in den latin Dateien aller Kandidaten: ≤ ≥ ≈ ✓ → ‰ und das schmale geschützte Leerzeichen. Folge: siehe 4.5.

### 1.6 Grenzen der Recherche

* WebFetch liefert Text, keine Bilder. Farben, Schriften und Logos fremder Auftritte sind nur dort belegt, wo sie im Quelltext standen.
* PubMed, ACM und Taylor und Francis ließen den Abruf nicht zu. Bei fünf Studien stützen wir uns auf Titel und Zusammenfassung (jeweils vermerkt).
* Das gemeinsame Suchkontingent war am Ende aufgebraucht. Nicht mehr recherchiert: Literatur zu unterscheidbaren Markenzeichen (Ehrenberg Bass Institut) und ein Bildabgleich bekannter Falkenlogos. Beides ist für den Logo Agenten vermerkt (`logo-brief.md`, Abschnitt 7).

---

## 2. Marke

### 2.1 Persönlichkeit

| Eigenschaft | So zeigt sie sich | So nicht |
|---|---|---|
| **Ruhig** | Viel Weiß, eine Überschrift, ein gelber Punkt. Nichts bewegt sich von selbst, außer einmal beim Laden. Bilder ohne Horizont und Dramatik. | Kamerafahrten, Zähler, die hochlaufen, Verläufe als Schmuck, Bildwechsel im Kopf. |
| **Genau** | Zahl mit Einheit, Maßlinie, Legende, Tabellenziffern in Spalten. Ecken sind Ecken. | „circa“, „bis zu“ ohne Wert, runde Kacheln, Icons ohne Aussage. |
| **Offen** | Preis im ersten Bildschirm. Jedes Bild trägt seine Art (Beispiel, Symbolbild). Grenzen der Leistung stehen im Kasten. | Sterne, Siegel, Logowände, „bekannt aus“, Bilder, die wie Kundenprojekte wirken. |
| **Bodenständig** | Sie Ansprache, deutsche Wörter, Schrift wie auf Plan und Schild, Landschaft und Dächer der Region. | Start-up Ton, englische Schlagworte, Science Fiction, Cockpit Optik. |

### 2.2 Leitidee: der ruhige Punkt

> Ein ruhiger Punkt über dem Objekt. Darunter wird die Fläche zum Messbild.

Herleitung: Der Turmfalke steht im Rüttelflug in der Luft, um den Boden zu lesen, und er sieht ultraviolettes Licht, also mehr als wir ([NABU](https://www.nabu.de/tiere-und-pflanzen/voegel/portraets/turmfalke/)). Die Drohne tut dasselbe: Sie steht über dem Dach und macht aus der Fläche ein Bild, das man messen kann. Der Alte Turm in Ottweiler trägt eine spitze Haube, die „Zibbelkapp“ ([ich-geh-wandern.de](https://www.ich-geh-wandern.de/ottweiler)). Von oben gesehen ist eine Turmspitze ein Punkt mit Ringen. Dasselbe Bild ergeben die Höhenlinien eines Hügels, die Isothermen um eine heiße Zelle und die Entfernungsringe um Ottweiler. Diese eine Form verbindet Turm, Falke und Messbild. Nur diese Marke kann sie so begründen.

Drei Regeln folgen daraus. Sie gelten für Logo, Bild und Oberfläche:

1. **Punkt und Ringe.** Rund ist nur der Punkt und was ihn umgibt: Höhenlinie, Isotherme, Entfernungsring, Auswahlpunkt, Befundpunkt, Schrittpunkt. Alles andere ist eckig. Ringe sind nie eine Zielscheibe: höchstens drei bis fünf, aus der Mitte gerückt oder unregelmäßig, mit Wert beschriftet.
2. **Blick von oben.** Bilder und Grafiken zeigen das Objekt in der Aufsicht oder steil von oben. Kein Horizont, kein Himmel als Motiv. Jedes Bild hat eine Legende wie ein Plan (Plankopf).
3. **Kühl ist Ruhe, Gelb ist Handlung.** Die Oberfläche lebt von Weiß und Ultraviolett, der kalten Seite der Wärmebild Skala. Die warme Seite der Skala gehört den Daten. Aus beidem fällt genau eine Farbe heraus: Signalgelb für den Hauptbutton.

Wo der Punkt sichtbar wird: Aufzählung der Belege im ersten Bildschirm, gewählte Kachel, Stand im Fortschritt, Befundpunkte im Bild, Basis Ottweiler in der Karte, Gipfelpunkt in den Höhenlinien, Mitte der eigenen Drohne.

Was die Leitidee verbietet: Fadenkreuz, Zielscheibe, Auge, Schwingen, Krallen, Sucherrahmen, Cockpit Anzeigen, Himmel mit Wolken, Drohne als Hauptbild.

### 2.3 Verhältnis zu MindWebMedia

| | MindWebMedia | Turmfalke Drohnenservice |
|---|---|---|
| Grundton | Schwarz | Weiß, dunkle Blöcke in Nachtviolett `#171234` |
| Farbe | Blau `#35B9FF` | Ultraviolett `#502FB0` (im OKLCH Farbkreis rund 50 Grad weiter Richtung Violett), dazu Signalgelb |
| Überschrift | Anton (schmal, sehr fett, laut) | Sofia Sans Condensed 700 (schmal, technisch, ruhig) |
| Text | Montserrat (geometrisch, breit) | Sofia Sans (schmaler, an Normschrift angelehnt) |

Verwandt sind die kühle Farbfamilie und die schmale Überschrift. Verschieden sind Grundton, Farbton und Lautstärke. Im Fuß der Seite steht „Eine Marke der {firma}“ ohne Logo der Agentur (Rechtsträger offen, siehe `03_content/FAKTEN_OFFEN.md`).

---

## 3. Farben

Alle Werte stehen in `tokens.css`. Kontraste: `contrast-report.md` (77 Paare, 0 Verstöße). Die Helligkeit in Klammern ist die OKLCH Helligkeit.

### 3.1 Drei Farbwelten

| Welt | Farben | Wo | Nie |
|---|---|---|---|
| **Oberfläche** | Weiß, Papierviolett, Nachtviolett, Ultraviolett | Flächen, Text, Links, Auswahl, Icons, Vollbutton im Formular | |
| **Daten** | Wärmebild Skala in fünf Stufen | Wärmebilder, Marken Visuals im Ton Nacht, Legende, Viewer | als Button, Fläche, Verlauf im Hintergrund, Icon |
| **Handlung** | Signalgelb | Hauptbutton „Preis berechnen“ (CTA mit `intent: calculator`) im ersten Bildschirm, in einem Block der Seitenmitte, im Abschlussblock und im Rechner, nie dauerhaft sichtbar | für irgendetwas anderes: Hinweis, Markierung, Hervorhebung, Icon, Bild |

### 3.2 Oberfläche

| Token | Name | Wert | Helligkeit | Einsatz | Kontrast |
|---|---|---|---|---|---|
| `bg`, `surface` | Weiß | `#FFFFFF` | 1,00 | Seite, Karten, Kopfzeile | |
| `surface-muted` | Papierviolett | `#F4F3FB` | 0,97 | Blöcke mit `tone: muted`, Ergebnis des Rechners | Text 16,26:1 |
| `surface-strong` | | `#E8E6F5` | 0,93 | Tabellenkopf, Umschalter, gesperrter Button | Text 14,56:1 |
| `line` | | `#D9D6E9` | 0,88 | Trennlinie, Kartenrand (Dekor) | |
| `line-strong` | | `#8582A0` | 0,62 | Rand von Feld und Kachel | 3,69:1 auf Weiß |
| `ink-subtle` | | `#625F7E` | 0,50 | Hinweise, Beschriftung | 6,07:1 |
| `ink-muted` | | `#474363` | 0,40 | Nebentext | 9,33:1 |
| `ink`, `contrast` | Nachtviolett | `#171234` | 0,21 | Text, Überschrift, dunkle Fläche, Rand des Rahmenbuttons | 17,91:1 |
| `brand`, `link`, `info` | Ultraviolett | `#502FB0` | 0,43 | Links, Auswahl, Icons, Vollbutton, Schrittpunkte | 8,84:1, Weiß darauf 8,84:1 |
| `brand-hover` | | `#3E1F8F` | 0,36 | Zeigen | 11,68:1 |
| `brand-active` (NEU) | | `#2F1273` | 0,30 | Gedrückt | 14,43:1 |
| `brand-soft`, `info-soft` | Markenfläche | `#F0EEFE` | 0,96 | gewählte Kachel, Infokasten | Ultraviolett darauf 7,73:1 |
| `accent`, `focus` | Helles Ultraviolett | `#7552DB` | 0,55 | Linien in Grafiken, Fokusring | 5,27:1 |
| `accent-soft` | | `#E9E4FE` | 0,93 | Flächen in Grafiken | |

Warum Ultraviolett:

* **Herkunft.** Der Turmfalke sieht ultraviolettes Licht (NABU). Unsere Kamera sieht Wärme. Beides ist „mehr sehen“. Ultraviolett ist außerdem die kalte Seite jeder Wärmebild Skala: Die Oberfläche steht in der Farbe, die im Wärmebild „alles in Ordnung“ heißt.
* **Unterscheidung.** Die Branche trägt Blau, Schwarz mit Gelb oder Orange. Die Mutter trägt Himmelblau. Violett ist nah genug an Blau, um technisch zu wirken, und weit genug weg, um nicht verwechselt zu werden.
* **Abstand zur Vorlage.** Das übliche Violett aus Baukästen ist heller und greller (zum Beispiel `#6366F1`). Unser Ton ist dunkler (Helligkeit 0,43) und wird nie als Verlauf eingesetzt.

### 3.3 Handlung: Signalgelb

| Token | Wert | Einsatz | Schrift darauf (`on-action` `#171234`) |
|---|---|---|---|
| `action` (NEU) | `#FFD60F` | Fläche | 12,69:1 |
| `action-hover` (NEU) | `#F2C50C` | Zeigen | 10,89:1 |
| `action-active` (NEU) | `#E6B701` | Gedrückt | 9,50:1 |
| `action-edge` (NEU) | Nachtviolett mit 24 % Deckkraft | 2 px Unterkante innen | |

Warum Gelb:

* **Größter Abstand zur Oberfläche.** Gelb liegt im Farbkreis dem Violett gegenüber. Belegt ist nicht eine „beste Farbe“, sondern der Abstand zur Umgebung (1.4).
* **Höchste Lesbarkeit der Beschriftung.** Dunkle Schrift auf Gelb: 12,69:1.
* **Vertraut auf der Baustelle.** Zollstock, Wasserwaage, Messgerät, Baumaschine. Gelb ist dort die Farbe des Werkzeugs.
* **Trägt auf Hell und Dunkel.** Derselbe Wert auf Weiß und auf Nachtviolett (dort 12,69:1 gegen die Fläche).

Regeln:

1. **Nur der Hauptbutton.** Kein gelbes Icon, kein gelber Marker, keine gelbe Unterstreichung, kein gelber Hinweis. Auch Fotos und KI Bilder meiden Gelb als auffällige Farbe (`art-direction.md`).
2. **Höchstens drei gelbe Buttons je Seite, nur im Inhalt** (erster Bildschirm, ein Block in der Seitenmitte, Abschluss). Nie dauerhaft sichtbar: keine feste Leiste, kein gelber Button in der Kopfzeile (Apple Fassung 0.1, Regel von Joel vom 04.12.2026).
3. **Nie nur Farbe.** Der Button trägt immer die Beschriftung „Preis berechnen“. In Graustufen bleibt er als gefüllte Fläche neben dem Rahmenbutton erkennbar (`preview/pruefung-graustufen-handy-390.png`).
4. **Abstand gerechnet.** Die nächste andere Farbe liegt im OKLab Farbraum 0,133 entfernt (Hinweis im dunklen Ton), die Wärmebild Skala 0,120. Verlangt sind 0,10. Das Skript bricht ab, wenn eine neue Farbe dem Gelb zu nahe kommt. Genau so fiel in der Arbeit ein zu gelber Hinweiston auf und wurde ersetzt.

### 3.4 Zustände

| Zustand | Text und Icon | Helle Fläche | Einsatz |
|---|---|---|---|
| Erfolg | `#036D3D` (6,44:1) | `#DFF8E6` | bestätigte Eingabe, Bestätigung nach dem Absenden |
| Hinweis | `#974C00` (6,27:1) | `#FFEDD9` | Grenze der Leistung, Wetter, Befund „Beobachten“ |
| Fehler | `#AA1E25` (7,19:1) | `#FFEBEA` | Feldfehler, Befund „Zuerst prüfen“ |
| Info | Ultraviolett | `#F0EEFE` | „Gut zu wissen“ |

Die drei Stufen der Prioritätenliste (Leitfaden für Texte 5.2) tragen: „Zuerst prüfen“ Fehlerfarbe, „Beobachten“ Hinweisfarbe, „Unauffällig“ Erfolgsfarbe. Immer mit Wort und Icon, nie nur als Farbpunkt.

### 3.5 Daten: Wärmebild Skala

| Token | Wert | Helligkeit | Schritt |
|---|---|---|---|
| `thermal-1` (kalt) | `#171234` | 0,211 | |
| `thermal-2` | `#5A2391` | 0,399 | +0,189 |
| `thermal-3` | `#D0357D` | 0,585 | +0,186 |
| `thermal-4` | `#FF9340` | 0,765 | +0,180 |
| `thermal-5` (heiß) | `#FFEBD3` | 0,950 | +0,185 |

* Die Helligkeit steigt in gleichen Schritten. Geprüft an 81 Stützstellen, auch für simulierte Protanopie, Deuteranopie und Tritanopie.
* `thermal-1` ist dieselbe Farbe wie die dunkle Fläche. Wärmebild Visuals stehen deshalb ohne sichtbaren Rand auf dunklen Blöcken.
* Das heiße Ende ist **Glutweiß, kein Gelb.** So bleibt Signalgelb auch neben einem Wärmebild einzig.
* Zwischenwerte immer in OKLab mischen (`linear-gradient(in oklab, …)` oder die Funktion `makeThermal` in `visuals/brand-visuals.js`), nie in sRGB: dort entstehen graue Löcher zwischen Violett und Orange.
* Echte Wärmebilder aus der Auswertung behalten die Palette der Software. Die Skala gilt für erzeugte Darstellungen und Diagramme.

### 3.6 Dunkle Blöcke (`data-tone="contrast"`)

Fläche Nachtviolett `#171234`, Karten darauf `#241D47`, betonte Fläche `#332D5E`. Text Weiß (17,91:1), Nebentext `#CECAE6` (11,27:1), Hinweise `#ABA6C8` (7,69:1). Marke wird zu Flieder `#D4C9FB` (11,55:1), Fokusring ebenfalls. Linien Weiß mit 16 % und 50 % Deckkraft (starker Rand 5,19:1). Erfolg `#7FE4A5`, Hinweis `#FFB079`, Fehler `#FF9F9F`.

Einsatz: höchstens zwei dunkle Blöcke je Seite und nie zwei hintereinander. Gedacht für den Viewer (Wärmebilder leuchten auf Dunkel), für den Abschlussblock und für die Fußzeile. Der erste Bildschirm ist immer hell.

---

## 4. Typografie

### 4.1 Familien und Schnitte

| Rolle | Schrift | Schnitt | Token |
|---|---|---|---|
| Überschriften H1 bis H4, Buttons, Preiszahl, Schrift in Grafiken | Sofia Sans Condensed Variable | 700 | `--ds-font-display`, `--ds-font-weight-heading` |
| Fließtext | Sofia Sans Variable | 400 | `--ds-font-sans` |
| Navigation, Links, Einheit im Feld | Sofia Sans Variable | 500 | `--ds-font-weight-medium` |
| Beschriftung von Feldern, Fragen, Tabellenkopf, Titel in Kacheln | Sofia Sans Variable | 600 | `--ds-font-weight-semibold` |
| Fett im Text (`**fett**`) | Sofia Sans Variable | 700 | `--ds-font-weight-bold` |

Keine Kursive (wird nicht geladen). Keine Versalien für Beschriftungen, keine gesperrte Schrift. Die kleine Zeile über einer Überschrift (`eyebrow`) steht in Sofia Sans 600, 16 px, Ultraviolett, in normaler Schreibung.

### 4.2 Größen

| Token | Handy 360 px | Desktop ab 960 px | Zeilenhöhe | Einsatz |
|---|---|---|---|---|
| `text-h1` | 33 px (31 px bei 320 px) | 60 px (48 px auf kurzen Bildschirmen, siehe 8.17) | 1,08 | einzige H1 der Seite |
| `text-h2` | 29 px | 44 px | 1,08 | Überschrift eines Blocks |
| `text-h3` | 22 px | 26 px | 1,18 | Karten, Kacheln, Schritte |
| `text-price` (NEU) | 41 px | 56 px | 1,0 | Preiszahl |
| `text-xl` | 23 px | 23 px | 1,3 | Preis in Listen, hervorgehobene Zeile |
| `text-lg` | 20 px | 20 px | 1,45 | Einleitung, Frage |
| `text-base` | 18 px | 18 px | 1,55 | Fließtext, Felder |
| `text-sm` | 16 px | 16 px | 1,45 | Hinweise, Beschriftung, Tabellenkopf |
| `text-xs` | 14 px | 14 px | 1,4 | Kennzeichnung am Bild, Brotkrumen, Rechtliches |

* Formeln: H1 `clamp(1.9375rem, 0.9375rem + 5vw, 3.75rem)`, H2 `clamp(1.75rem, 1.35rem + 2vw, 2.75rem)`, H3 `clamp(1.375rem, 1.275rem + 0.5vw, 1.625rem)`.
* 18 px Sofia Sans entspricht in der x Höhe etwa 16 px Inter (x Höhe 0,488 gegen 0,546). Deshalb ist die Grundgröße 18 px und nicht 16 px.
* Die Unterzeile im ersten Bildschirm steht am Handy in 18 px, ab 960 px in 20 px.
* Zeilenhöhe 1,08 für H1 und H2: enger berühren sich Unterlängen und Umlautpunkte.
* Laufweite der Überschriften 0. Buttons 0,01 em.

### 4.3 Zeilenlänge

Gemessen an deutschem Text: Sofia Sans 400 braucht 0,433 em je Zeichen. `--ds-container-narrow: 36rem` ergibt bei 18 px rund 74 Zeichen. Am Handy (328 px Textbreite) sind es 42. Fließtext, Antworten und Einleitungen nie breiter als 36rem setzen, auch wenn der Block breiter ist. Der bisherige Wert von 46rem ergab mit Inter 96 Zeichen.

### 4.4 Lange Wörter

Gemessene Breite bei Sofia Sans Condensed 700 und die größte Schrift, bei der das Wort in eine Zeile passt:

| Wort | Zeichen | 320 px Bildschirm | 360 px | 390 px |
|---|---|---|---|---|
| Wildschadendokumentation | 24 | 29,7 px | 33,9 px | 37,0 px |
| Baustellendokumentation | 23 | 32,3 px | 36,7 px | 40,1 px |
| Baustellenüberwachung | 21 | 34,6 px | 39,4 px | 43,0 px |
| Gebäudethermografie | 19 | 37,9 px | 43,2 px | 47,1 px |
| Drohnenvermessung | 17 | 40,2 px | 45,7 px | 49,9 px |

Mit H1 31 px (320 px) und 33 px (360 px) passen alle Hauptkeywords des Briefings. Regeln:

1. Überschriften: `hyphens: manual`. Der Browser trennt dort nicht selbst.
2. Die Oberfläche setzt in Überschriften und Kartentiteln weiche Trennstellen (U+00AD) nach dieser Liste: Baustellen|dokumentation, Baustellen|überwachung, Wildschaden|dokumentation, Gebäude|thermografie, Industrie|inspektion, Fassaden|inspektion, Drohnen|vermessung, Volumen|berechnung, Bau|dokumentation, Photovoltaik|anlage, Immobilien|wirtschaft, Jagd|genossenschaft, Haus|verwaltung, Sachverständigen|gutachten, Fernpiloten|zeugnis, Prioritäten|liste, Wärmebild|kamera, Kaisers|lautern. Ein Wort bricht dann nur an seiner Fuge und nur, wenn es sonst überliefe.
3. Fließtext: `hyphens: auto` mit `lang="de"`. `overflow-wrap: break-word` bleibt als letzte Sicherung.
4. `text-wrap: balance` für Überschriften, `text-wrap: pretty` für Absätze (steht schon in `base.css`).

### 4.5 Zahlen und Zeichen

* **Standard sind proportionale Ziffern** (`font-variant-numeric: lining-nums`). Sie stehen in Text, Preisen, Telefonnummer.
* **Tabellenziffern** (`tabular-nums lining-nums`) nur dort, wo Zahlen untereinander stehen: rechte Spalte von Preistabellen, Summenzeilen des Rechners, Zahlen in Grafiken. Grund: Die Tabellenziffern der Sofia Sans laufen sichtbar weiter. Im Fließtext wirken sie gesperrt.
* Zahl und Einheit trennt ein geschütztes Leerzeichen (U+00A0): 690 €, 100 kWp, 19 %, 1280 × 1024. Die Oberfläche ersetzt das Leerzeichen zwischen Ziffer und Einheit beim Ausgeben, die Inhalte bleiben unverändert.
* Malzeichen ×, Hochzahlen ² ³, Grad °, Plusminus ± sind in der Schrift enthalten.
* **Nicht enthalten** (latin und latin-ext): ≤ ≥ ≈ ✓ → ‰. Der Browser nimmt sie aus der Systemschrift, das sieht fremd aus. Im Text deshalb „höchstens“, „mindestens“, „rund“ schreiben. Für den Wert „≤ 50 mK“ im Block `stats` bitte „bis 50 mK“ (Hinweis an die Copy Agenten, steht auch in Abschnitt 10). Haken und Pfeile kommen als Icon, nie als Zeichen.

### 4.6 Laden

* Pakete: `@fontsource-variable/sofia-sans-condensed` und `@fontsource-variable/sofia-sans`. `@fontsource-variable/inter` entfällt.
* Eingebunden werden nur latin und latin-ext, nur der aufrechte Schnitt. Regeln stehen fertig in `tokens.css` und gehören nach `site/src/styles/fonts.css`.
* Vorladen: die beiden latin Dateien (41 KB und 40 KB). latin-ext (je 18 KB) lädt der Browser nur, wenn ein Zeichen daraus vorkommt.
* `font-display: swap`. Damit beim Wechsel nichts springt, gibt es zwei Ersatzschriften mit angepassten Maßen:
  * `Sofia Sans Fallback`: Arial mit `size-adjust: 96.46%`, `ascent-override: 93.31%`, `descent-override: 31.1%`.
  * `Sofia Sans Condensed Fallback`: Arial Bold mit `size-adjust: 72.74%`, `ascent-override: 123.73%`, `descent-override: 41.24%`.
  * Rechenweg: mittlere Zeichenbreite der Schrift geteilt durch die der Ersatzschrift (Werte aus `@capsizecss/metrics`: Sofia Sans 0,430 em, Sofia Sans Condensed 0,334 em, Arial 0,446 em). Für die fette schmale Schrift mit dem gemessenen Faktor 1,056 (700 gegen 400) und Arial Bold mit 1,087 gegen Arial. Der Wert für Arial Bold ist eine Annahme aus dem Gedächtnis: der UI Agent misst die Verschiebung im Browser nach (CLS im ersten Bildschirm unter 0,02).
* Lizenz: SIL OFL 1.1. Nutzung auf Websites, im Logo und im Druck ist frei, ein Hinweis im Produkt ist nicht nötig. Die Dateien nicht einzeln verkaufen, bei Änderung nicht denselben Namen führen, den Lizenztext bei den Dateien lassen ([OFL FAQ](https://openfontlicense.org/ofl-faq/)). Wir nutzen die Dateien unverändert aus dem Paket. Die Lizenz enthält keinen geschützten Schriftnamen.

---

## 5. Raum

### 5.1 Raster und Breiten

| Maß | Wert | Token |
|---|---|---|
| größte Inhaltsbreite | 1200 px | `--ds-container: 75rem` |
| Lesebreite | 576 px | `--ds-container-narrow: 36rem` |
| Rand links und rechts | 16 px (Handy) bis 32 px | `--ds-space-gutter` |
| Spalten | 4 am Handy, 12 ab 1024 px | |
| Abstand zwischen Spalten | 16 px am Handy, 24 px ab 768 px | |
| erster Bildschirm ab 960 px | zwei gleiche Spalten, 48 px Abstand | |

Umbruchpunkte: 480 px (Buttons nebeneinander, Kacheln zweispaltig), 768 px, 1024 px (Navigation sichtbar, Kopfzeile 72 px), 1280 px. Dazu zwei Regeln nach Höhe (8.17).

### 5.2 Abstände

Grundmaß 4 px. Erlaubte Stufen: 4, 8, 12, 16, 24, 32, 48, 64, 96 px (Tailwind 1, 2, 3, 4, 6, 8, 12, 16, 24).

| Zweck | Handy | Desktop | Token |
|---|---|---|---|
| über und unter einem Block | 58 px | 104 px | `--ds-space-section` |
| kleiner Blockabstand, Ende des ersten Bildschirms | 33 px | 56 px | `--ds-space-section-sm` |
| zwischen Blockkopf und Inhalt | 28 px | 44 px | `--ds-space-head` |
| Überschrift zu Einleitung | 12 px | 12 px | |
| zwischen Karten | 16 px | 24 px | |
| Innenabstand Karte | 20 px | 20 bis 24 px | |
| zwischen Feldern | 20 px | 20 px | |
| Beschriftung zu Feld | 6 px | 6 px | |

Alles steht linksbündig. Mittig stehen nur die Beschriftung in Buttons und die Seite „Danke“.

### 5.3 Radien

| Token | Wert | Für |
|---|---|---|
| `radius-sm` | 2 px | Kennzeichnung am Bild, Kästchen, Segment im Umschalter |
| `radius-md` | 4 px | Buttons, Felder, Kacheln |
| `radius-lg` | 6 px | Karten, Bildrahmen, Hinweiskasten, Abschlussblock |
| `radius-xl` | 10 px | Rechner, Dialog, Menü am Handy |
| `radius-pill` | 999 px | nur Punkte: Auswahlpunkt, Befundpunkt, Schrittpunkt, Stand im Fortschritt |

Keine Pillen als Buttons oder Etiketten. Die Stufen folgen der Größe des Elements, nicht einer Einheitsrundung.

### 5.4 Linien und Schatten

* Trennung geschieht mit Linien: 1 px `line`. Bedienelemente 1,5 px `line-strong`. Auswahl 2 px `brand`. Rahmenbutton 1,5 px `ink`.
* **Maßlinie:** 1 px Linie mit Endstrichen und einem Wert in der Mitte. Sie steht nur dort, wo wirklich ein Umfang gemeint ist: unter dem Namen einer Preiskarte („bis 100 kWp“), im Fortschritt, in Grafiken.
* Über Leistungslisten und Vergleichstabellen steht oben eine 1,5 px Linie in Nachtviolett.
* Karten haben **keinen Schatten**. Schatten nur für Ebenen, die über der Seite liegen: `shadow-sm` Kopfzeile nach dem Scrollen, `shadow-md` Aufklappmenü, `shadow-lg` Dialog und Menü am Handy, `shadow-up` (NEU) Preiszeile im Rechner am Handy. Alle Schatten sind in Nachtviolett getönt.
* Keine Verläufe als Hintergrund, keine Glasflächen, keine Unschärfe hinter der Kopfzeile.

---

## 6. Icons

* Set: **Lucide**, ISC Lizenz, einzelne Icons aus Feather unter MIT ([Lizenz](https://lucide.dev/license)). Schon im Projekt (`site/src/content/icon-map.ts`). Die Lizenz verlangt, den Hinweis bei Kopien der Software zu belassen.
* Raster 24 px, Linie **1,75 px** (statt 2 px), runde Enden. Icons ab 28 px mit 1,5 px Linie.
* Größen: 20 px im Button und in Meldungen, 24 px Standard, 28 px in Kacheln und Listen, 30 px in Karten.
* Farbe: `currentColor`, in der Regel Ultraviolett. Nie Signalgelb, nie Farben der Skala.
* Icons stehen frei, ohne getönte Kachel dahinter.
* Icons tragen Bedeutung, sie schmücken nicht. In Listen mit Leistungen und Belegen ja, vor Überschriften nein.
* Das Icon `drone` steht nur auf der Seite Technik. Es ist nie Logo, nie Beleg, nie Bild im ersten Bildschirm.
* Der Punkt mit Ring ist kein Icon aus dem Set, sondern eine CSS Form (Abschnitt 8).
* Icons ohne Text brauchen einen Namen (`aria-label`). Icons neben Text sind `aria-hidden`.

---

## 7. Bewegung

| Token | Wert | Für |
|---|---|---|
| `duration-fast` | 120 ms | Zeigen, Drücken, Rand eines Felds |
| `duration` | 200 ms | Auf und Zuklappen, Auswahl einer Kachel, Farbwechsel des Buttons in der Kopfzeile |
| `duration-slow` (NEU) | 320 ms | Fortschritt, Menü am Handy |
| `duration-draw` (NEU) | 900 ms | der eine Moment |
| `ease` | `cubic-bezier(0.2, 0, 0, 1)` | Standard |
| `ease-out` (NEU) | `cubic-bezier(0, 0, 0.2, 1)` | Elemente, die erscheinen |

Was sich bewegt:

1. **Antwort auf eine Handlung.** Button gedrückt: 1 px nach unten. Kachel gewählt: Rand und Fläche wechseln, der Punkt füllt sich. Frage auf: Höhe und Icon. Fortschritt: Linie und Punkt wandern zum nächsten Schritt.
2. **Der eine Moment.** Im Bild des ersten Bildschirms zeichnen sich die Ringe um den auffälligen Punkt, einmal, nach dem Laden, in 900 ms mit je 120 ms Versatz (Klasse `tf-ring`, `stroke-dashoffset`). Das Bild ist vorher schon vollständig da, nur die Ringe fehlen. Größe und Lage ändern sich nicht.
3. **Vom Nutzer geführt.** Schieber im Wärmebild, Drehen der Punktwolke.

Was sich nicht bewegt: Blöcke beim Scrollen (kein Einblenden, kein Hochschieben), Karten beim Zeigen (kein Anheben), Zahlen (kein Hochzählen), Bilder (kein Wechsel, keine Parallaxe), Hintergründe.

`prefers-reduced-motion: reduce`: alle Übergänge unter 1 ms (steht in `base.css`), die Ringe stehen sofort, kein weiches Scrollen, die Punktwolke dreht nicht von selbst, kein Video startet von selbst. Geprüft: `preview/erster-bildschirm-desktop-1280-reduzierte-bewegung.png`.
Was länger als 5 Sekunden läuft, braucht eine Taste zum Anhalten (WCAG 2.2.2). Wir haben nichts dergleichen.

---

## 8. Bausteine

Jeder Baustein steht als CSS mit den Tokens in `preview.html` (Klassen mit `tf-`). Das ist die Referenz. Der UI Agent überträgt die Regeln nach Tailwind (`site/src/components/ui/button.ts` und die Blöcke). Zustände: Ruhe, Zeigen (hover), Fokus (focus-visible), Gedrückt (active), Gesperrt (disabled).

### 8.1 Buttons

**Regel: Kein Call to Action ist dauerhaft sichtbar.** Ein dauerhaft sichtbarer Button drückt die Conversion (Joel, 04.12.2026). Deshalb: keine feste Leiste am Handy, kein Button und kein CTA Link in der Kopfzeile oder im Menü, kein Button in einem Element mit `position: fixed` oder `sticky`. Call to Action Buttons stehen nur im Inhalt, dort wo sie passen: erster Bildschirm, ein Block in der Seitenmitte, Abschluss. Geprüft von `qa:preview` und `qa:next` an jeder Scrollposition.

Gemeinsam (Apple Fassung): Pille (`radius-pill`), Schrift Sofia Sans 600, Laufweite normal, Beschriftung mittig, Icon 20 px mit 8 px Abstand. Fokus: Ring 3 px in `focus` mit 2 px Abstand, folgt der Pille. Gedrückt: leicht kleiner (98,5 %).

| Größe | Höhe | Innenabstand | Schrift | Einsatz |
|---|---|---|---|---|
| normal (`md`) | 48 px | 24 px | 18 px | Karten, Formulare |
| groß (`lg`) | 52 px | 32 px | 19 px | erster Bildschirm, Blockende, Abschluss |

| Art | Wofür | Ruhe | Zeigen | Gedrückt | Gesperrt |
|---|---|---|---|---|---|
| **Hauptbutton** (`action`) | nur „Preis berechnen“ (`intent: calculator`), höchstens dreimal je Seite, nur im Inhalt | gelbe Pille: Fläche `action`, Schrift `on-action`, flach | Fläche `action-hover` | Fläche `action-active` | Fläche `surface-strong`, Schrift `ink-subtle` |
| **Vollbutton** (`primary`) | Schritte und Absenden in Formularen: „Weiter zu …“, „Festpreis anfordern“, „Nachricht senden“ | Pille, Fläche `brand`, Schrift `on-brand` | `brand-hover` | `brand-active` | wie oben |
| **Rahmenbutton** (`secondary`) | zweite Aktion in Formularen („Rückruf anfordern“), Anruf | Pille, Rand 1,5 px `brand` (innen), Schrift `brand` | Fläche `brand-soft` | Fläche `brand-soft` | wie oben |
| **Link mit Pfeil** (`link`) | zweite Aktionen („Beispielbericht ansehen ›“, „Mehr erfahren ›“, „Zur Technik ›“) und jede weitere „Preis berechnen“ Stelle | Sofia Sans 500, 19 px, `link`, Icon `chevron-right`, ohne Unterstreichung | unterstrichen, Pfeil 2 px nach rechts | Farbe `brand-active` | |
| **Textbutton** (`ghost`) | „Zurück“, „Alle Preise ansehen“ | Sofia Sans 500, 18 px, `link`, ohne Unterstreichung, Tippfläche 48 px hoch | unterstrichen | Farbe `brand-active` | Schrift `ink-subtle` |
| **Symbolbutton** | Anruf, Menü, Schließen | 48 × 48 px, Icon 24 px, Rand 1 px `line` (Anruf) oder ohne (Menü) | Rand `ink` | | |

* Der Hauptbutton trägt **kein Icon und keinen Pfeil.** (Der Pfeil in `CtaLink.tsx` entfällt.) Der Rückruf trägt das Telefon Icon links.
* Auf dunklen Blöcken: Hauptbutton unverändert. Vollbutton wird Flieder mit dunkler Schrift. Rahmenbutton bekommt weißen Rand und weiße Schrift. Das leisten die Tokens von selbst.
* Laden nach dem Absenden: Beschriftung bleibt, `aria-busy="true"`, Button gesperrt. Kein Dreher im Button.
* Reihenfolge: Hauptbutton zuerst, zweite Aktion danach. Am Handy untereinander mit 12 px Abstand, ab 480 px nebeneinander.

### 8.2 Links

Im Text immer unterstrichen (1 px, Abstand 0,2 em), Farbe `link`, Gewicht 500. Zeigen: 2 px. Besucht: keine eigene Farbe. Telefonnummern sind Links (`tel:`), in `ink` 600, unterstrichen. Kein Pfeil hinter Linktexten.

### 8.3 Karte

Fläche `surface`, Rand 1 px `line`, Radius 6 px, Innenabstand 20 px, kein Schatten. Aufbau: Icon 30 px in Ultraviolett (ohne Kachel), Titel als H3, Kurztext 16 px `ink-muted`, Fuß mit Trennlinie: links Umfang, rechts „ab“ und Preis (Condensed 700, 22 px).
Die ganze Karte ist ein Link: der Link sitzt im Titel und spannt sich über die Karte. Zeigen: Rand wird `ink`, Titel unterstrichen. Kein Anheben. Fokus: Ring um die Karte.
Raster: 1 Spalte am Handy, 2 ab 640 px, 3 ab 1024 px. Höchstens sechs Karten. Darüber die Liste (8.4).

### 8.4 Leistungsverzeichnis (Liste)

Für Übersichten mit allen zehn Leistungen, für das Menü „Leistungen“ und für `pageList` mit `layout: list`. Oben 1,5 px Linie in `ink`. Jede Zeile mindestens 64 px, Trennlinie 1 px: Icon 28 px, Name (600) mit kurzer Zeile darunter (16 px), Umfang (ab 704 px Breite), rechts „ab“ und Preis (Condensed 700, 23 px). Die Zeile ist ein Link. Zeigen: Fläche `surface-muted`, Name unterstrichen.
Bauleute kennen diese Form als Leistungsverzeichnis. Sie zeigt Preise früher als ein Kartenraster.

### 8.5 Preis und Preiskarte

Preisanzeige (Komponente `Price`): optional „ab“ (16 px, `ink-muted`), Zahl in Condensed 700 (`text-price`, proportionale Ziffern), dahinter der Steuerhinweis „zzgl. USt.“ oder „inkl. USt.“ (16 px, `ink-subtle`). Betrag und € trennt ein geschütztes Leerzeichen. Die Zahl bricht nie um.

Preiskarte: Rand 1 px `line`, Radius 6 px, Innenabstand 24 px.

1. Name des Pakets als H3.
2. Umfang als Maßlinie: Linie mit Endstrichen, Wert in der Mitte („bis 100 kWp“).
3. Preis (siehe oben). Bei Festpreispaketen ohne „ab“ (Leitfaden für Texte 8.4).
4. Liste des Inhalts mit Haken (Icon `check`, 20 px, Ultraviolett, Linie 2,25 px).
5. Hauptbutton „Preis berechnen“ in voller Breite, darunter optional ein Textbutton zur Leistung.

Keine hervorgehobene Karte, kein Band „beliebt“ (dafür gibt es keinen Beleg). Unter dem Block steht der feste Satz zum Umschalter (Leitfaden 8.2).

Umschalter netto und brutto: eckiges Segment mit zwei Tasten (`aria-pressed`), Fläche `surface-strong`, aktive Taste `surface` mit `shadow-sm`, Höhe 48 px, Schrift 16 px 600. Beschriftung „Unternehmen (netto)“ und „Privat (brutto)“. Kein Schiebeschalter.

### 8.6 Formularfelder

| Teil | Maß |
|---|---|
| Beschriftung | über dem Feld, 16 px 600, Abstand 6 px. Freiwillige Felder mit „(freiwillig)“ in 400 |
| Hilfetext | zwischen Beschriftung und Feld, 16 px `ink-subtle` |
| Feld | Höhe 56 px (`--ds-input-h`), Schrift 18 px, Innenabstand 16 px, Rand 1,5 px `line-strong`, Radius 4 px, Fläche `surface` |
| Einheit | rechts im Feld (m², kWp), 500, `ink-subtle`. Das Feld hält rechts 60 px frei |
| Textfeld | mindestens 120 px hoch, in der Höhe ziehbar |
| Auswahlliste | natives `select`, gleiche Maße, eigener Haken rechts |

Zustände: Zeigen: Rand `ink`. Fokus: Rand `brand`, Ring 3 px `focus` mit 1 px Abstand. Ausgefüllt und geprüft: Icon `check-circle` in Erfolgsfarbe rechts im Feld (kein grüner Rand). Fehler: Rand 2 px `danger`, darunter die Meldung (16 px 600, `danger`, Icon `alert` 20 px), verknüpft mit `aria-describedby`, Feld mit `aria-invalid="true"`. Gesperrt: Fläche `surface-muted`, Rand `line`, Schrift `ink-subtle`.

Regeln: eine Spalte. Geprüft wird beim Verlassen des Felds. Die Meldung verschwindet, sobald die Eingabe stimmt. Eingaben gehen nie verloren. Passende Tastatur (`inputmode="decimal"`, `type="tel"`, `type="email"`) und `autocomplete`. Kästchen und Auswahlpunkt: 24 px in einer Zeile von mindestens 48 px. Der gewählte Auswahlpunkt ist ein gefüllter Punkt im Ring.
Zusagen neben dem Formular (höchstens vier, Wortlaut im Leitfaden 6.5) stehen als Liste mit dem Punkt aus 8.17.

### 8.7 Auswahlkacheln der Anfragestrecke

Die Kachel ist die Beschriftung eines versteckten nativen Auswahlpunkts (`input type="radio"`, bei Mehrfachwahl `checkbox`). So bleiben Tastatur und Vorleseprogramm wie gewohnt.

* Maße: mindestens 72 px hoch, Innenabstand 16 px, rechts 52 px frei für den Punkt. Radius 4 px. Abstand zwischen Kacheln 12 px.
* Inhalt: Icon 28 px Ultraviolett, Titel 18 px 600, eine Zeile Text 16 px `ink-muted`. Oben rechts der Auswahlpunkt 24 px.
* Ruhe: Fläche `surface`, Rand 1,5 px `line-strong`. Zeigen: Rand `ink`. Fokus: Ring. **Gewählt:** Fläche `brand-soft`, Rand 2 px `brand`, Punkt gefüllt. Rand als innerer Schatten, damit nichts springt.
* Raster: eine Spalte unter 480 px, zwei darüber. Bei zehn Leistungen bleiben es zwei Spalten.
* Einfachwahl springt nicht von selbst weiter. Der Vollbutton „Weiter zu …“ steht darunter.

### 8.8 Fortschrittsanzeige

Eine Maßlinie mit vier Abschnitten. Darüber als Text „Schritt 2 von 4“ (600) und der Name des Schritts. Linie: 2 px `line-strong` (60 % Deckkraft), Teilstriche 12 px hoch an jeder Grenze. Erledigt: 4 px `brand`. Stand: der Punkt mit Ring (20 px) in der Mitte des laufenden Abschnitts, `--tf-progress = (Schritt − 0,5) / 4`. Ab 960 px stehen die vier Namen unter der Linie (14 px, der laufende in `ink` 600).
Für Vorleseprogramme: `role="group"` mit Namen, der Text „Schritt 2 von 4“ ist lesbar, die Linie ist `aria-hidden`. Namen der Schritte: Leitfaden für Texte 5.2.

### 8.9 Ergebnis des Rechners

Fläche `surface-muted`, Radius 10 px, Innenabstand 24 px. Oben eine Zeile, was gerechnet wurde („Ihr Richtpreis für 180 kWp in Homburg“). Dann der Preis (8.5) mit dem Satz zum Festpreis. Darunter die Rechnung als Zeilen mit Trennlinien (Text links, Betrag rechts in Tabellenziffern). Unten der Vollbutton „Festpreis anfordern“ in voller Breite.
Der Knopf, der die Rechnung auslöst, heißt „Preis berechnen“ und ist gelb. Alles danach ist violett.

### 8.10 Navigation

**Kopfzeile am Desktop** (72 px, fest oben): Fläche `surface`, unten 1 px `line`, nach dem Scrollen `shadow-sm`. Links Logo. Dann Leistungen, Branchen, Preise, Projekte, Ratgeber, Über uns (18 px 500, Tippfläche 48 px, 12 px Innenabstand). Aktueller Punkt: 3 px Linie in `brand` unten, Gewicht 600, `aria-current="page"`. Rechts die Telefonnummer mit Icon (600) und der Button „Preis berechnen“ (48 px): Rahmenbutton, solange der Hauptbutton des ersten Bildschirms sichtbar ist, sonst Hauptbutton (3.3). Ohne Skript ist er gelb.
**Menü Leistungen:** öffnet auf Klick (`aria-expanded`), nicht beim Zeigen. Fläche `surface`, Rand 1 px `line`, Radius 10 px, `shadow-md`. Inhalt: Leistungsverzeichnis in zwei Spalten mit Preis, unten „Alle Preise ansehen“. Schließt mit Esc und Klick daneben.
**Kopfzeile am Handy** (64 px): Logo links. Rechts Anruf (Symbolbutton, Icon in Ultraviolett, Name „Anrufen: 0151 44915708“) und Menü. Die Nummer selbst steht im ersten Bildschirm und in der Fußzeile.
**Menü am Handy:** Blatt über die ganze Fläche (`dialog`), `shadow-lg`. Zeilen 56 px mit Trennlinien, Leistungen aufgeklappt als Liste. Unten fest: Zeile mit der Telefonnummer und der Hauptbutton. Fokus bleibt im Blatt, Esc schließt.
**Brotkrumen:** 14 px, `ink-subtle`, Links unterstrichen, Trenner als Schrägstrich mit `aria-hidden`.
**Sprunglink** „Zum Inhalt“ bleibt (`base.css`).

### 8.11 Feste Leiste am Handy (entfallen)

Entfallen am 04.12.2026. Es gibt keine feste Leiste und keinen anderen dauerhaft sichtbaren Button (Regel in 8.1). Komponente, Logik und Prüfungen sind entfernt. Nicht wieder einführen.

### 8.12 Tabellen

* Kopf: Fläche `surface-strong`, 16 px 600, linksbündig. Zeilen: 1 px `line` unten, Innenabstand 14 px, mindestens 52 px hoch. Keine Zebrastreifen, keine senkrechten Linien.
* Zahlen rechtsbündig in Tabellenziffern, 600. Zusatz zu einer Zeile als zweite Zeile in 16 px `ink-subtle`.
* Überschrift der Tabelle als `caption` (16 px, `ink-subtle`), bei Preisen mit dem Satz zum Umschalter.
* Am Handy: Tabellen mit zwei Spalten bleiben Tabellen. Ab drei Spalten wird jede Zeile ein Block: erste Spalte als Titel (600), die weiteren als Paare „Beschriftung: Wert“, der Preis rechts oben. Kein seitliches Scrollen bei Preisen.
* Vergleichstabellen (`compare`): unsere Spalte bekommt 2 px `brand` oben und Fläche `brand-soft`. Haken und Striche als Icon mit Text für Vorleseprogramme.

### 8.13 Fragen und Antworten

Native `details` und `summary`. Trennlinien 1 px oben und unten. Frage: 20 px 600, Zeile mindestens 60 px, rechts Icon `plus` (zu) oder `minus` (offen) in Ultraviolett. Antwort: 18 px `ink-muted`, höchstens 36rem breit, 20 px Abstand nach unten. Mehrere dürfen offen sein. Die erste Frage (Kosten) ist offen. Aufklappen in 200 ms.

### 8.14 Vertrauensleiste

Zwischen zwei Linien (1 px `line`), direkt unter dem ersten Bildschirm. Zwei bis vier Belege. Je Beleg: Icon 24 px Ultraviolett, Titel 16 px 600, Zusatz 14 px `ink-subtle`. Am Handy zwei Spalten mit Trennlinien, ab 960 px eine Zeile mit senkrechten Linien. Keine Siegel, Sterne, Logos, Zahlen (Briefing Abschnitt 2). Wortlaute und Stand der Belege: Leitfaden für Texte 9.2.

### 8.15 Hinweiskästen

Radius 6 px, Innenabstand 16 px, Icon 24 px links, Titel 600, Text 16 px `ink-muted`.

| Art (`callout.variant`) | Fläche | Icon | Für |
|---|---|---|---|
| `info` | `info-soft` | `info`, Ultraviolett | „Gut zu wissen“ |
| `tip` | `success-soft` | `idea`, Erfolgsfarbe | Rat |
| `warning` | `warning-soft` | `alert`, Hinweisfarbe | Grenze der Leistung, Wetter, Recht |
| `example` | `surface-muted` mit 1 px `line` | `image`, `ink-muted` | „Beispiel zur Veranschaulichung. Kein Kundenprojekt.“ |

### 8.16 Bildrahmen und Kennzeichnung

Jedes Bild steht in einem Rahmen: Rand 1 px `line`, Radius 6 px, Bild füllt die Fläche (`object-fit: cover`), festes Seitenverhältnis des Bildplatzes.

**Plankopf** (große Bilder: erster Bildschirm, Viewer, Beispiele). Eine Zeile unter dem Bild, geteilt durch senkrechte Linien, 14 px. Jedes Feld hat eine kleine Beschriftung (`ink-subtle`) und einen Wert (600):

| Feld | Inhalt | Darstellung |
|---|---|---|
| **Art** | „Beispiel“, „Symbolbild“, „Symbolbild, mit KI erzeugt“, „Grafik“, „Foto“ | immer das erste Feld, weiße Schrift auf Nachtviolett |
| **Motiv** | was zu sehen ist, bei Beispielen mit dem Zusatz „Beispielwerte“ | füllt die Breite |
| **Sicht** | „Wärmebild“, „Zoom“, „Punktwolke“, „Plan“, „Luftbild“ | fällt unter 416 px Bildbreite weg |
| **Skala** oder **Foto** | Wertebereich („20 bis 65 °C“) oder Urheber | fällt unter 416 px weg |

**Kennzeichnung im Bild** (kleine Bilder in Karten und Listen): unten links, 8 px vom Rand, Fläche Nachtviolett, weiße Schrift 14 px 600, Radius 2 px.

Welche Art wann:

| Bild | Art | Quelle der Angabe |
|---|---|---|
| mit KI erzeugt | „Symbolbild, mit KI erzeugt“ | Feld `label` in `visuals.json` |
| gestelltes oder fremdes Foto ohne Bezug zu einem Auftrag | „Symbolbild“ | Feld `label` |
| erzeugtes Wärmebild, Punktwolke, Plan mit Zahlen, Berichtsseite, Viewer | „Beispiel“ | Feld `badge` der Blöcke, sonst fest am Marken Visual |
| Marken Visual ohne Zahlen (Höhenlinien, Flugraster, Einsatzgebiet, Drohne) | „Grafik“ | fest am Marken Visual |
| echtes Foto von Joel | „Foto“ mit Namen im vierten Feld | Feld `label` |

Die Kennzeichnung steht immer auf eigener deckender Fläche, nie halb durchsichtig auf dem Bild. Der Architekt zeigt die Kennzeichnung bisher oben rechts auf dem Bild. Neu gilt: Plankopf oder unten links.
Ist das Bild schmaler als 416 px, blendet es seine innere Beschriftung aus (Klasse `tf-l`), weil sie kleiner als 9 px würde. Die Punkte der Befunde bleiben.

### 8.17 Erster Bildschirm

Reihenfolge im Text: Brotkrumen, (kleine Zeile), **H1**, Unterzeile, **drei Belege**, Preis, **Hauptbutton**, zweite Aktion, Hinweis mit Telefon. Daneben oder darunter das Bild.

| Teil | Handy | Desktop ab 960 px |
|---|---|---|
| Aufbau | eine Spalte, Text vor Bild | zwei gleiche Spalten, 48 px Abstand, Bild oben bündig mit der H1 |
| H1 | 33 px, höchstens 3 Zeilen | 60 px, höchstens 3 Zeilen |
| Unterzeile | 18 px, `ink-muted`, 12 px unter der H1 | 20 px, 16 px unter der H1, höchstens 34rem breit |
| Belege | Liste, jeder Punkt beginnt mit dem **Punkt im Ring** (18 px, Ultraviolett), Abstand 6 px | Abstand 8 px |
| Preis | über 1 px Linie: Name des Pakets mit Umfang (16 px 600), darunter „ab“, Preiszahl, Steuerhinweis | gleich |
| Buttons | untereinander, volle Breite, 56 px, 12 px Abstand | nebeneinander |
| Hinweis | 16 px `ink-subtle`: was nach dem Klick geschieht, zweite Zeile „Lieber telefonieren?“ mit Nummer | eine Zeile |
| Bild | Bildrahmen 3:2 mit Plankopf | gleich, rund 540 px breit |
| danach | Vertrauensleiste | Vertrauensleiste, bei 800 px Höhe gerade angeschnitten |

Gemessen mit dem Beispiel aus der Vorschau (H1 51 Zeichen, Unterzeile 136 Zeichen, drei Belege, Preis):

| Bildschirm | Unterkante Hauptbutton | sichtbar |
|---|---|---|
| 390 × 844 | 584 px | ja |
| 390 × 664 (mit Browserleisten) | 481 px | ja |
| 375 × 553 (iPhone SE mit Browserleisten) | 479 px | ja, zweite Aktion bis 547 px |
| 360 × 600 | 512 px | ja |
| 1366 × 657 (Laptop mit Browserleisten) | 606 px | ja |
| 1280 × 800 | 733 px | ja |

Dafür sorgen zwei Regeln nach Höhe:

* **Kurzes Handy** (`max-width: 47.99rem` und `max-height: 43.74rem`): Die drei Belege rücken hinter die Buttons. Reihenfolge dann: H1, Unterzeile, Preis, Buttons, Belege, Hinweis.
* **Kurzer Desktop** (`min-width: 64rem` und `max-height: 47.5rem`): H1 48 px, die Abstände im Text eine Stufe kleiner.

Seiten ohne Bild (Anfrage, Danke, Kontakt, Recht, Fehlerseite) haben einen schmalen ersten Bildschirm ohne Preis und Belege. Der erste Bildschirm ist immer hell. Kein Hintergrundbild hinter dem Text, kein Video.

### 8.18 Abschlussblock

Dunkler Block (`data-tone="contrast"`). Als Grund die Höhenlinien im Ton Nacht ohne Beschriftung, rechts sichtbar, nach links mit einer Maske ausgeblendet, damit der Text frei steht (70 % Deckkraft). Links, höchstens 36rem breit: H2, ein bis zwei Sätze (20 px), Hauptbutton und Rahmenbutton „Rückruf anfordern“, Zeile „Lieber telefonieren?“ mit Nummer.
Die Grafik ist Schmuck: `aria-hidden`, ohne Kennzeichnung. Apple Fassung (0.1): Der Abschlussblock ist hell, zentriert und ohne Grafik.

### 8.19 Ablauf in Schritten (`process`)

Nummerierte Liste (`ol`), weil die Reihenfolge eine echte Folge ist. Je Schritt ein runder Punkt 36 px in Ultraviolett mit weißer Ziffer (Condensed 700, 18 px), daneben Titel (600) und Text (16 px `ink-muted`). Zwischen den Punkten eine gestrichelte Linie 1,5 px `line-strong`. Am Desktop bleiben die Schritte untereinander in der Lesebreite, das Bild steht daneben. Nummern gibt es sonst nirgends: nicht an Vorteilen, nicht an Karten.

### 8.20 Fußzeile

Dunkel (`data-tone="contrast"`). Vier Spalten am Desktop, eine am Handy: Schriftzug mit „Eine Marke der {firma}“, Leistungen, Einsatzgebiet, Kontakt mit Telefonnummer. Links 18 px mit 48 px Zeilenhöhe am Handy. Unten Impressum und Datenschutz in 16 px. Kein gelber Button in der Fußzeile. Apple Fassung (0.1): Fläche Papierviolett, kleine ruhige Schrift.

### 8.21 Viewer

**Wärmebild Schieber:** zwei deckungsgleiche Bilder, Kante als 2 px weiße Linie mit einem runden Griff (48 px, weiß, Rand 1,5 px `ink`). Der Griff ist ein Punkt, also rund. Bedienung: Ziehen, Tippen auf das Bild setzt die Kante dorthin, Pfeiltasten (natives `input type="range"`), zwei Tasten „Foto“ und „Wärmebild“ unter dem Bild. Beschriftung der Seiten als Kennzeichnung im Bild. Plankopf mit Art „Beispiel“. Befunde als nummerierte Punkte (22 px), Farbe nach Gewicht: `info` Ultraviolett, `notice` Hinweisfarbe, `critical` Fehlerfarbe, jeweils mit weißem Rand 2 px und Liste darunter.
**Punktwolke:** zuerst nur das Standbild (Marken Visual Punktwolke, Ton Nacht). Laden erst nach Klick auf „Punktwolke laden“ (Rahmenbutton auf dem Bild). Keine Drehung von selbst. Tasten für Drehen und Zoom, Hinweis „Mit dem Finger drehen“.

### 8.22 Töne der Blöcke und Rhythmus der Seite

* `default` (Weiß) ist der Normalfall. `muted` (Papierviolett) trennt zwei weiße Blöcke: gedacht für Ablauf, Preise, Fragen. `contrast` (Nachtviolett) höchstens zweimal je Seite (3.6).
* Nie zwei gleiche Töne mit Bild hintereinander. Nie zwei dunkle Blöcke hintereinander.
* Blockkopf: H2, darunter optional die Einleitung (höchstens 40rem), linksbündig. Die kleine Zeile über der H2 nur, wenn sie etwas sagt, das die H2 nicht sagt.
* Hauptbutton am Blockende: links, 32 px unter dem Inhalt, groß.

---

## 9. Prüfliste Barrierefreiheit (WCAG 2.2 AA)

| Punkt | Stand |
|---|---|
| Kontrast Text 4,5:1, Grafik 3:1 | gerechnet, 0 Verstöße |
| Tippflächen | 48 px, Kästchen und Punkte in 48 px Zeilen |
| Fokus sichtbar | 3 px Ring, 2 px Abstand, 5,27:1 auf Weiß, 11,55:1 auf Dunkel |
| Fokus nicht verdeckt | `scroll-padding` oben und unten |
| Ziehen | Schieber mit Tippen und Tasten |
| Umbruch bei 320 px | geprüft, kein seitliches Scrollen (`preview/erster-bildschirm-handy-320.png`) |
| Text auf 200 % | Größen in rem, Höhen als Mindesthöhen |
| Textabstände (1.4.12) | keine festen Höhen an Textbehältern |
| Bewegung | nichts läuft von selbst, reduzierte Bewegung geprüft |
| Farbe nicht allein | Zustände mit Icon und Wort, Hauptbutton mit Beschriftung, Links unterstrichen |
| Farbfehlsichtigkeit | Skala und Hauptbutton simuliert (`preview/pruefung-deuteranopie-handy-390.png`) |
| Formulare | sichtbare Beschriftung, Fehler in Worten am Feld, `autocomplete` |
| Sprache | `lang="de"`, eine H1, Überschriften in Reihenfolge |
| Bilder | Alternativtext aus `visuals.json`. Marken Visuals tragen `role="img"` mit Namen, als Schmuck `aria-hidden` |

---

## 10. Übergabe an den UI Agenten

1. `tokens.css` nach `site/src/styles/tokens.css` übernehmen (Block `:root`, die Regel für 64rem, `@supports`, beide Töne). Die `@font-face` Regeln nach `fonts.css`. Pakete tauschen (4.6).
2. `theme.css` um die Zeilen am Ende von `tokens.css` ergänzen (`bg-action`, `text-on-action`, `text-price`, `shadow-up` und weitere).
3. `base.css`: `hyphens: manual` für Überschriften, `scroll-padding-bottom`, Fokus über die neuen Tokens.
4. `ui/button.ts`: Art `action` ergänzen (8.1), Größen 48 und 56 px, Schrift `font-display`, Radius `rounded-md`, `shadow-sm` am Button entfernen. `CtaLink.tsx`: `intent: calculator` ergibt `action`, der Pfeil entfällt.
5. `page/Hero.tsx`: kleine Zeile ohne Versalien und Sperrung. Belege mit dem Punkt im Ring statt des grünen Hakens. Preis nach 8.5. Bild im Bildrahmen mit Plankopf, ohne `shadow-md`. Reihenfolge und Höhenregeln nach 8.17.
6. `ui/VisualPlaceholder.tsx`: durch die Marken Visuals ersetzen (`visuals/brand-visuals.js`, Zuordnung der Bildplätze in `art-direction.md` Abschnitt 4.3). Zur Bauzeit erzeugen.
7. `ui/Visual.tsx`: Rahmen, Plankopf und Kennzeichnung nach 8.16, `rounded-lg` ist jetzt 6 px.
8. `layout/StickyBar.tsx` und `layout/Header.tsx`: eine Regel für das Erscheinen (8.11), Farbwechsel des Buttons in der Kopfzeile (3.3).
9. Ausgabe von Text (`Inline`): geschütztes Leerzeichen zwischen Zahl und Einheit, weiche Trennstellen in Überschriften (4.4, 4.5).
10. Hinweis an die Copy Agenten: im Block `stats` „bis 50 mK“ statt des Zeichens ≤ (4.5).
11. Prüfung nach dem Einbau: `python3 scripts/check_contrast.py` (liest `tokens.css`) und die Messung des ersten Bildschirms aus 8.17.

Werkzeuge in `scripts/`:

| Skript | Zweck |
|---|---|
| `check_contrast.py` | rechnet 77 Farbpaare, Skala und Abstand des Signalgelbs. Schreibt `contrast-report.md`. Rückgabewert 1 bei Verstoß |
| `build_tokens_json.py` | erzeugt `tokens.json` aus `tokens.css` |
| `build_preview.py` | baut `preview.html` aus `preview.template.html`, Tokens, Schriften, Icons, Visuals |
| `render_preview.py` | rendert die Vorschau mit Chrome nach `preview/`, dazu Prüfbilder in Graustufen und für Deuteranopie |
| `render_visuals.py` | rendert jede Variante der Marken Visuals nach `preview/visuals/` |
| `extract_icons.mjs` | zieht Lucide Icons aus `site/node_modules` in ein SVG für die Vorschau |

Entstehung der Vorschau: drei Runden mit Screenshot und Kritik (`preview/runden/`). Runde 1: Tabellenziffern überall, zwei gelbe Buttons im ersten Bildschirm, schweres Telefon am Handy, Bild zu klein, Fortschritt mit Lücke. Runde 2: Ziffern nur in Spalten, Regel „ein gelber Button je Bildschirm“, Leistungsverzeichnis, Abschlussblock, Ergebnis des Rechners. Runde 3: Wortlaute nach dem Leitfaden für Texte, Preiszeile in zwei Zeilen, Regeln für kurze Bildschirme mit Messung, Prüfbilder, zu gelber Hinweiston im dunklen Ton ersetzt.

---

## 11. Quellen

Marken und Wettbewerb: [Pix4D, neue Identität](https://medium.com/@Pix4D/a-new-identity-pix4d-rebrands-for-its-10-year-anniversary-cdec5333084c), [Pix4D Markenleitfaden](https://brand.pix4d.com/guidelines/logo), [NavVis](https://www.navvis.com), [Propeller](https://www.propelleraero.com), [Cyberhawk](https://thecyberhawk.com), [Raptor Maps](https://raptormaps.com), [SKYMODEL](https://skymodel.de/en/pv-thermografie/), [Airteam](https://www.airteam.ai), [DroneDeploy](https://www.dronedeploy.com), [Skydio](https://www.skydio.com), [Flyability](https://www.flyability.com), [schlaich bergermann partner](https://www.sbp.de), [Zeitview bei TechCrunch](https://techcrunch.com/2023/02/07/drone-imagery-firm-dronebase-rebrands-to-zeitview-lands-55m-investment), [SaarDrones](https://www.saardrones.de), [Drohnen-Saarland](https://www.drohnen-saarland.de), [SaarCopter](https://saarcopter.saarland), [Falcon Eye](https://falcon-eye.de), [Skylyse](https://www.skylyse.de), [Nahecopter](https://www.nahecopter.de), [Pfalzwerke Netz über Muth Engineering](https://www.pfalzwerke-netz.de/unternehmen/blog/thermografie-drohne-waermebild-aus-der-Luft_a573661).

Regeln und Studien: [WCAG 2.2 Kontrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Kontrast ohne Text](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [Zielgröße](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Fokus nicht verdeckt](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [Ziehen](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [Darstellung von Text](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html), [Baymard Zeilenlänge](https://baymard.com/blog/line-length-readability), [Baymard Prüfung am Feld](https://baymard.com/blog/inline-form-validation), [NN/g Platzhalter](https://www.nngroup.com/articles/form-design-placeholders/), [NN/g Tippflächen](https://www.nngroup.com/articles/touch-target-size/), [NN/g Glaubwürdigkeit](https://www.nngroup.com/articles/trustworthy-design/), [web.dev Tippflächen](https://web.dev/articles/accessible-tap-targets), [web.dev Schriften](https://web.dev/articles/font-best-practices), [GOV.UK Schriftgrößen](https://design-system.service.gov.uk/styles/type-scale/), [GOV.UK Fehlermeldung](https://design-system.service.gov.uk/components/error-message/), [CSS-Tricks](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/), [Rello u. a. 2016](https://doi.org/10.1145/2858036.2858204), [Piepenbrock u. a. 2013](https://doi.org/10.1080/00140139.2013.790485), [Lindgaard u. a. 2006](https://tandfonline.com/doi/abs/10.1080/01449290500330448), [Nature zu Lindgaard](https://www.nature.com/news/2006/060109/full/news060109-13.html), [Tuch u. a. 2012](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/38315.pdf), [Reinecke u. a. 2013](https://doi.org/10.1145/2470654.2481281), [Jonauskaite u. a. 2020](https://doi.org/10.1177/0956797620948810), [Labrecque und Milne 2012](https://link.springer.com/article/10.1007/s11747-010-0245-y), [Elliot und Maier 2014](https://doi.org/10.1146/annurev-psych-010213-115035), [Cyr u. a. 2010](https://doi.org/10.1016/j.ijhcs.2009.08.005), [CXL Buttonfarbe](https://cxl.com/blog/which-color-converts-the-best/), [Isolationseffekt](https://lawsofux.com/von-restorff-effect/), [Crameri u. a. 2020](https://www.nature.com/articles/s41467-020-19160-7), [matplotlib Farbskalen](https://matplotlib.org/stable/users/explain/colors/colormaps.html), [LG München I](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612).

Schrift, Icons, Herkunft: [Sofia Sans bei GitHub](https://github.com/lettersoup/Sofia-Sans), [DIN 1451](https://de.wikipedia.org/wiki/DIN_1451), [OFL FAQ](https://openfontlicense.org/ofl-faq/), [Fontsource](https://fontsource.org/docs/getting-started/introduction), [Lucide Lizenz](https://lucide.dev/license), [NABU Turmfalke](https://www.nabu.de/tiere-und-pflanzen/voegel/portraets/turmfalke/), [Alter Turm Ottweiler](https://www.ich-geh-wandern.de/ottweiler).
