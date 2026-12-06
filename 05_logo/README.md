# Logo Turmfalke Drohnenservice

Stand: 04.12.2026, Logo Agent. Entwurf: Der Name ist von Joel noch nicht bestätigt, die Markenrecherche steht aus (`FAKTEN_OFFEN.md`). Grundlagen: `02_design/logo-brief.md`, `02_design/design-system.md`, `05_logo/research.md`.

Übersicht aller Fassungen auf einem Blatt: `logo-uebersicht.png`.

## 1. Das Zeichen in drei Sätzen

* **Bildmarke „Messring“:** ein Ring, ein ruhiger Punkt, und ein Viertel der Innenkante, das in drei gleiche Rasterstufen übergeht.
* **Idee:** Ein ruhiger Punkt über dem Objekt, darunter wird die Fläche zum Messbild. Im Zeichen wird der runde Blick an einer Stelle zu Rasterzellen, wie sie Wärmebild und Vermessung liefern. Von oben gelesen ist es zugleich ein Turm mit seiner Treppe.
* **Schriftzug:** „Turmfalke“ groß, darunter „Drohnenservice“ als Maßzahl in einer Maßlinie über die Breite des Wortes (Richtung C aus dem Briefing). Für kleine Flächen gibt es eine kompakte Fassung ohne Linie.

Formregel des Auftritts bleibt erhalten: Rund sind nur Ring und Punkt. Die Stufen und die Maßlinie sind eckig.

## 2. Konstruktion

Raster 48 x 48 Einheiten, Mitte (24 | 24). 3 Einheiten entsprechen 1 Pixel bei 16 px.

| Teil | Maß |
|---|---|
| Ring außen | Kreis, Radius 24 (füllt das Raster) |
| Ring innen | Kreis, Radius 18. Ringstärke 6 (2 px bei 16 px) |
| Rasterstufen | im Viertel oben rechts. Zellen 6 x 6, an der Mitte ausgerichtet. Eine Zelle gehört zum Innenraum, wenn ihre äußere Ecke höchstens 19,5 von der Mitte entfernt ist. Ergebnis: drei gleiche Stufen von (42 | 24) bis (24 | 6), Kanten bei 6, 12 und 18 Einheiten |
| Punkt | Mitte (21 | 27), Radius 6,5. In der 16 px Datei Radius 6, damit er auf ganzen Pixeln liegt |
| Kleinster Abstand | Ring innen zum Punkt: 7,3 Einheiten. Dünnste Stelle des Rings an einer Stufenecke: 5,0 Einheiten (1,7 px bei 16 px) |

Alle Formen sind geschlossene Flächen, Löcher laufen gegenläufig. Die Dateien funktionieren mit jeder Füllregel, ohne Striche, ohne Schrift, ohne Rasterbilder.

Warum diese Lage: Punkt unten links, Stufen oben rechts. In der Prüfung ergab die umgekehrte Lage (Punkt oben links, Stufen unten rechts) ein Gesicht im Profil (Auge und Kinn). Die gewählte Lage liest sich als Ring mit Kerbe und Punkt.

## 3. Schriftzug

| Teil | Wert |
|---|---|
| „Turmfalke“ | Sofia Sans Condensed, Gewicht 780, gemischte Schreibung, Kerning der Schrift. Von Hand: r und m +8, f und a −8 (Tausendstel em) |
| „Drohnenservice“ | Sofia Sans, Gewicht 600, Laufweite +2 % |
| Maßlinie | Stärke 0,035 × Schriftgröße von „Turmfalke“. Endstriche senkrecht, so hoch wie die x Höhe des Zusatzes plus Linienstärke, genau an den Außenkanten von T und e. Lücke für den Zusatz: links und rechts je eine halbe Versalhöhe des Zusatzes |
| Lizenz | SIL OFL 1.1, Nutzung im Logo frei. Die Buchstaben sind in Pfade gewandelt, keine Schriftdatei nötig |

**Werte, bezogen auf die Höhe H der Bildmarke** (für einen Nachbau als Text):

| Fassung | Turmfalke | Drohnenservice | Lage |
|---|---|---|---|
| Quer kompakt | 0,623 H | 0,299 H | Text beginnt bei 1,167 H. Grundlinie 1 bei 0,543 H, Grundlinie 2 bei 0,888 H von oben. Beide Zeilen links bündig |
| Quer bemaßt | 0,727 H | 0,240 H | Block mittig zur Bildmarke, Abstand Bildmarke zu Text 0,208 H, Linie 0,0255 H |
| Gestapelt | 0,74 × Durchmesser der Bildmarke | 0,33 × Turmfalke | Bildmarke mittig über dem Wort, Abstand 0,3 × Durchmesser |

## 4. Fassungen und Dateien (`final/`)

| Datei | Inhalt | Einsatz |
|---|---|---|
| `logo-horizontal.svg` | Bildmarke links, bemaßter Schriftzug | Standard ab 200 px Breite: Briefkopf, Angebot, Bericht, Vorschaubild, Fahrzeug |
| `logo-horizontal-kompakt.svg` | Bildmarke links, zwei Zeilen ohne Maßlinie | Kopfzeile und Fußzeile der Website, Signatur, alle Flächen unter 200 px Breite |
| `logo-gestapelt.svg` | Bildmarke oben, bemaßter Schriftzug | quadratische Flächen, Aufkleber, Kleidung |
| `signet.svg` | nur die Bildmarke | Profilbild, Stempel im Bericht, Fußzeile des Befunds |
| `…-einfarbig-dunkel.svg` | alles Nachtviolett `#171234` | Druck einfarbig, Stempel, Gravur |
| `…-einfarbig-hell.svg` | alles Weiß | dunkle Flächen, Folie auf dunklem Fahrzeug, auf Ultraviolett |
| `…-negativ.svg` | Bildmarke Flieder, Schrift Weiß | digitale dunkle Flächen (Fußzeile, Vorschaubild darf auch ganz weiß) |
| `favicon.svg` | Bildmarke, Ultraviolett, im dunklen Modus Flieder | Browser |
| `favicon.ico`, `favicon-16.png`, `-32`, `-48` | Bildmarke auf transparent | Browser, Google Suche |
| `apple-touch-icon.png` | 180 px, weiß auf Ultraviolett, Zeichen 62 % | iOS |
| `icon-192.png`, `icon-512.png` | weiß auf Ultraviolett, Ecken gerundet (20 %), Zeichen 64 % | Web App Manifest, Zweck „any“ |
| `icon-maskable-512.png` | vollflächig Ultraviolett, Zeichen 56 % (innerhalb des Kreises mit 40 % Radius) | Web App Manifest, Zweck „maskable“ |
| `og-image.png` | 1200 x 630, 143 KB, Nachtviolett, Logo weiß, Claim „Aus einem Flug wird eine Entscheidung.“, Höhenlinien aus `brand-visuals.js` | Vorschaubild beim Teilen |

Alle SVG Dateien unter 10 KB, `viewBox` ohne Rand.

## 5. Schutzraum

Rundum die Versalhöhe des T in „Turmfalke“ der jeweiligen Fassung (quer bemaßt 0,48 H, quer kompakt 0,41 H). Bildmarke allein: 20 von 48 Einheiten (rund 40 % des Durchmessers). In diesem Raum steht kein Text, kein Bildrand und keine andere Marke.

## 6. Kleinste Größen

| Fassung | Bildschirm | Druck |
|---|---|---|
| Bildmarke | 16 px | 5 mm |
| Quer kompakt | 120 px breit (35 px hoch) | 30 mm breit |
| Quer bemaßt | 200 px breit | 50 mm breit |
| Gestapelt | 120 px breit | 30 mm breit |

Darunter steht die nächstkleinere Fassung. Begründung: Unter diesen Breiten wird „Drohnenservice“ kleiner als rund 10 px oder die Maßlinie dünner als 1 px.

Schneiden und Sticken: Bei 600 mm Breite ist die Maßlinie der queren Fassung 4,0 mm stark, die der gestapelten 5,9 mm, die dünnsten Striche von „Drohnenservice“ in der kompakten Fassung rund 4 mm (geschätzt aus der Strichstärke der Schrift, am Schnittplotter prüfen). Bildmarke ab 25 mm: Ring und Stufen 3,1 mm, Punkt 6,8 mm.

## 7. Farben

| Fassung | Bildmarke | Schriftzug | Grund | Kontrast |
|---|---|---|---|---|
| Standard | Ultraviolett `#502FB0` | Nachtviolett `#171234` | Weiß, Papierviolett `#F4F3FB` | 8,84:1 und 17,91:1 auf Weiß |
| Negativ digital | Flieder `#D4C9FB` | Weiß | Nachtviolett | 11,55:1 und 17,91:1 |
| Einfarbig dunkel | Nachtviolett | Nachtviolett | helles Papier | |
| Einfarbig hell | Weiß | Weiß | Nachtviolett, Ultraviolett, Fotos nur auf Feld in Nachtviolett | |

Nie: Signalgelb (gehört dem Button „Preis berechnen“), Verläufe, Schatten, Umriss statt Fläche, Farben der Wärmebild Skala. Druckfarben (CMYK, RAL, Pantone, Garn) sind offen.

## 8. Anwendung

| Anwendung | Fassung | Größe |
|---|---|---|
| Kopfzeile Handy | quer kompakt | 40 px hoch, 136 px breit |
| Kopfzeile Desktop | quer kompakt | 44 px hoch |
| Fußzeile Website | quer kompakt, Farben aus den Tokens des dunklen Blocks | 44 px hoch |
| Vorschaubild beim Teilen | quer bemaßt, weiß | `og-image.png` |
| E-Mail Signatur | quer kompakt | 48 px hoch |
| Flugbefund (PDF) | quer bemaßt auf dem Deckblatt (12 mm hoch), Bildmarke in der Fußzeile (5 mm) | einfarbig Nachtviolett |
| Briefkopf, Angebot, Rechnung | quer bemaßt | 10 mm hoch |
| Aufkleber, Koffer | gestapelt | 60 mm breit, einfarbig |
| Kleidung, Brust | gestapelt oder Bildmarke | Bildmarke mindestens 25 mm |
| Fahrzeug, Tür | quer bemaßt | 600 bis 900 mm breit, Folie einfarbig |
| Profilbild | `apple-touch-icon.png` oder Bildmarke weiß auf Ultraviolett | rund beschnitten, Zeichen bleibt ganz sichtbar |

Nicht erlaubt: Bildmarke drehen oder spiegeln (die Stufen gehören nach oben rechts), Teile umfärben, Punkt verschieben, Schriftzug neu setzen, Maßlinie ohne „Drohnenservice“, Logo direkt auf ein Foto stellen.

## 9. Website

* `site/src/components/brand/Logo.tsx`: Fassung quer kompakt als Inline SVG. Bildmarke in `var(--ds-color-brand)`, Schrift in `currentColor` (`text-ink`). Damit wechseln die Farben in Blöcken mit `tone: contrast` von selbst (Flieder und Weiß). Höhe `h-10`, ab `lg` `h-11`, Breite über das Seitenverhältnis. Der Name aus `site.config.ts` ist der zugängliche Name. Ändert sich der Name, zeigt die Komponente die Bildmarke mit dem Namen als Text.
* `site/public/`: `favicon.svg` (ersetzt), `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `images/og-standard.png` (Bildplatz `og-standard`, wird von `npm run gen` erfasst).
* Noch zu verknüpfen (nicht Teil dieses Auftrags): siehe `FAKTEN_OFFEN.md`.

## 10. Weg zum Zeichen

Rund 70 Skizzen in acht Runden, jede mit Kontaktbogen (groß, 32, 24, 16 px, 16 px ohne Glättung, unscharf, negativ):

| Runde | Ordner | Ergebnis |
|---|---|---|
| 1 | `skizzen/` (14 Skizzen über A, B, C) | Punkt im Ring liest sich als Auge oder Auswahlknopf, zwei Ringe als @ oder Zielscheibe, Wichhäuschen als Drohne, Vogelformen mit Punktkopf als Menschenfigur. Tragfähig nur die bemaßte Wortmarke |
| 2 | `runden/r2/` | Quadrat mit Ring (Turm von oben) nah an Kamera, Sucherrahmen und Instagram. Idee „aus der Sicht wird Messbild“ erstmals, noch grob |
| 3 | `runden/r3/` | Höhenlinie mit Lücke in acht Lagen: immer C, Q, Ein Schalter oder Ladekreis |
| 4 bis 6 | `runden/r4/` bis `r6/` | Kartenausschnitt, Wert in der Lücke, freie Höhenlinie, Schnitt durch den Ring: Auge, Sprechblase, Gesicht |
| 7 und 8 | `runden/r7/`, `r8/` | Stufenring. Stufen nach außen wirken wie eine Sprechblase, Stufen nach innen behalten den runden Umriss: Durchbruch |
| Kandidaten | `runden/kandidaten/` | drei ausgearbeitet auf Raster mit Prüfbogen: A Messring, B Standflug, C Punkt im Maß |
| Verfeinerung 1 bis 3 | `runden/f1/`, `f1b/`, `f2/`, `final-pruefung/` | Stufen bündig zum Kreis, Rastermaß 6 (drei gleiche Stufen), Lage gegen das Gesicht, Punkt auf das Raster, Schrift von Hand, Prüfbogen der Endfassung |

**Alternativen** (`alternativen/`, je mit Prüfbogen):

* **B Standflug:** eckiger Turmfalke, Kopf als ruhiger Punkt, Stoß gefächert. Liest sich als Vogel, wirkt aber trotz Vorgaben wie ein Sturzflug und ist in 16 px nur ein Kreuz. Nähe zu Falcon Eye am größten. Nicht empfohlen.
* **C Bemaßte Wortmarke:** Schriftzug allein (`wortmarke.svg`, `wortmarke-einzeilig.svg`), kleine Marke „Punkt im Maß“. Die Wortmarke ist stark und eigen, die kleine Marke liest sich als Hantel oder Schieberegler. Gut als Wortmarke für lange Flächen, als Zeichen zu schwach.

**Werkzeuge** (`werkzeug/`): `bauen.py` erzeugt alle Endfassungen reproduzierbar, `logo_tsx.py` schreibt `Logo.tsx`, `alternativen.py`, `uebersicht.py`, dazu Geometrie (`geo.py`, `messring.py`, `pfad.py`), Text in Pfade (`textpath.py`, HarfBuzz und fontTools) und Prüfbögen (`kontaktbogen.py`, `testbogen.py`). Maße als `werkzeug/masse.json`.
