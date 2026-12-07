# Redesign „Flugmodus“ (07.12.2026)

Auslöser: Joel will die Seite „geiler“, wie adriano-franz.de: mehr Animation, große Schrift, dunkel, moderner. Diese Fassung geht `design-system.md` (Abschnitte 0.1 und 0.2) vor, wo sie widerspricht. Unverändert bleiben: Logo, Schriften, Texte der Seiten, die Regel „nie ein dauerhaft sichtbarer CTA“, Kennzeichnung jedes Bildes, AA Kontraste.

**Leitidee:** Die Seite ist der Blick durch die Kamera der Drohne. Drei Mittel tragen das: der Sucher (Eckwinkel um Bilder), die Telemetrie (kleine Anzeige mit laufenden Werten) und das Wärmebild (Farbskala thermal-1 bis thermal-5 für Verläufe und den Wärmebild Effekt).

## Farben

| Name | Wert | Rolle |
|---|---|---|
| Nachtgrund | `#0B0919` | Grund der Seite (Ton `default`) |
| Nachtviolett | `#171234` | Bühne für Technik, Demo, Fragen, Rechner (Ton `contrast`), Karten, Schrift auf Gelb und Hell |
| Ultraviolett, Akzent | `#502FB0`, `#7552DB` | Glühen, Flächen, Fokus, Buttons in Formularen |
| Signalgelb | `#FFD60F` | die eine laute Farbe: Hauptbutton, Punkt vor Etiketten, Markierungen, vollflächige Abschnitte (Ton `signal`) |
| Silbergrau | `#F5F5F7` | heller Kontrastabschnitt (Ton `muted`), höchstens ein Drittel der Seite |
| Wärmebild Skala | `#171234` bis `#FFEBD3` | Verläufe, Glühen, Wärmebild Effekt im ersten Bildschirm |

Werte und Kontraste stehen in `site/src/styles/tokens.css` (maßgeblich, `02_design/tokens.css` zeigt den Stand davor).

Regeln: Auf Gelb steht nur Nachtviolett (12,6:1), nie Weiß. Weiß und Flieder nur auf Dunkel. Der Wechsel dunkel, Gelb, hell gibt den Rhythmus, `PageView` verteilt die Töne je Seite (Preise und Ergebnis hell, Abschluss gelb, alles andere dunkel).

## Schrift

Sofia Sans Condensed 800 bis 900 für alles Große, Laufweite −0,025 em, Zeilenhöhe 0,92. Sofia Sans 400 für Fließtext mit 18 px.
H1 Startseite `clamp(3rem, 9vw, 8.5rem)`, H1 der anderen Seiten je nach Länge in drei Stufen (bis 6,5 rem), Kapitel H2 `clamp(2.4rem, 6vw, 5.5rem)`, Riesenwörter `clamp(4rem, 17vw, 15rem)`. Etikett über einem Kapitel: ein Wort in normaler Schreibweise mit gelbem Punkt davor. Anzeige (HUD) in Sofia Sans Condensed 600 mit Tabellenziffern, Versalien nur dort.

## Bewegung

1. Ein Antrieb: der Scrollfortschritt steht als Zahl `--p` (0 bis 1) am Element. Browser mit `animation-timeline: view()` setzen sie ohne Skript, alle anderen über die kleine Insel `Motion` (IntersectionObserver plus requestAnimationFrame). Stile rechnen daraus `transform`, `opacity` und `clip-path`.
2. Ein großer Moment (Scroll Szene der Startseite), sonst leise Antworten: Überschriften steigen zeilenweise hinter einer Maske hervor, Bilder öffnen sich per `clip-path` mit leichtem Zoom, Karten folgen gestaffelt, Parallaxe nur an Bildbändern.
3. Nichts verschiebt das Layout: keine animierten Maße, Zahlen mit Tabellenziffern und fester Breite.
4. `prefers-reduced-motion`: keine Bewegung. Szene ohne Anheften als ruhiges Bild, Wörter gefüllt, Laufband steht und lässt sich schieben, Zahlen stehen sofort, Cursor Punkt aus.
5. Ohne Skript ist alles sichtbar. Verborgen wird nur, was beim Laden unterhalb des Bildschirms liegt.

## Pflichtstücke

| Nr. | Stück | Umsetzung |
|---|---|---|
| 1 | Scroll Szene Startseite | `page/Hero.tsx` (Variante `scene`), `page/Hud.tsx`. Bühne `sticky`, 260 svh (Handy 230 svh, Sucher als Querformat mit Schwenk). Foto im Sucher, HUD (REC mit Zeit, ALT, Koordinaten von Ottweiler, Akku, Modus), H1 davor. Beim Scrollen: Sucher öffnet sich zum Vollbild, Wärmebild wischt darüber (dasselbe Foto, im Browser auf einem kleinen Canvas über seine Helligkeit auf die Skala thermal-1 bis -5 gelegt, kein neues Bild, berechnet beim ersten Scrollen), Modus springt von SICHT auf THERMO, „TURMFALKE“ zieht durch. Text und Buttons liegen nicht in der angehefteten Ebene, sie scrollen weg (Regel kein dauerhafter CTA) |
| 2 | Gelber Abschnitt mit drei Riesenwörtern | Block `trust` mit `layout: "words"`: „fest.“, „klar.“, „versichert.“ füllen sich von Kontur zu Fläche, daneben Beleg und Satz aus den Inhalten, Trennlinien |
| 3 | Karussell Leistungen | Block `pageList` mit `layout: "carousel"`, Insel `ui/Carousel.tsx`: scroll-snap, ziehbar, Pfeile, Pfeiltasten, Zähler „01 / 10“ |
| 4 | Laufband | `ui/Marquee.tsx`: Leistungen als Links, langsam, hält bei Zeigen und Fokus |
| 5 | Zahlen zählen hoch | `data-count` an Kennzahlen der Technik, Preisen der Preiskarten, Fristen im Ablauf und den Kilometern der Anfahrt. Nur Zahlen aus Inhalten und `site.config.ts` |
| 6 | Einblendungen | `data-reveal` (Zeilenmaske, Bild, Staffel), Parallaxe an Bildbändern |
| 7 | Buttons, Links, Cursor | Pillen mit Pfeil im Kreis (`ui/button.ts`), Unterstreichung wächst von links, Cursor Punkt nur mit Maus |
| 8 | Kopfzeile | durchsichtig über dem ersten Bildschirm, danach dunkel mit Unschärfe, weg beim Runterscrollen, da beim Hochscrollen. Menü am Handy als Vollbild mit riesigen Punkten. Kein Button |
| 9 | Alle Seitentypen | über die Block Komponenten, siehe unten |
| 10 | Rechner und Strecke | dunkle Bühne, gleiche Bedienung |
| 11 | Fußzeile | Spalten mit feinen Linien, darunter der Schriftzug über die ganze Breite |

## Was je Baustein passiert

| Baustein | Neu |
|---|---|
| `Hero` | dunkle Bühne, links Etikett, H1, Satz, Preis, Pillen. Rechts das Foto im Sucher mit Eckwinkeln und kleiner Anzeige. Startseite als Scroll Szene |
| `Section`, `BlockHeader` | Etikett mit gelbem Punkt, große H2 linksbündig, Satz daneben. Töne `default`, `contrast`, `muted`, `signal` |
| `trust` | Zeile aus Chips mit Punkt, auf der Startseite der gelbe Abschnitt |
| `pageList`, `links`, `useCases`, `examples` | Fotokarten auf Dunkel, feine Linie, Glühen beim Zeigen, Startseite als Karussell |
| `tech`, `stats` | Kacheln mit feiner Linie, Zahlen zählen hoch, Glühen in Ultraviolett hinter der Drohne |
| `process` | Riesenziffern 01 bis 04 als Kontur, Linie darüber |
| `pricing`, `priceTable` | heller Abschnitt, kräftige Karten in Nachtviolett mit großem Preis |
| `faq` | große Zeilen, Plus im Kreis, offen in Gelb |
| `cta` | Abschluss vollflächig in Signalgelb, große Frage, dunkle Pille. In der Seitenmitte dunkle Karte mit Glühen |
| `calculator`, `funnel`, Formulare | dunkle Flächen, Felder mit feiner Linie, Auswahl in Ultraviolett |
| `Header`, `Footer` | siehe Pflichtstücke 8 und 11 |

## Grenzen

Kein Button in der Kopfzeile, nichts Angeheftetes mit CTA, kein schwebender Knopf. Schmucktexte (Etiketten, Anzeige, drei Schlagwörter) behaupten nichts Neues. Die Anzeige ist `aria-hidden`. Der Wärmebild Effekt ist eine Einfärbung des Fotos, die Anzeige nennt das („Farbeffekt, keine Messung“).
