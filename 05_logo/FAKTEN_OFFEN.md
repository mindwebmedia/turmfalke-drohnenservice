# Offene Fakten zum Logo

Stand: 04.12.2026, Logo Agent. Bis diese Punkte geklärt sind, ist das Logo ein Entwurf. Nichts wurde angemeldet, gekauft oder veröffentlicht.

## 1. Rechtliches

| Punkt | Stand | Nächster Schritt |
|---|---|---|
| **Ähnlichkeit der Bildmarke** | **ungeprüft.** Es gab keinen Bildabgleich mit eingetragenen oder genutzten Zeichen. Die Bewertung „eigenständig“ beruht nur auf eigener Durchsicht und Fachwissen (Punkt im Ring, Zielscheibe, Auge, Sprechblase, Ladekreis wurden in den Runden ausgeschlossen). | Bildähnlichkeitsrecherche durch eine Kanzlei oder einen Rechercheanbieter. Vermutlich einschlägig nach Wiener Klassifikation: Kreise und Ringe (26.1), Kreise mit anderen Figuren kombiniert, Vierecke und Stufen (26.4, 26.11). Die genauen Nummern bestimmt die Kanzlei. |
| **Markenrecherche Wortmarke „Turmfalke“** | **ausstehend.** DPMAregister, EUIPO, TMview und WIPO waren am 03.12.2026 nicht maschinell abfragbar (`01_naming/decision.json`). | Recherche nach älteren Wort und Bildmarken in den Klassen der Leistungen (laut Naming Vorschlag 39, 41, 42, Kanzlei prüft weitere wie 35 und 37). Erst danach Logo freigeben. |
| **Name** | von Joel noch nicht bestätigt. | Bestätigung abwarten. Bei neuem Namen: Schriftzug neu bauen (`werkzeug/bauen.py`, Konstanten oben), die Website zeigt bis dahin automatisch Bildmarke plus Text. |
| **Falcon Eye, Saarbrücken** | Das Bildzeichen konnten wir nicht ansehen (nur Text der Seite). Unser Zeichen zeigt weder Vogel noch Auge. | Vor Freigabe einmal nebeneinanderlegen. |
| **Schrift** | Sofia Sans und Sofia Sans Condensed, SIL OFL 1.1. Nutzung im Logo und Umwandlung in Pfade sind nach OFL erlaubt. Schriftdateien wurden nicht verändert oder weitergegeben. | keiner |

## 2. Prüfungen, die noch fehlen

| Prüfung aus `02_design/logo-brief.md` Abschnitt 9 | Stand |
|---|---|
| Nicht Zielscheibe, nicht Auge (drei Menschen ohne Vorwissen) | **nicht gemacht.** Nur eigene frische Blicke. Mögliche Lesarten: „Ring mit Kerbe“, „angebissener Keks“, „Auge“ ist nicht ausgeschlossen. Mit drei Menschen testen. |
| Abstand per Bildsuche zu jedem Entwurf | nicht möglich gewesen (siehe 1). |
| Favicon im echten Browser (hell und dunkel, Tab, Lesezeichen, Google Suche) | nur als Rasterbild geprüft, nicht im Browser. |
| Logo in der gebauten Website | nicht im Browser angesehen (kein Build in diesem Auftrag). Geprüft wurde nur `npx tsc --noEmit` ohne Fehler. |
| Schneiden und Sticken | rechnerisch geprüft (README Abschnitt 6). Probe am Plotter und an der Stickmaschine fehlt. |

## 3. Druckfarben

Für Ultraviolett `#502FB0`, Nachtviolett `#171234` und Flieder `#D4C9FB` gibt es keine Werte für CMYK, RAL, Pantone, Folie oder Garn. Am Farbfächer bestimmen (auch in `02_design/FAKTEN_OFFEN.md`).

## 4. Verknüpfungen auf der Website (Dateien anderer Besitzer, nicht geändert)

| Datei | Was fehlt |
|---|---|
| `site/src/app/layout.tsx` | `icons` nennt nur `/favicon.svg`. Ergänzen: `/favicon.ico` (sizes 48x48), `/favicon.svg` (type image/svg+xml), `apple: '/apple-touch-icon.png'`. Die PNG Dateien liegen schon in `site/public/`. |
| Web App Manifest | gibt es noch nicht. Bei Bedarf `manifest.webmanifest` mit `icon-192.png`, `icon-512.png` (purpose any) und `icon-maskable-512.png` (purpose maskable), Hintergrund und Theme `#502FB0` oder `#FFFFFF`. |
| `site/content/visuals.json`, Bildplatz `og-standard` | Der Alternativtext lautet „Luftbild mit Wärmebild Verlauf“, das Bild zeigt jetzt Logo, Claim und Höhenlinien. Vorschlag: „Logo Turmfalke Drohnenservice mit dem Satz: Aus einem Flug wird eine Entscheidung.“ |
| Vorschaubild | Die Höhenlinien sind frei erfunden (`brand-visuals.js`, ohne Beschriftung) und kein Kartenausschnitt. |
| Schriften der Website | `tokens.css` der Website nutzt noch Platzhalter (Inter). Für das Logo egal, weil es aus Pfaden besteht. |

## 5. Bewusst nicht verwendet

* Wichhäuschen am Alten Turm in Ottweiler: Zahl und Grundriss sind unbelegt, das Zitat läge zudem nah an einer Drohne mit vier Rotoren.
* Grundriss des Alten Turms: unbelegt. Die Bildmarke behauptet keinen echten Grundriss, sie zeigt einen Turm von oben nur sinnbildlich.
