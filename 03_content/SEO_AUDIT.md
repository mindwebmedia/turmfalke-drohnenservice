# SEO Audit und Umsetzung: Turmfalke Drohnenservice

Stand: 06.12.2026, technischer SEO Lead. Recherche mit Quellen: `03_content/research-seo-2026.md`. Prüfskript: `site/scripts/seo-audit.py` (`npm run seo`).

## 1. Ergebnis in Kürze

| Prüfung | Vorher (Stand Commit bac018f) | Nachher |
|---|---|---|
| `npm run seo` (52 Seiten, erzeugtes HTML) | 707 Fehler in 12 Regeln, 20 Warnungen | 0 Fehler, 1 Warnung (Anfragestrecke entsteht im Browser, gewollt) |
| `npm run seo:launch` (Schalter Livegang) | nicht vorhanden | 0 Fehler: Index frei, robots.txt offen mit Sitemap, keine X-Robots-Tag Kopfzeile |
| Lighthouse Handy (Standard) | Performance 71 bis 75, TBT 1,3 bis 2,1 s (je ein Lauf, nach dem SEO Umbau, vor der Arbeit am Tempo) | Performance 76 bis 82 (Median aus 3), SEO 100, Barrierefreiheit 100, Best Practices 100, LCP bis 2,2 s, CLS 0 |

## 2. Befunde vorher (Fehler je Regel, Seiten)

| Regel | Fehler | Seiten | Behoben durch |
|---|---|---|---|
| section ohne Namen (aria-labelledby) | 486 | 51 | `Section` bekommt `heading`, `BlockHeader` setzt dieselbe id an die H2 (`src/lib/heading-id.ts`), eigene Überschriften in Trust, Rechner, Abschluss, Rechtstext, Ratgeber |
| Bildunterschrift nicht als figure und figcaption | 70 | 46 | `Visual` mit Plankopf ist ein `figure`, `PlanHeadRow` ein `figcaption`, keine verschachtelten figure mehr |
| Bild Sitemap fehlt | 30 | Sitemap | `image:image` je Seite in `src/app/sitemap.ts` (eigene Bilder und Bilder der Karten auf Übersichten) |
| LCP Bild ohne fetchpriority high | 27 | 27 | `ShellImage` setzt `fetchPriority="high"` beim Bild mit Vorrang, alle anderen bleiben lazy |
| allgemeine H2 („Passend dazu“) | 20 | 20 | Überschrift der Querverweise nennt das Thema (`relatedTitle`), 10 Leistungsseiten mit eigenem Titel „Passend zur … : Branchen, Regionen, Ratgeber“ |
| FAQ Daten weichen vom sichtbaren Text ab | 17 | 17 | Antworttext in FAQPage wie auf der Seite, mit „zzgl. USt.“ (`plainTextAsShown`) |
| kein Stand (time datetime) | 16 | 16 | `PageStamp` mit Stand und Herausgeber, Leistungsseiten am Ende, Ratgeber im ersten Bildschirm |
| kein Autor oder Herausgeber | 16 | 16 | wie oben, Link auf „Über uns“, Person erst nach Zustimmung (`editorial.author`) |
| Tabelle ohne caption | 12 | 12 | Tabellen ohne eigene Unterschrift bekommen die Überschrift des Abschnitts als unsichtbare caption |
| Zusatz in der Überschrift („Flugbefund als PDF PDF“) | 10 | 10 | Format steht neben der H3, nicht in ihr |
| zu wenige eingehende Links (verwaist) | 2 | 2 | Hub und Spoke: Leistungen, Branchen und Regionen verlinken Ratgeber, Ratgeber verlinken Leistungen und weitere Ratgeber, Stand verlinkt „Über uns“ |
| Organization fehlt | 1 | Startseite | eigener Organization Knoten auf jeder Seite |

Zusätzlich ohne eigene Fehlerzeile: Kurzantworten mit Preis am Anfang aller 10 Preisblöcke der Leistungsseiten, 3 allgemeine H2 umformuliert, Service mit allen Paketen als `offers`, WebPage mit Brotkrumen, Bild und Stand, Bild der Seite als `primaryImageOfPage`, `llms.txt`, Schalter für den Livegang mit Prüfung, Lighthouse Messung als Skript.

## 3. Was `npm run seo` dauerhaft prüft

Kopf: lang="de", viewport, ein Title mit 30 bis 60 Zeichen (eindeutig), eine Description mit 120 bis 155 Zeichen (eindeutig), canonical absolut gleich og:url, Open Graph und Twitter vollständig, robots passend zu launch. Gliederung: genau eine H1 im main mit allen Wörtern des Hauptkeywords, keine Sprünge, keine Überschrift außerhalb der Bereiche, keine allgemeinen H2, Kartentitel unter einer H2 im selben Abschnitt, keine Zusätze in Überschriften, keine Überschrift in Link oder Button. Bereiche: ein header, ein main, ein footer, nav mit Namen, Sprunglink, jede section mit aria-labelledby, keine doppelten ids. Bilder: alt an jedem img, ohne „Symbolbild“ oder „Rendering“, nicht der Dateiname, höchstens 180 Zeichen, width und height, srcset und sizes, höchstens ein Bild mit Vorrang (im ersten Bildschirm, fetchpriority high), figure mit figcaption, SVG mit Namen oder aria-hidden, Datei vorhanden. Links: sprechender Ankertext, keine kaputten Links und Anker, mindestens 3 eingehende Links aus dem Inhalt anderer Seiten. JSON-LD: parst, Typen und Eigenschaften gibt es bei schema.org 29.4 und passen zueinander, Verweise aufgelöst, keine Bewertungen, Pflichtangaben je Typ, Preise in offers stehen sichtbar auf der Seite, FAQ und Brotkrumen gleich dem sichtbaren Text. Inhalt: genug Text im ersten HTML, FAQ als details und summary mit Antwort, Tabellen mit caption und th mit scope, Leistungsseiten mit Preis im ersten Bildschirm und Kostenfrage in der ersten Hälfte der H2, Stand und Herausgeber auf Leistungsseiten und Ratgebern, keine Gedankenstriche, höchstens drei gelbe Buttons, kein CTA in der Kopfzeile. Dateien: Sitemap mit allen indexierbaren Seiten und Bildern, robots.txt passend zu launch.

## 4. Lighthouse am Handy

| Seite | Messung | Performance | Barrierefreiheit | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Startseite | Standard 4 fach (4x, Index 1143) | 81 | 100 | 100 | 100 | 2.0 s | 760 ms | 0 |
| Leistung PV Thermografie | Standard 4 fach (4x, Index 1190) | 76 | 100 | 100 | 100 | 1.9 s | 1.170 ms | 0 |
| Region Saarbrücken | Standard 4 fach (4x, Index 1376) | 80 | 100 | 100 | 100 | 1.5 s | 860 ms | 0 |
| Startseite | geeicht (3.4x, Index 1213) | 82 | 100 | 100 | 100 | 1.8 s | 720 ms | 0 |
| Leistung PV Thermografie | geeicht (3.8x, Index 1400) | 79 | 100 | 100 | 100 | 1.4 s | 940 ms | 0 |
| Region Saarbrücken | geeicht (3.7x, Index 1258) | 82 | 100 | 100 | 100 | 2.2 s | 670 ms | 0 |

Messung: `npm run lighthouse` (Build mit Schalter Livegang, Chrome ohne Fenster, Median von 3 Läufen je Seite). JSON: `03_content/lighthouse-2026-12-06.json`. Während der Messung renderte ein anderer Agent Bilder auf demselben Rechner, der benchmarkIndex schwankte deshalb zwischen 1037 und 1532. Einzelne Läufe lagen bei der Region bei Performance 91 (TBT 390 ms).

Ziel erreicht: SEO 100, Barrierefreiheit 100, Best Practices 100 auf allen drei Seiten. LCP 1,4 bis 2,2 s (gut bis 2,5 s), CLS 0.

Ziel nicht erreicht: Performance 76 bis 82 statt mindestens 95. Ursache ist allein die Total Blocking Time (670 bis 1.170 ms am gedrosselten Handy): React und der Next App Router laden und hydrieren jede Seite (Laufzeit rund 100 KB gzip, dazu die Seitendaten im HTML). Bereits umgesetzt und gemessen: interne Links als a Element statt next/link (Startseite TBT 2.060 auf rund 950 ms), Marken Grafiken als fertiger SVG Text statt tausender React Knoten, jeder Block als eigene Suspense Grenze (Hydrieren in kurzen Schritten, Region in einzelnen Läufen 390 ms), neue Fotos statt großer SVG Grafiken auf der Startseite. Was noch helfen würde (größerer Umbau, nicht ohne Abnahme): weniger Client Komponenten im ersten Bildschirm (Preis und Buttons als reines HTML, Umschalter netto und brutto nur auf Seiten mit Preisblock), Kopfzeile ohne React (Menü mit details und CSS), oder ein statischer Export ohne Hydrieren für reine Inhaltsseiten. Echte Werte der Nutzer (INP statt TBT) erst nach dem Livegang in Search Console prüfen.

## 5. Bilder aus Runde 2 des Render Agenten

Stand 11:10 Uhr: Die Datei DONE lag nach 90 Minuten nicht vor, übernommen ist der vorhandene Stand von `04_images/renders/new-entries.json` (13 Einträge). Alt Texte geprüft und mit den Bildern verglichen: 8 bestehende Bildplätze bekommen Datei, Alt Text und Kennzeichnung „Symbolbild, 3D Rendering“ (Erster Bildschirm PV Thermografie, Industrieinspektion, Luftaufnahmen, Ratgeber Übersicht, Ratgeber PV Kosten, Ratgeber Regeln, Ratgeber Vermessung, Ablauf Flug). 6 neue Bildplätze sind in `content/visuals.json` eingetragen, aber noch nicht in Seiten gesetzt (wie die übrigen Zwischenbilder): `ablauf-vorbereitung`, `ablauf-auswertung`, `zwischen-industrieinspektion`, `zwischen-pv-thermografie` (Alt Text korrigiert: ein Sprung im Glas ist nicht zu sehen), `zwischen-ratgeber-drohnenvermessung-genauigkeit-kosten`, `ueber-uns-ausruestung` (Alt Text korrigiert: keine Ersatzpropeller zu sehen). Später gelieferte Bilder sind nicht übernommen und brauchen eine eigene Prüfung der Alt Texte.

## 6. Vor dem Livegang (offen)

1. Schalter `LAUNCH_DEFAULT = true` in `site/site.config.ts`, danach `npm run seo` (prüft Index, robots.txt, Sitemap). Vorher `npm run seo:launch` zeigt den Zustand ohne Änderung.
2. Domain, Rechtsträger, Anschrift bestätigen. Mit Straße und Postleitzahl erscheint die volle Anschrift automatisch in den Daten, `geo` erst mit bestätigten Koordinaten (site/FAKTEN_OFFEN.md Nr. 35).
3. Google Unternehmensprofil anlegen (Hebel Nr. 2 der Recherche), Profil in `profiles` eintragen (sameAs).
4. Search Console: Domain bestätigen, Sitemap einreichen, Schalter für KI Funktionen prüfen.
5. Stand und Autor bestätigen (`editorial.stand`, `editorial.author`).
6. Erste echte Projekte, Fotos und Erwähnungen auf Fachseiten der Region (Verbände, Innungen, Kammern). Ohne Bewertungen und Links bleibt Platz 1 bei umkämpften Begriffen schwer, bei Leistung plus Ort ist er realistisch.
7. Echte Messwerte der Nutzer (Core Web Vitals) nach dem Livegang in Search Console prüfen.

## 7. Livegang Technik (07.12.2026, Branch golive-seo)

### Befunde und Fixes

| Befund | Fix |
|---|---|
| Vorschaubild beim Teilen war das Bild des ersten Bildschirms als WebP im Format 3 zu 2 (1800 × 1200), ohne Kennzeichnung „Symbolbild“. Netzwerke schneiden auf 1,91 zu 1 zu, LinkedIn und ältere Dienste lesen WebP nicht sicher | je indexierbarer Seite eine eigene Karte 1200 × 630 PNG (Marke, Zeile je Seitentyp, H1, Domain), erzeugt beim Build (`scripts/gen-og.ts`), Twitter Karte groß |
| Sitemap ohne lastmod auf Hubs, Regionen, Branchen und Rechtsseiten | lastmod auf allen 53 Adressen (`pageLastModified`: meta.updatedAt, sonst Stand der Inhalte), WebPage.dateModified gleich |
| Title ohne Hauptkeyword vorn: /einsatzgebiet („Einsatzgebiet im Überblick“), /projekte („Beispielbericht und Ergebnisse“) | „Einsatzgebiet Saarland und RLP“, „Beispiele: Bericht und Ergebnisse“ |
| Article mit nur einem Bild | Bild des ersten Bildschirms (3 zu 2) und Vorschaubild (1,91 zu 1), wie von Google empfohlen |
| WebSite ohne alternateName | alternateName „Turmfalke“ für den Namen der Website im Suchergebnis |
| Jedes Foto war eine Client Komponente (next/image), auf der Startseite 12 Inseln | `ShellImage` rendert ein img mit Attributen aus `getImageProps`, Bild mit Vorrang weiter mit preload und fetchpriority high |
| Formulare ohne Ziel | Route `/api/anfrage` mit Webhook und Resend, ehrlicher Hinweis ohne Variablen (siehe `GOLIVE.md`) |
| Keine Sicherheits Kopfzeilen, keine Weiterleitung ohne www | `site/vercel.json`: HSTS, nosniff, Referrer Policy, Permissions Policy, CSP (im Browser mit 3D Viewer geprüft), Cache, 308 auf www |
| `engines.node` „>=22.12.0“: Vercel hätte die neueste Hauptversion (26.x) genommen, ungetestet | `22.x` |

Neue Regeln in `scripts/seo-audit.py`: Marke und Hauptkeyword vorn im Title, Vorschaubild 1200 × 630 als PNG oder JPEG mit echten Maßen, Twitter Karte, Favicons als SVG und ICO, apple-touch-icon, Manifest mit Icons in echten Maßen, Schrift und Bild mit Vorrang vorgeladen, Zoom nicht gesperrt, theme-color, interne Links ohne Schrägstrich am Ende, keine erfundene Anschrift (Straße, Postleitzahl, geo nur mit Bestätigung in `site.config.ts`), keine fremden Adressen in den Daten, eine WebSite und höchstens eine FAQPage je Seite, Währung EUR, dateModified nicht vor datePublished, lastmod auf jeder Adresse und nicht in der Zukunft, vercel.json (Kopfzeilen, CSP ohne unsafe-eval, Weiterleitung auf www), next.config ohne statischen Export, Node als Hauptversion.

### Lighthouse vorher und nachher

Gleicher Rechner, gleiche Bedingungen, abwechselnd gemessen: vorher = Commit e01d7af, nachher = Branch golive-seo, beide mit Schalter Livegang gebaut. Je Seite zwei Runden mit je zwei Läufen (Median), fünf Seiten (Startseite, PV Thermografie, Saarbrücken, Ratgeber PV Kosten, Preise). Modus „streng“: CPU Drosselung nach Rechenleistung des Rechners (4 × benchmarkIndex / 1500, hier 4,5 bis 7 fach), strenger als PageSpeed Insights.

| Modus | Performance vorher | Performance nachher | TBT nachher | LCP nachher | CLS |
|---|---|---|---|---|---|
| Handy (Lighthouse Standard, 4 fach) | 97 bis 100 | 97 bis 100 | 60 bis 190 ms | 0,9 bis 2,0 s | 0 |
| Handy streng | 88 bis 99 | 90 bis 99 | 110 bis 410 ms | 0,9 bis 1,6 s | 0 |
| Desktop | 100 | 100 | 0 ms | 0,3 bis 0,5 s | 0 |

Barrierefreiheit, Best Practices und SEO: je 100 auf allen Seiten und in allen Modi.

Warum nicht mehr 76 bis 82 wie in Abschnitt 4: Jene Messung lief, während ein anderer Agent auf demselben Rechner Bilder renderte (benchmarkIndex 1037 bis 1532). Heute misst derselbe Code (e01d7af) ohne Last 97 bis 100. Die Werte schwanken auf diesem Rechner (zwei Kerne, andere Agenten bauen parallel) um bis zu 10 Punkte je Lauf, deshalb die abwechselnde Messung. Das Ziel 90 oder mehr am Handy ist im Standard und im strengen Modus erreicht (einzige Ausnahme: ein einzelner strenger Lauf der PV Seite vor der Änderung mit 88). Echte Werte der Nutzer erst nach dem Livegang in der Search Console.
