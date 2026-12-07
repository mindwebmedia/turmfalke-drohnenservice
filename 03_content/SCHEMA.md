# Inhaltsschema der Website (SCHEMA.md)

Stand: 07.12.2026. Diese Datei wird erzeugt: `cd /home/claude/company/site && npm run docs`. Nicht von Hand ändern.
Quelle der Wahrheit: `site/src/content/schema.ts` (zod), `site/site.config.ts`, `site/content/examples/`.

Copy Agenten schreiben ausschließlich die JSON Dateien unter `site/content/pages/`. Dieses Dokument sagt, wie.

## 0. Wegweiser

Das Dokument ist lang. Lesen Sie Abschnitt 1 bis 5 ganz, dann gezielt den Block (Abschnitt 8) und das Beispiel Ihres Seitentyps (Abschnitt 12).

| Abschnitt | Zeilen |
| --- | --- |
| 1. So arbeiten Copy Agenten | 43 bis 55 |
| 2. Seitentypen und Slugs | 58 bis 141 |
| 3. Felder der Seite | 144 bis 202 |
| 4. CTA Objekt | 205 bis 227 |
| 5. Texte: Auszeichnung, Platzhalter, Links | 230 bis 274 |
| 6. Daten aus site.config.ts | 277 bis 361 |
| 7. Icons | 364 bis 380 |
| 8. Blöcke | 383 bis 992 |
| 9. Inhaltsknoten | 995 bis 1058 |
| 10. Bildplätze | 1061 bis 1069 |
| 11. Validator | 1072 bis 1117 |
| 12.1 Beispiel home (Startseite) | 1120 bis 1340 |
| 12.2 Beispiel hub (Übersichtsseite) | 1343 bis 1405 |
| 12.3 Beispiel service (Leistungsseite) | 1408 bis 1667 |
| 12.4 Beispiel industry (Branchenseite) | 1670 bis 1783 |
| 12.5 Beispiel region (Regionsseite) | 1786 bis 1894 |
| 12.6 Beispiel pricing (Preisseite) | 1897 bis 2000 |
| 12.7 Beispiel funnel (Anfragestrecke) | 2003 bis 2043 |
| 12.8 Beispiel thanks (Danke Seite) | 2046 bis 2088 |
| 12.9 Beispiel projects (Projekte) | 2091 bis 2196 |
| 12.10 Beispiel tech (Technik) | 2199 bis 2324 |
| 12.11 Beispiel article (Ratgeber) | 2327 bis 2488 |
| 12.12 Beispiel about (Über uns) | 2491 bis 2573 |
| 12.13 Beispiel partner (Partnerprogramm) | 2576 bis 2666 |
| 12.14 Beispiel contact (Kontakt) | 2669 bis 2706 |
| 12.15 Beispiel legal (Rechtstext) | 2709 bis 2756 |
| 12.16 Beispiel notFound (Fehlerseite) | 2759 bis 2794 |

<!-- anchor:arbeiten -->
## 1. So arbeiten Copy Agenten

- **Eine Datei je Seite.** Die Dateien liegen in `/home/claude/company/site/content/pages/`. Der Dateipfad ist der Slug: `index.json` ist die Startseite, `leistungen/pv-thermografie.json` ist `/leistungen/pv-thermografie`, `404.json` ist die Fehlerseite.
- **Für jeden Slug gibt es schon eine Datei.** Sie überschreiben nur Dateien. Sie legen keine neuen Slugs an und benennen nichts um. Die Slugs stehen fest (Briefing Abschnitt 9, Liste in Abschnitt 2).
- **Nur diese JSON Dateien ändern.** Preise, Namen der Leistungen, Telefon und Marke stehen in `site/site.config.ts` und kommen über Platzhalter in den Text (Abschnitt 5.2).
- **Platzhalter Seiten** tragen `"_placeholder": true`. Wenn der echte Text steht, das Feld entfernen (und `_note` auch, wenn es nichts mehr zu sagen gibt).
- **Prüfen nach jeder Änderung:** `cd /home/claude/company/site && npm run validate`. Die Seite ist fertig, wenn für die Datei keine Zeile mit ERROR mehr erscheint. Zeilen mit WARN sind Hinweise aus dem Briefing und sollten begründet sein, wenn sie bleiben.
- **Aufbau einer Seite:** `type`, `seo`, `hero` (enthält die einzige H1) und `sections` (Liste von Blöcken in der Reihenfolge der Seite).
- **Texte sind reiner Text.** Kein HTML, kein Markdown außer `**fett**` und `[Text](/slug)`.
- **Sprache** (Briefing Abschnitt 11): Sie, kurze Sätze, Zahlen mit Einheit, deutsche Wörter. Keine Gedankenstriche und kein Bindestrich mit Leerzeichen davor und danach als Satzzeichen (der Validator meldet beides als Fehler). Anführungszeichen deutsch: „so“.
- **Ehrlichkeit** (Briefing Abschnitt 2): keine erfundenen Kundenstimmen, Zahlen, Siegel, Referenzen. Der Validator warnt bei Wörtern wie „zertifiziert“ oder „Gutachten“.
- **Unbekannte Felder sind ein Fehler.** Das Schema ist streng: Tippfehler in Feldnamen fallen sofort auf.
- **Vorlagen:** Abschnitt 12 zeigt je Seitentyp eine vollständige Beispielseite. Dieselben Dateien liegen in `site/content/examples/<typ>.json`.

<!-- anchor:seitentypen -->
## 2. Seitentypen und Slugs

| type | Name | Slugs | Pflichtblöcke | Empfohlene Blöcke in dieser Reihenfolge | Hauptbutton und Abschluss |
| --- | --- | --- | --- | --- | --- |
| `home` | Startseite | `/` | keine | `trust`, `benefits`, `pageList`, `viewer`, `deliverables`, `process`, `pricing`, `promise`, `serviceArea`, `faq`, `cta` | ja |
| `hub` | Übersichtsseite | `/leistungen`, `/branchen`, `/einsatzgebiet`, `/ratgeber` | einer von `pageList`, `useCases` | `pageList`, `benefits`, `links`, `cta` | ja |
| `service` | Leistungsseite | `/leistungen/pv-thermografie`, `/leistungen/dachinspektion`, `/leistungen/gebaeudethermografie` und 7 weitere | keine | `trust`, `problem`, `benefits`, `deliverables`, `viewer`, `process`, `pricing`, `calculator`, `compare`, `tech`, `faq`, `cta` | ja |
| `industry` | Branchenseite | `/branchen/solar`, `/branchen/dachdecker`, `/branchen/bauunternehmen` und 7 weitere | keine | `problem`, `useCases`, `benefits`, `process`, `promise`, `faq`, `cta` | ja |
| `region` | Regionsseite | `/drohnenservice-saarland`, `/drohnenservice-rheinland-pfalz`, `/drohnenservice-saarbruecken` und 7 weitere | keine | `trust`, `useCases`, `richText`, `serviceArea`, `faq`, `cta` | ja |
| `pricing` | Preisseite | `/preise` | einer von `priceTable`, `pricing` | `calculator`, `priceTable`, `richText`, `promise`, `faq`, `cta` | ja |
| `funnel` | Anfragestrecke | `/anfrage` | `funnel` | `funnel`, `trust` | nein |
| `thanks` | Danke Seite | `/anfrage/danke` | keine | `process`, `links` | nein |
| `projects` | Projekte | `/projekte` | keine | `deliverables`, `examples`, `viewer`, `cta` | ja |
| `tech` | Technik | `/technik` | keine | `stats`, `tech`, `richText`, `faq`, `cta` | ja |
| `article` | Ratgeber | `/ratgeber/pv-thermografie-kosten`, `/ratgeber/dachinspektion-drohne-kosten`, `/ratgeber/drohnenvermessung-genauigkeit-kosten` und 6 weitere | `articleBody` | `articleBody`, `faq`, `links`, `cta` | ja |
| `about` | Über uns | `/ueber-uns` | keine | `richText`, `team`, `benefits`, `promise`, `cta` | ja |
| `partner` | Partnerprogramm | `/partner` | keine | `problem`, `pricing`, `process`, `faq`, `cta` | ja |
| `contact` | Kontakt | `/kontakt` | `contact` | `contact`, `cta` | nein |
| `legal` | Rechtstext | `/impressum`, `/datenschutz` | `legalText` | `legalText` | nein |
| `notFound` | Fehlerseite | `404 (Fehlerseite)` | keine | `links` | nein |

Spalte „Hauptbutton und Abschluss“: Bei „ja“ erwartet der Validator `hero.primaryCta` und als letzten Block einen Block `cta` (sonst Warnung).

Leistungs, Branchen und Regionsseiten bekommen automatisch Querverweise zueinander (Zuordnung in `site.config.ts`). Dafür ist kein Block nötig.

**Alle 55 Slugs:**

| Slug | Datei | type |
| --- | --- | --- |
| `(Fehlerseite)` | `content/pages/404.json` | `notFound` |
| `/` | `content/pages/index.json` | `home` |
| `/leistungen` | `content/pages/leistungen.json` | `hub` |
| `/leistungen/pv-thermografie` | `content/pages/leistungen/pv-thermografie.json` | `service` |
| `/leistungen/dachinspektion` | `content/pages/leistungen/dachinspektion.json` | `service` |
| `/leistungen/gebaeudethermografie` | `content/pages/leistungen/gebaeudethermografie.json` | `service` |
| `/leistungen/drohnenvermessung` | `content/pages/leistungen/drohnenvermessung.json` | `service` |
| `/leistungen/3d-modell` | `content/pages/leistungen/3d-modell.json` | `service` |
| `/leistungen/baudokumentation` | `content/pages/leistungen/baudokumentation.json` | `service` |
| `/leistungen/3d-visualisierung` | `content/pages/leistungen/3d-visualisierung.json` | `service` |
| `/leistungen/luftaufnahmen` | `content/pages/leistungen/luftaufnahmen.json` | `service` |
| `/leistungen/industrieinspektion` | `content/pages/leistungen/industrieinspektion.json` | `service` |
| `/leistungen/wild-und-landwirtschaft` | `content/pages/leistungen/wild-und-landwirtschaft.json` | `service` |
| `/branchen` | `content/pages/branchen.json` | `hub` |
| `/branchen/solar` | `content/pages/branchen/solar.json` | `industry` |
| `/branchen/dachdecker` | `content/pages/branchen/dachdecker.json` | `industry` |
| `/branchen/bauunternehmen` | `content/pages/branchen/bauunternehmen.json` | `industry` |
| `/branchen/architekten` | `content/pages/branchen/architekten.json` | `industry` |
| `/branchen/hausverwaltung` | `content/pages/branchen/hausverwaltung.json` | `industry` |
| `/branchen/industrie` | `content/pages/branchen/industrie.json` | `industry` |
| `/branchen/landwirtschaft-jagd` | `content/pages/branchen/landwirtschaft-jagd.json` | `industry` |
| `/branchen/kommunen` | `content/pages/branchen/kommunen.json` | `industry` |
| `/branchen/versicherungen` | `content/pages/branchen/versicherungen.json` | `industry` |
| `/branchen/energieberater` | `content/pages/branchen/energieberater.json` | `industry` |
| `/einsatzgebiet` | `content/pages/einsatzgebiet.json` | `hub` |
| `/drohnenservice-saarland` | `content/pages/drohnenservice-saarland.json` | `region` |
| `/drohnenservice-rheinland-pfalz` | `content/pages/drohnenservice-rheinland-pfalz.json` | `region` |
| `/drohnenservice-saarbruecken` | `content/pages/drohnenservice-saarbruecken.json` | `region` |
| `/drohnenservice-neunkirchen` | `content/pages/drohnenservice-neunkirchen.json` | `region` |
| `/drohnenservice-homburg` | `content/pages/drohnenservice-homburg.json` | `region` |
| `/drohnenservice-saarlouis` | `content/pages/drohnenservice-saarlouis.json` | `region` |
| `/drohnenservice-st-wendel` | `content/pages/drohnenservice-st-wendel.json` | `region` |
| `/drohnenservice-kaiserslautern` | `content/pages/drohnenservice-kaiserslautern.json` | `region` |
| `/drohnenservice-trier` | `content/pages/drohnenservice-trier.json` | `region` |
| `/drohnenservice-mainz` | `content/pages/drohnenservice-mainz.json` | `region` |
| `/preise` | `content/pages/preise.json` | `pricing` |
| `/anfrage` | `content/pages/anfrage.json` | `funnel` |
| `/anfrage/danke` | `content/pages/anfrage/danke.json` | `thanks` |
| `/projekte` | `content/pages/projekte.json` | `projects` |
| `/technik` | `content/pages/technik.json` | `tech` |
| `/ratgeber` | `content/pages/ratgeber.json` | `hub` |
| `/ratgeber/pv-thermografie-kosten` | `content/pages/ratgeber/pv-thermografie-kosten.json` | `article` |
| `/ratgeber/dachinspektion-drohne-kosten` | `content/pages/ratgeber/dachinspektion-drohne-kosten.json` | `article` |
| `/ratgeber/drohnenvermessung-genauigkeit-kosten` | `content/pages/ratgeber/drohnenvermessung-genauigkeit-kosten.json` | `article` |
| `/ratgeber/waermebildkamera-leihen-oder-beauftragen` | `content/pages/ratgeber/waermebildkamera-leihen-oder-beauftragen.json` | `article` |
| `/ratgeber/drohnenflug-regeln-saarland-rheinland-pfalz` | `content/pages/ratgeber/drohnenflug-regeln-saarland-rheinland-pfalz.json` | `article` |
| `/ratgeber/kitzrettung-drohne-ablauf` | `content/pages/ratgeber/kitzrettung-drohne-ablauf.json` | `article` |
| `/ratgeber/pv-anlage-pruefen-wann-wie-oft` | `content/pages/ratgeber/pv-anlage-pruefen-wann-wie-oft.json` | `article` |
| `/ratgeber/drohne-wohngebiet-datenschutz` | `content/pages/ratgeber/drohne-wohngebiet-datenschutz.json` | `article` |
| `/ratgeber/gebaeudethermografie-innen-oder-aussen` | `content/pages/ratgeber/gebaeudethermografie-innen-oder-aussen.json` | `article` |
| `/ueber-uns` | `content/pages/ueber-uns.json` | `about` |
| `/partner` | `content/pages/partner.json` | `partner` |
| `/kontakt` | `content/pages/kontakt.json` | `contact` |
| `/impressum` | `content/pages/impressum.json` | `legal` |
| `/datenschutz` | `content/pages/datenschutz.json` | `legal` |

<!-- anchor:seite -->
## 3. Felder der Seite

### 3.1 Oberste Ebene

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `_placeholder` | true oder false | optional |  |  | true markiert die Seite als Platzhalter. Der Copy Agent entfernt das Feld, sobald der echte Text steht. |
| `_note` | Text | optional | 1 bis 2000 Zeichen |  | Interne Notiz. Wird nie angezeigt. |
| `type` | Auswahl: `home`, `hub`, `service`, `industry`, `region`, `pricing`, `funnel`, `thanks`, `projects`, `tech`, `article`, `about`, `partner`, `contact`, `legal`, `notFound` | Pflicht |  |  | Seitentyp. Muss zum Slug passen (siehe Tabelle Seitentypen). |
| `label` | Text | optional | 1 bis 60 Zeichen | bis 28 Zeichen | Kurzname für Brotkrumen, Karten und Listen. Bei Leistungs, Branchen und Regionsseiten kommt der Kurzname aus site.config.ts. |
| `teaser` | Text | optional | 1 bis 300 Zeichen | 80 bis 140 Zeichen | Kurztext für Karten und Listen auf Übersichtsseiten. Ohne Angabe wird hero.sub verwendet. |
| `seo` | Objekt | Pflicht |  |  | Angaben für Suchmaschinen (3.2). |
| `hero` | Objekt | Pflicht |  |  | Erster Bildschirm mit der einzigen H1 (3.3). |
| `meta` | Objekt | optional |  |  | Datum und Autor, vor allem für Ratgeber (3.4). |
| `options` | Objekt | optional |  |  | Schalter für das Verhalten der Seite (3.4). |
| `sections` | Liste von Blöcken | Pflicht | 0 bis 30 Einträge |  | Blöcke in der Reihenfolge der Seite (Abschnitt 8). Eine leere Liste ist erlaubt. |

### 3.2 seo

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `seo.title` | Text | Pflicht | 1 bis 100 Zeichen | 50 bis 60 Zeichen | Seitentitel für Suchergebnis und Browser Tab. Hauptkeyword vorn, Marke über {marke} am Ende. Höchstens 60 Zeichen nach Ersetzen der Platzhalter. |
| `seo.description` | Text | Pflicht | 1 bis 240 Zeichen | 120 bis 155 Zeichen | Beschreibung für das Suchergebnis: Nutzen, Region, Preis. 120 bis 155 Zeichen nach Ersetzen der Platzhalter. |
| `seo.primaryKeyword` | Text | Pflicht | 1 bis 80 Zeichen |  | Hauptkeyword der Seite aus keywords.md, klein geschrieben. |
| `seo.secondaryKeywords` | Liste | Pflicht | 0 bis 12 Einträge |  | Nebenkeywords aus keywords.md. Leere Liste ist erlaubt. |
| `seo.secondaryKeywords[]` | Text |  | 1 bis 80 Zeichen |  | Nebenkeyword. |
| `seo.noindex` | true oder false | optional |  |  | true nimmt die Seite aus Index und Sitemap. Danke und Fehlerseite sind immer noindex. |
| `seo.ogImage` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild für die Vorschau beim Teilen. Standard: hero.visual, sonst og-standard. |

Der Validator prüft Title und Description **nach dem Ersetzen der Platzhalter**: Title höchstens 60 Zeichen, Description 120 bis 155 Zeichen. `{marke}` zählt zurzeit 24 Zeichen („Turmfalke Drohnenservice“), `{kurzmarke}` zählt 9 Zeichen. Bei Titles der Form `<Thema> | {marke}` bleiben für das Thema höchstens 33 Zeichen.

### 3.3 hero

Erster Bildschirm (Briefing Abschnitt 10): H1 mit Hauptkeyword, ein Satz Nutzen, bis zu drei kurze Belege, Hauptbutton, zweite Aktion.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `hero.eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der H1, zum Beispiel Leistungsart oder Region. |
| `hero.h1` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Einzige H1 der Seite. Enthält das Hauptkeyword. |
| `hero.sub` | Text | optional | 1 bis 400 Zeichen | 90 bis 180 Zeichen | Ein Satz Nutzen. |
| `hero.bullets` | Liste | optional | 0 bis 3 Einträge |  | Bis zu 3 kurze Belege. |
| `hero.bullets[]` | Text |  | 1 bis 100 Zeichen | bis 45 Zeichen | Kurzer Beleg. |
| `hero.primaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Hauptbutton, in der Regel „Preis berechnen“. |
| `hero.secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite Aktion, zum Beispiel „Beispielbericht ansehen“ oder „Rückruf anfordern“. |
| `hero.visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild im ersten Bildschirm. |
| `hero.priceFrom` | Preis ID (Abschnitt 6.1) | optional |  |  | Preis ID für die Zeile „ab ... €“ im ersten Bildschirm. |
| `hero.note` | Text | optional | 1 bis 200 Zeichen | bis 90 Zeichen | Kleiner Hinweis unter den Buttons. |

### 3.4 meta und options

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `meta.publishedAt` | Datum | optional |  | JJJJ-MM-TT | Datum der Veröffentlichung. Pflicht bei Ratgebern. |
| `meta.updatedAt` | Datum | optional |  | JJJJ-MM-TT | Datum der letzten inhaltlichen Änderung. |
| `meta.author` | Text | optional | 1 bis 80 Zeichen |  | Autor. Nur echte Personen. |
| `meta.readingMinutes` | Zahl | optional | 1 bis 60 |  | Lesezeit in Minuten. |
| `options.autoLinks` | true oder false | optional |  |  | false schaltet die automatischen Querverweise ab. Standard: true bei service, industry, region. |
| `options.stickyBar` | true oder false | optional |  |  | Entfällt seit 04.12.2026: Es gibt keine feste Leiste und keinen anderen dauerhaft sichtbaren Button. Der Validator meldet das Feld als Fehler. Bleibt nur, damit alte Dateien lesbar bleiben. |
| `options.breadcrumbs` | true oder false | optional |  |  | false blendet die Brotkrumen aus. Standard: true außer auf der Startseite. |

<!-- anchor:cta -->
## 4. CTA Objekt

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `label` | Text | Pflicht | 1 bis 60 Zeichen | bis 28 Zeichen | Beschriftung des Buttons. Bei intent calculator immer genau „Preis berechnen“. |
| `href` | Linkziel (Abschnitt 5.3) | Pflicht | 1 bis 300 Zeichen |  | Linkziel. Intern: /slug, /slug#anker, /anfrage?leistung=<Leistung>. Sonst tel:{telefon}, mailto:{email} oder https://... Der Validator prüft, dass interne Ziele existieren. |
| `intent` | Auswahl: `calculator`, `callback`, `sample`, `phone`, `link` | Pflicht |  |  | calculator = Hauptaktion (Rechner, Anfragestrecke). callback = Rückruf. sample = Beispielbericht. phone = Anruf (href tel:{telefon}). link = sonstiger Link. |

| intent | Zweck | Regel des Validators |
| --- | --- | --- |
| `calculator` | Hauptaktion der ganzen Website | label ist immer genau „Preis berechnen“. href ist `/anfrage`, `/anfrage?leistung=<Leistung>` oder `/preise#rechner`. |
| `callback` | Rückruf anfordern | Üblich: `/kontakt#rueckruf` |
| `sample` | Beispielbericht ansehen | Üblich: `/projekte#beispielbericht` |
| `phone` | Anruf | href ist `tel:{telefon}`. Die Nummer steht zusätzlich als Text im label, zum Beispiel „Anrufen: {telefon}“. |
| `link` | Jeder andere Link | Interner Pfad oder https Adresse. |

Beispiel:

```json
{ "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
```

Erlaubte Werte für intent: `calculator`, `callback`, `sample`, `phone`, `link`.

<!-- anchor:texte -->
## 5. Texte: Auszeichnung, Platzhalter, Links

### 5.1 Leichte Auszeichnung

| Schreibweise | Ergebnis | Hinweis |
| --- | --- | --- |
| `**Text**` | fett | Sparsam. Nicht für Überschriften. |
| `[Text](/slug)` | Link | Ziele siehe 5.3. |
| Leerzeile im Feld `faq.items[].answer` | neuer Absatz | Als `\n\n` im JSON. Nur in diesem Feld. |

Alles andere erscheint so, wie es dasteht. HTML, Markdown Überschriften und geschweifte Klammern ohne gültigen Platzhalter sind Fehler.

### 5.2 Platzhalter

Platzhalter holen Werte aus `site.config.ts`. So steht jeder Wert nur an einer Stelle. **Marke, Telefon, E-Mail und Preise nie ausschreiben.**

| Platzhalter | Wert zurzeit | Hinweis |
| --- | --- | --- |
| `{marke}` | Turmfalke Drohnenservice | Voller Name. Gehört in jeden Title und zur ersten Nennung im Text. |
| `{kurzmarke}` | Turmfalke | Kurzform für den Fließtext nach der ersten Nennung. |
| `{firma}` | MindWebMedia GbR | Rechtsträger. Für Impressum, Datenschutz und Fußzeile. |
| `{telefon}` | 0151 44915708 | In Linkadressen wird daraus die Nummer mit +49. |
| `{email}` | kontakt@turmfalke-drohnenservice.de |  |
| `{domain}` | turmfalke-drohnenservice.de |  |
| `{ort}` | Ottweiler |  |
| `{gebiet}` | Saarland und Rheinland-Pfalz |  |
| `{preis:<Preis ID>}` | zum Beispiel `{preis:pv-check-gewerbe}` wird „690 €“ | Nur der Betrag. „ab“ oder „im Monat“ schreiben Sie selbst. Auf der Seite folgt der Betrag dem Umschalter netto und brutto. Hinter dem ersten Preis eines Textfelds steht automatisch „zzgl. USt.“ oder „inkl. USt.“. Deshalb nie „netto“ oder „brutto“ hinter den Platzhalter schreiben. |

Platzhalter gelten in allen Textfeldern, auch in `seo.title` und `seo.description` (dort immer netto).

### 5.3 Linkziele

| Form | Beispiel | Prüfung |
| --- | --- | --- |
| Interne Seite | `/leistungen/pv-thermografie` | Die Seite muss existieren. |
| Interne Seite mit Anker | `/preise#rechner` | Auf der Zielseite muss ein Block mit `"id": "rechner"` stehen. |
| Anker auf derselben Seite | `#faq` | Block mit dieser id auf derselben Seite. |
| Anfragestrecke mit Vorauswahl | `/anfrage?leistung=pv-thermografie` | Erlaubte Parameter: `leistung`, `variante`, `kwp`, `m2`, `hektar`, `optionen`, `kunde`, `ort`, `objekt`. Nur für `/anfrage` und `/preise`. |
| Telefon | `tel:{telefon}` | Immer mit Platzhalter. |
| E-Mail | `mailto:{email}` | Immer mit Platzhalter. |
| Fremde Seite | `https://webstore.iec.ch/publication/28628` | Nur https. Für Quellen. |

Feste Anker, die es schon gibt: `/preise#rechner`, `/projekte#beispielbericht`, `/kontakt#rueckruf`. Wer diese Seiten überschreibt, behält die Blöcke mit diesen ids.

In der Vorschau werden Pfade zu Hash Namen (`/leistungen/pv-thermografie` wird `#leistungen--pv-thermografie`). Darum bestehen Slugs nur aus Kleinbuchstaben, Ziffern und einzelnen Bindestrichen. Reserviert und nie als Slug erlaubt: `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*`.

<!-- anchor:daten -->
## 6. Daten aus site.config.ts

Diese Werte ändern Copy Agenten nicht. Sie verweisen nur darauf.

### 6.1 Preise (Preis IDs)

Alle Beträge netto. „Vorschlag“ heißt: Preis mit Stern im Briefing, Joel muss ihn vor dem Livegang bestätigen (`site/FAKTEN_OFFEN.md`).

| Preis ID | Bezeichnung | Anzeige | Umfang | Status |
| --- | --- | --- | --- | --- |
| `pv-check-privat` | PV Check Privat | 335,29 € | bis 30 kWp | aus dem Briefing |
| `pv-check-sammeltermin` | PV Check Privat im Sammeltermin | 209,24 € | je Haus bis 30 kWp, ab 3 Häusern im selben Ort am selben Termin | aus dem Briefing |
| `pv-check-gewerbe` | PV Check Gewerbe | 690 € | über 30 bis 100 kWp | aus dem Briefing |
| `pv-kwp-zuschlag` | je kWp über 100 kWp | 1,50 € je kWp |  | Vorschlag |
| `pv-check-gross` | PV Check Groß | 2.500 € je Einsatztag | Parks ab 1 MWp | aus dem Briefing |
| `dach-check` | Dach und Fassaden Check | 590 € | Gebäude bis 500 m² Dachfläche | aus dem Briefing |
| `dach-m2-zuschlag` | je m² über 500 m² Dachfläche | 0,40 € je m² |  | Vorschlag |
| `dach-waermebild` | Wärmebild dazu | 150 € |  | Vorschlag |
| `waerme-check` | Wärme Check Gebäude | 590 € | nur in der Heizperiode, früh morgens | aus dem Briefing |
| `aufmass-3d` | Aufmaß und 3D Modell | 790 € | ein Gebäude oder bis 1 Hektar, Volumenberechnung inklusive | aus dem Briefing |
| `aufmass-hektar-zuschlag` | je weiterer Hektar | 120 € je Hektar |  | Vorschlag |
| `baustellen-abo-monatlich` | Baustellen Abo | 490 € im Monat | ein Flug im Monat | aus dem Briefing |
| `baustellen-abo-14-taegig` | Baustellen Abo 14 tägig | 890 € im Monat | ein Flug alle 14 Tage | Vorschlag |
| `baustellen-abo-woechentlich` | Baustellen Abo wöchentlich | 1.490 € im Monat | ein Flug je Woche | Vorschlag |
| `visualisierung` | 3D Visualisierung und Animation | ab 1.900 € | Projektpreis, Richtwert | Vorschlag |
| `luftaufnahmen-foto` | Fotopaket | ab 390 € |  | Vorschlag |
| `luftaufnahmen-film` | Film | ab 890 € |  | Vorschlag |
| `industrie-einsatz` | Industrieinspektion je Einsatz | ab 890 € |  | Vorschlag |
| `industrie-einsatztag` | Industrieinspektion Einsatztag | 1.900 € je Einsatztag |  | Vorschlag |
| `wildschaden-doku` | Wildschaden Doku | 390 € | bis 5 Hektar | aus dem Briefing |
| `kitzrettung` | Kitzrettung | kostenlos | Ehrenamt, nach Verfügbarkeit | aus dem Briefing |
| `partner-abo-basis` | Partner Abo Basis | 890 € im Monat |  | aus dem Briefing |
| `pv-inbetriebnahme-partner` | Inbetriebnahme Check für Solarteure | 290 € | je Anlage, beauftragt über den Solarteur, mehrere Anlagen an einem Tag | aus dem Briefing |
| `partner-abo-plus` | Partner Abo Plus | 1.690 € im Monat |  | aus dem Briefing |
| `anfahrt-zone-2` | Anfahrt 50 bis 100 km | 60 € |  | Vorschlag |
| `anfahrt-zone-3` | Anfahrt 100 bis 150 km | 120 € |  | Vorschlag |

Anfahrt ab Ottweiler: bis 50 km ab Ottweiler inklusive, 50 bis 100 km plus 60 €, 100 bis 150 km plus 120 €. Umsatzsteuer für die Bruttoanzeige: 19 %.

### 6.2 Leistungen

| Kennung | Kurzname | Seite | Preis ID für „ab“ | Icon |
| --- | --- | --- | --- | --- |
| `pv-thermografie` | PV Thermografie | `/leistungen/pv-thermografie` | `pv-check-privat` | `solar` |
| `dachinspektion` | Dachinspektion | `/leistungen/dachinspektion` | `dach-check` | `roof` |
| `gebaeudethermografie` | Gebäudethermografie | `/leistungen/gebaeudethermografie` | `waerme-check` | `thermal` |
| `drohnenvermessung` | Drohnenvermessung | `/leistungen/drohnenvermessung` | `aufmass-3d` | `ruler` |
| `3d-modell` | 3D Modell | `/leistungen/3d-modell` | `aufmass-3d` | `cube` |
| `baudokumentation` | Baudokumentation | `/leistungen/baudokumentation` | `baustellen-abo-monatlich` | `construction` |
| `3d-visualisierung` | 3D Visualisierung | `/leistungen/3d-visualisierung` | `visualisierung` | `layers` |
| `luftaufnahmen` | Luftaufnahmen | `/leistungen/luftaufnahmen` | `luftaufnahmen-foto` | `camera` |
| `industrieinspektion` | Industrieinspektion | `/leistungen/industrieinspektion` | `industrie-einsatz` | `factory` |
| `wild-und-landwirtschaft` | Wild und Landwirtschaft | `/leistungen/wild-und-landwirtschaft` | `wildschaden-doku` | `leaf` |

### 6.3 Branchen

| Kennung | Kurzname | Seite | Zugeordnete Leistungen (für Querverweise) |
| --- | --- | --- | --- |
| `solar` | Solar und PV | `/branchen/solar` | `pv-thermografie`, `dachinspektion`, `drohnenvermessung`, `luftaufnahmen` |
| `dachdecker` | Dachdecker und Zimmerer | `/branchen/dachdecker` | `dachinspektion`, `drohnenvermessung`, `gebaeudethermografie`, `3d-modell` |
| `bauunternehmen` | Bauunternehmen und Bauträger | `/branchen/bauunternehmen` | `baudokumentation`, `drohnenvermessung`, `3d-modell`, `3d-visualisierung`, `luftaufnahmen` |
| `architekten` | Architekten und Planer | `/branchen/architekten` | `drohnenvermessung`, `3d-modell`, `3d-visualisierung`, `gebaeudethermografie` |
| `hausverwaltung` | Hausverwaltung und Immobilien | `/branchen/hausverwaltung` | `dachinspektion`, `gebaeudethermografie`, `pv-thermografie`, `luftaufnahmen` |
| `industrie` | Industrie und Gewerbe | `/branchen/industrie` | `industrieinspektion`, `pv-thermografie`, `dachinspektion`, `drohnenvermessung` |
| `landwirtschaft-jagd` | Landwirtschaft und Jagd | `/branchen/landwirtschaft-jagd` | `wild-und-landwirtschaft`, `drohnenvermessung`, `luftaufnahmen` |
| `kommunen` | Kommunen | `/branchen/kommunen` | `dachinspektion`, `drohnenvermessung`, `gebaeudethermografie`, `baudokumentation`, `pv-thermografie` |
| `versicherungen` | Versicherungen und Sachverständige | `/branchen/versicherungen` | `dachinspektion`, `industrieinspektion`, `drohnenvermessung`, `wild-und-landwirtschaft` |
| `energieberater` | Energieberater | `/branchen/energieberater` | `gebaeudethermografie`, `pv-thermografie`, `dachinspektion`, `3d-modell` |

### 6.4 Regionen

| Kennung | Kurzname | Seite | Art | Bundesland |
| --- | --- | --- | --- | --- |
| `saarland` | Saarland | `/drohnenservice-saarland` | Bundesland | Saarland |
| `rheinland-pfalz` | Rheinland-Pfalz | `/drohnenservice-rheinland-pfalz` | Bundesland | Rheinland-Pfalz |
| `saarbruecken` | Saarbrücken | `/drohnenservice-saarbruecken` | Stadt | Saarland |
| `neunkirchen` | Neunkirchen | `/drohnenservice-neunkirchen` | Stadt | Saarland |
| `homburg` | Homburg | `/drohnenservice-homburg` | Stadt | Saarland |
| `saarlouis` | Saarlouis | `/drohnenservice-saarlouis` | Stadt | Saarland |
| `st-wendel` | St. Wendel | `/drohnenservice-st-wendel` | Stadt | Saarland |
| `kaiserslautern` | Kaiserslautern | `/drohnenservice-kaiserslautern` | Stadt | Rheinland-Pfalz |
| `trier` | Trier | `/drohnenservice-trier` | Stadt | Rheinland-Pfalz |
| `mainz` | Mainz | `/drohnenservice-mainz` | Stadt | Rheinland-Pfalz |

Der Kurzname dieser Seiten (Brotkrumen, Karten, Menü) kommt aus `site.config.ts`. Das Feld `label` wird dort ignoriert.

<!-- anchor:icons -->
## 7. Icons

Felder vom Typ „Icon Name“ erlauben genau diese Namen:

| Gruppe | Namen |
| --- | --- |
| Wärmebild und Wetter | `thermal`, `thermometer`, `flame`, `snow`, `sun`, `wind`, `rain`, `droplets` |
| Objekte und Branchen | `solar`, `roof`, `building`, `factory`, `warehouse`, `construction`, `helmet`, `landmark`, `leaf`, `tractor`, `wheat`, `trees`, `binoculars`, `mountain` |
| Technik und Verfahren | `drone`, `camera`, `video`, `film`, `image`, `zoom`, `scan`, `eye`, `crosshair`, `satellite`, `ruler`, `compass`, `cube`, `layers`, `gauge`, `zap`, `plug`, `battery`, `wrench` |
| Ergebnis und Unterlagen | `report`, `report-check`, `checklist`, `clipboard`, `download`, `monitor`, `target`, `idea`, `sparkles` |
| Preis und Zeit | `euro`, `price`, `coins`, `receipt`, `tag`, `percent`, `trending-down`, `calculator`, `clock`, `timer`, `hourglass`, `calendar`, `repeat`, `history` |
| Vertrauen und Menschen | `shield`, `lock`, `badge`, `scale`, `briefcase`, `handshake`, `users`, `user` |
| Ort | `map`, `pin`, `route`, `globe` |
| Kontakt | `phone`, `mail`, `message` |
| Oberfläche | `check`, `check-circle`, `alert`, `info`, `help`, `search`, `arrow-right`, `arrow-up-right`, `chevron-down`, `chevron-right`, `external`, `menu`, `close`, `plus`, `minus` |

Ein Icon fehlt? Nicht erfinden. Dem Hauptagenten melden, der Website Architekt oder UI Agent ergänzt es in `site/src/content/icon-map.ts`.

<!-- anchor:bloecke -->
## 8. Blöcke

Jeder Eintrag in `sections` ist ein Block. `type` legt fest, welcher. Es gibt 26 Blöcke.

Gemeinsame Felder fast aller Blöcke: `id` (Anker), `eyebrow` (kleine Zeile über der Überschrift), `tone` (Hintergrund), `title` (H2), `intro`, `cta` und `secondaryCta` (Buttons am Ende des Blocks).

Die Hauptaktion wiederholen (Briefing Abschnitt 10): im ersten Bildschirm (`hero.primaryCta`), nach dem Nutzenblock (`benefits.cta`), nach Ablauf und Preis (`process.cta` oder Pakete mit `cta`), als Abschluss (letzter Block `cta`).

### Übersicht

| Block | Zweck | Empfohlen für Seitentyp |
| --- | --- | --- |
| `trust` | Vertrauensleiste: 2 bis 6 kurze, ehrliche Belege direkt unter dem ersten Bildschirm. | `home`, `service`, `region`, `funnel` |
| `problem` | Ausgangslage des Kunden: 1 bis 6 Probleme, dann die Überleitung zur Lösung. | `service`, `industry`, `partner` |
| `benefits` | Nutzenblock mit Icons. Danach steht die Hauptaktion (etwa 30 % Scrolltiefe). | `home`, `hub`, `service`, `industry`, `about` |
| `deliverables` | Was der Kunde bekommt: Bericht, Daten, Viewer. Ergebnisse statt Bilderflut. | `home`, `service`, `projects` |
| `process` | Ablauf in 2 bis 7 Schritten, jeweils mit Dauer. | `home`, `service`, `industry`, `thanks`, `partner` |
| `pricing` | Pakete mit Preis, Einheit, Leistungen und Hinweis. Preise kommen über priceId aus site.config.ts, der Umschalter netto und brutto wirkt automatisch. | `home`, `service`, `partner` |
| `compare` | Vergleichstabelle, zum Beispiel Drohne gegen Gerüst. Sachlich, mit Annahmen im Hinweis. | `service` |
| `useCases` | Karten mit Link: Anwendungsfälle, Leistungen einer Branche, Einstiege. | `industry`, `region` |
| `tech` | Spezifikationsliste in Gruppen: Wert plus Bedeutung für den Kunden. | `service`, `tech` |
| `faq` | Häufige Fragen. Erzeugt in der Next Hülle strukturierte Daten vom Typ FAQPage. | `home`, `service`, `industry`, `region`, `pricing`, `tech`, `article`, `partner` |
| `cta` | Handlungsaufforderung. Als letzter Block der Seite ist er der Abschlussblock. | `home`, `hub`, `service`, `industry`, `region`, `pricing`, `projects`, `tech`, `article`, `about`, `partner`, `contact` |
| `richText` | Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen. | `region`, `pricing`, `tech`, `about` |
| `links` | Interne Verlinkung. Bei source manual sind items Pflicht. Leistungs, Branchen und Regionsseiten bekommen die Querverweise auch ohne diesen Block. | `hub`, `thanks`, `article`, `notFound` |
| `stats` | Kennzahlen, nur mit Quelle. Für Technikdaten und belegte Fakten, nicht für erfundene Erfolgszahlen. | `tech` |
| `promise` | Serviceversprechen. Nur Zusagen, die Joel bestätigt hat (siehe FAKTEN_OFFEN.md). | `home`, `industry`, `pricing`, `about` |
| `viewer` | Interaktive Demo. Immer als Beispiel gekennzeichnet, solange es keine Kundenprojekte gibt. | `home`, `service`, `projects` |
| `calculator` | Preisrechner. Rechnet mit den Daten aus site.config.ts und führt in die Anfragestrecke. | `service`, `pricing` |
| `funnel` | Anfragestrecke in 4 Schritten. Leichte Fragen zuerst, Kontaktdaten zuletzt. | `funnel` |
| `contact` | Kontakt: Telefon und E-Mail aus site.config.ts, dazu Formular für Nachricht oder Rückruf. | `contact` |
| `team` | Ansprechpartner. Nur echte Personen, keine erfundenen Teamfotos. | `about` |
| `legalText` | Rechtstext für Impressum und Datenschutz: Abschnitte mit H2 und Inhaltsknoten. | `legal` |
| `articleBody` | Ratgeber: Kurzantwort, Abschnitte mit H2 und H3, Absätze, Listen, Tabellen, Infokästen, Quellenliste. | `article` |
| `pageList` | Automatische Liste aller Leistungen, Branchen, Regionen oder Ratgeber. Für Übersichtsseiten. | `home`, `hub` |
| `serviceArea` | Einsatzgebiet: Basis, Kernorte mit Link und Anfahrt. Orte und Preise kommen aus site.config.ts. | `home`, `region` |
| `examples` | Beispielergebnisse, klar als Beispiel gekennzeichnet. Später Referenzen. | `projects` |
| `priceTable` | Vollständige Preistabelle aus site.config.ts. Für /preise. Mit Umschalter netto und brutto. | `pricing` |

### 8.1 trust

Vertrauensleiste: 2 bis 6 kurze, ehrliche Belege direkt unter dem ersten Bildschirm.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `trust` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `layout` | Auswahl: `strip`, `words` | optional |  |  | strip (Standard): eine Zeile mit kurzen Belegen. words: vollflächiger Abschnitt in Signalgelb, je Beleg ein Riesenwort (Feld word), daneben Beleg und Ergänzung. Nur für die Startseite. |
| `items` | Liste | Pflicht | 2 bis 6 Einträge |  | Belege ohne erfundene Zahlen, Siegel oder Bewertungen. |
| `items[].icon` | Icon Name (Abschnitt 7) | optional |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].word` | Text | optional | 1 bis 14 Zeichen | bis 11 Zeichen | Schlagwort für layout words: ein Wort in Kleinbuchstaben mit Punkt, zum Beispiel „fest.“. Schmuck, keine neue Behauptung. |
| `items[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 32 Zeichen | Kurzer Beleg, zum Beispiel „Festpreis vor dem Flug“. |
| `items[].text` | Text | optional | 1 bis 200 Zeichen | bis 80 Zeichen | Ergänzung in einem Halbsatz. |

### 8.2 problem

Ausgangslage des Kunden: 1 bis 6 Probleme, dann die Überleitung zur Lösung.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `problem` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 6 Einträge |  |  |
| `items[].icon` | Icon Name (Abschnitt 7) | optional |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Problem in wenigen Worten. |
| `items[].text` | Text | Pflicht | 1 bis 500 Zeichen | bis 200 Zeichen | Was das Problem kostet oder verhindert. |
| `conclusion` | Text | optional | 1 bis 400 Zeichen | bis 200 Zeichen | Überleitung zur Lösung. |
| `visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild zum Problem. |

### 8.3 benefits

Nutzenblock mit Icons. Danach steht die Hauptaktion (etwa 30 % Scrolltiefe).

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `benefits` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 2 bis 8 Einträge |  |  |
| `items[].icon` | Icon Name (Abschnitt 7) | Pflicht |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Nutzen in wenigen Worten. |
| `items[].text` | Text | Pflicht | 1 bis 500 Zeichen | bis 200 Zeichen | Ein bis zwei Sätze mit konkreter Aussage. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.4 deliverables

Was der Kunde bekommt: Bericht, Daten, Viewer. Ergebnisse statt Bilderflut.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `deliverables` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 8 Einträge |  |  |
| `items[].icon` | Icon Name (Abschnitt 7) | optional |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Was der Kunde bekommt, zum Beispiel „Befundbericht als PDF“. |
| `items[].text` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Inhalt und Nutzen des Ergebnisses. |
| `items[].format` | Text | optional | 1 bis 40 Zeichen | bis 20 Zeichen | Format oder Datei, zum Beispiel „PDF“, „Online Viewer“, „DXF“. |
| `visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild des Ergebnisses, zum Beispiel Berichtsseite. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis, zum Beispiel zur Kennzeichnung als Beispiel. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.5 process

Ablauf in 2 bis 7 Schritten, jeweils mit Dauer.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `process` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `steps` | Liste | Pflicht | 2 bis 7 Einträge |  |  |
| `steps[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 40 Zeichen | Schritt in wenigen Worten. |
| `steps[].text` | Text | Pflicht | 1 bis 500 Zeichen | bis 200 Zeichen | Was passiert und was der Kunde tun muss. |
| `steps[].duration` | Text | optional | 1 bis 40 Zeichen | bis 20 Zeichen | Dauer mit Einheit, zum Beispiel „1 Minute“ oder „3 Werktage“. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis unter dem Ablauf. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.6 pricing

Pakete mit Preis, Einheit, Leistungen und Hinweis. Preise kommen über priceId aus site.config.ts, der Umschalter netto und brutto wirkt automatisch.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `pricing` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `packages` | Liste | Pflicht | 1 bis 6 Einträge |  | Pakete. Je Paket priceId oder priceText (genau eines von beiden). |
| `packages[].name` | Text | Pflicht | 1 bis 80 Zeichen | bis 30 Zeichen | Name des Pakets. |
| `packages[].priceId` | Preis ID (Abschnitt 6.1) | optional |  |  | Preis ID aus der Preisliste in SCHEMA.md. Betrag und Einheit kommen aus site.config.ts. |
| `packages[].priceText` | Text | optional | 1 bis 80 Zeichen | bis 30 Zeichen | Freier Preistext, wenn es keine Preis ID gibt, zum Beispiel „Projektpreis“ oder „kostenlos“. |
| `packages[].description` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Für wen oder wofür das Paket ist. |
| `packages[].features` | Liste | Pflicht | 1 bis 12 Einträge |  | Enthaltene Leistungen. |
| `packages[].features[]` | Text |  | 1 bis 200 Zeichen | bis 70 Zeichen | Enthaltene Leistung. |
| `packages[].note` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Hinweis zum Paket, zum Beispiel Geltungsbereich. |
| `packages[].highlight` | true oder false | optional |  |  | true hebt das Paket hervor. Höchstens eines je Block. |
| `packages[].cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button des Pakets. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis unter den Paketen, zum Beispiel zur Anfahrt. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.7 compare

Vergleichstabelle, zum Beispiel Drohne gegen Gerüst. Sachlich, mit Annahmen im Hinweis.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `compare` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `criterionLabel` | Text | optional | 1 bis 40 Zeichen | bis 20 Zeichen | Kopf der ersten Spalte. |
| `columns` | Liste | Pflicht | 2 bis 4 Einträge |  | Verglichene Lösungen, zum Beispiel Drohne und Gerüst. |
| `columns[]` | Text |  | 1 bis 60 Zeichen | bis 24 Zeichen | Name der verglichenen Lösung. |
| `highlightColumn` | Zahl | optional | 0 bis 3 |  | Nummer der hervorgehobenen Spalte, gezählt ab 0. |
| `rows` | Liste | Pflicht | 1 bis 12 Einträge |  |  |
| `rows[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 30 Zeichen | Kriterium. |
| `rows[].values` | Liste | Pflicht | 2 bis 4 Einträge |  | Ein Wert je Spalte, gleiche Reihenfolge wie columns. |
| `rows[].values[]` | Text |  | 1 bis 200 Zeichen | bis 60 Zeichen | Wert je Lösung. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Annahmen und Quelle des Vergleichs. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.8 useCases

Karten mit Link: Anwendungsfälle, Leistungen einer Branche, Einstiege.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `useCases` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 12 Einträge |  |  |
| `items[].icon` | Icon Name (Abschnitt 7) | optional |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild der Karte. |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 40 Zeichen | Titel der Karte. |
| `items[].text` | Text | Pflicht | 1 bis 500 Zeichen | bis 160 Zeichen | Ein bis zwei Sätze. |
| `items[].href` | Linkziel (Abschnitt 5.3) | optional | 1 bis 300 Zeichen |  | Linkziel. Intern: /slug, /slug#anker, /anfrage?leistung=<Leistung>. Sonst tel:{telefon}, mailto:{email} oder https://... Der Validator prüft, dass interne Ziele existieren. |
| `items[].linkLabel` | Text | optional | 1 bis 60 Zeichen | bis 28 Zeichen | Linktext der Karte. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.9 tech

Spezifikationsliste in Gruppen: Wert plus Bedeutung für den Kunden.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `tech` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `groups` | Liste | Pflicht | 1 bis 8 Einträge |  |  |
| `groups[].title` | Text | optional | 1 bis 80 Zeichen | bis 40 Zeichen | Name der Gruppe, zum Beispiel „Wärmebildkamera“. |
| `groups[].specs` | Liste | Pflicht | 1 bis 16 Einträge |  |  |
| `groups[].specs[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 40 Zeichen | Eigenschaft. |
| `groups[].specs[].value` | Text | Pflicht | 1 bis 200 Zeichen | bis 60 Zeichen | Wert mit Einheit. |
| `groups[].specs[].note` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Was der Wert für den Kunden bedeutet. |
| `visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild zur Technik. Keine Herstellerlogos, kein Nachbau des Produktdesigns. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Quelle der Daten, zum Beispiel „Herstellerangaben“. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.10 faq

Häufige Fragen. Erzeugt in der Next Hülle strukturierte Daten vom Typ FAQPage.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `faq` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 16 Einträge |  |  |
| `items[].question` | Text | Pflicht | 1 bis 200 Zeichen | bis 90 Zeichen | Frage, so wie Kunden sie stellen. |
| `items[].answer` | Text | Pflicht | 1 bis 1600 Zeichen | 200 bis 500 Zeichen | Antwort. Erster Satz beantwortet die Frage direkt. Eine Leerzeile (\n\n) trennt Absätze. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.11 cta

Handlungsaufforderung. Als letzter Block der Seite ist er der Abschlussblock.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `cta` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `text` | Text | optional | 1 bis 500 Zeichen | bis 180 Zeichen | Ein bis zwei Sätze. |
| `bullets` | Liste | optional | 0 bis 3 Einträge |  | Bis zu 3 kurze Belege. |
| `bullets[]` | Text |  | 1 bis 80 Zeichen | bis 40 Zeichen | Kurzer Beleg. |
| `primary` | CTA Objekt (Abschnitt 4) | Pflicht |  |  | Hauptbutton. |
| `secondary` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion. |
| `showPhone` | true oder false | optional |  |  | Telefonnummer als Text und Link zeigen. Standard: true. |

### 8.12 richText

Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `richText` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `content` | Liste | Pflicht | 1 bis 60 Einträge |  | Liste von Inhaltsknoten (p, h3, ul, ol, table, callout, visual). |
| `content[]` | Inhaltsknoten (Abschnitt 9) |  |  |  | Jeder Eintrag ist ein Inhaltsknoten. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.13 links

Interne Verlinkung. Bei source manual sind items Pflicht. Leistungs, Branchen und Regionsseiten bekommen die Querverweise auch ohne diesen Block.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `links` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `source` | Auswahl: `manual`, `related` | optional |  |  | manual = Liste aus items. related = automatische Querverweise Leistung, Branche, Region aus site.config.ts. Standard: manual. |
| `items` | Liste | optional | 0 bis 24 Einträge |  |  |
| `items[].label` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Linktext mit Suchbegriff der Zielseite. |
| `items[].href` | Linkziel (Abschnitt 5.3) | Pflicht | 1 bis 300 Zeichen |  | Linkziel. Intern: /slug, /slug#anker, /anfrage?leistung=<Leistung>. Sonst tel:{telefon}, mailto:{email} oder https://... Der Validator prüft, dass interne Ziele existieren. |
| `items[].text` | Text | optional | 1 bis 240 Zeichen | bis 100 Zeichen | Kurzer Zusatz. |

### 8.14 stats

Kennzahlen, nur mit Quelle. Für Technikdaten und belegte Fakten, nicht für erfundene Erfolgszahlen.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `stats` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 6 Einträge |  |  |
| `items[].value` | Text | Pflicht | 1 bis 40 Zeichen | bis 14 Zeichen | Zahl mit Einheit, zum Beispiel „≤ 50 mK“. |
| `items[].label` | Text | Pflicht | 1 bis 160 Zeichen | bis 60 Zeichen | Was die Zahl beschreibt. |
| `items[].source` | Text | Pflicht | 1 bis 200 Zeichen | bis 80 Zeichen | Quelle der Zahl. Pflicht. Keine eigenen Projektzahlen erfinden. |
| `items[].sourceUrl` | Adresse https | optional | höchstens 400 Zeichen |  | Vollständige https Adresse der Quelle. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis zu den Zahlen. |

### 8.15 promise

Serviceversprechen. Nur Zusagen, die Joel bestätigt hat (siehe FAKTEN_OFFEN.md).

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `promise` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 4 Einträge |  |  |
| `items[].icon` | Icon Name (Abschnitt 7) | optional |  |  | Icon Name aus der Icon Liste in SCHEMA.md. |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Versprechen, zum Beispiel „Festpreis vor dem Flug“. |
| `items[].text` | Text | Pflicht | 1 bis 500 Zeichen | bis 200 Zeichen | Was genau zugesagt wird. |
| `items[].condition` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Bedingung oder Grenze der Zusage. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis zu den Zusagen. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.16 viewer

Interaktive Demo. Immer als Beispiel gekennzeichnet, solange es keine Kundenprojekte gibt.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `viewer` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `mode` | Auswahl: `thermal-slider`, `pointcloud` | Pflicht |  |  | thermal-slider = Schieber zwischen Foto und Wärmebild. pointcloud = drehbare Punktwolke. |
| `badge` | Text | optional | 1 bis 40 Zeichen | bis 20 Zeichen | Kennzeichnung der Demo. Standard: „Beispiel“. |
| `caption` | Text | optional | 1 bis 300 Zeichen | bis 160 Zeichen | Bildunterschrift. Sagt ehrlich, was zu sehen ist. |
| `thermal` | Objekt | optional |  |  | Pflicht bei mode thermal-slider. |
| `thermal.visible` | Bildplatz (Abschnitt 10) | Pflicht | höchstens 60 Zeichen |  | Foto im sichtbaren Licht. |
| `thermal.thermal` | Bildplatz (Abschnitt 10) | Pflicht | höchstens 60 Zeichen |  | Wärmebild, deckungsgleich zum Foto. |
| `thermal.visibleLabel` | Text | optional | 1 bis 30 Zeichen | bis 14 Zeichen | Beschriftung der Fotoseite. |
| `thermal.thermalLabel` | Text | optional | 1 bis 30 Zeichen | bis 14 Zeichen | Beschriftung der Wärmebildseite. |
| `thermal.findings` | Liste | optional | 0 bis 8 Einträge |  | Markierte Befunde im Bild. |
| `thermal.findings[].x` | Zahl | Pflicht | 0 bis 100 |  | Lage von links in Prozent. |
| `thermal.findings[].y` | Zahl | Pflicht | 0 bis 100 |  | Lage von oben in Prozent. |
| `thermal.findings[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 30 Zeichen | Kurzer Befund. |
| `thermal.findings[].text` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Erklärung des Befunds. |
| `thermal.findings[].severity` | Auswahl: `info`, `notice`, `critical` | optional |  |  | Gewicht des Befunds: info, notice oder critical. |
| `pointcloud` | Objekt | optional |  |  | Pflicht bei mode pointcloud. |
| `pointcloud.scene` | Kennung | Pflicht | höchstens 40 Zeichen |  | Name der Demo Szene, zum Beispiel „halle“. Die Szenen legt der Interaktiv Agent fest. |
| `pointcloud.poster` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Standbild, das vor dem Laden gezeigt wird. |
| `pointcloud.facts` | Liste | optional | 0 bis 6 Einträge |  | Eckdaten der Szene, zum Beispiel Punktzahl oder Fläche. |
| `pointcloud.facts[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 40 Zeichen | Bezeichnung. |
| `pointcloud.facts[].value` | Text | Pflicht | 1 bis 200 Zeichen | bis 60 Zeichen | Wert mit Einheit. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.17 calculator

Preisrechner. Rechnet mit den Daten aus site.config.ts und führt in die Anfragestrecke.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `calculator` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `service` | Leistung (Abschnitt 6.2) | optional |  |  | Vorausgewählte Leistung. Ohne Angabe wählt der Besucher selbst. |
| `services` | Liste | optional | 1 bis 10 Einträge |  | Beschränkt die Auswahl auf diese Leistungen. |
| `services[]` | Leistung (Abschnitt 6.2) |  |  |  | Leistung (Kennung aus der Liste der Leistungen in SCHEMA.md). |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis unter dem Ergebnis, zum Beispiel „Richtpreis, Festpreis vor dem Flug“. |
| `start` | Objekt | optional |  |  | Startwerte für ein Rechenbeispiel, zum Beispiel 300 kWp in Trier. Der Rechner zeigt den Preis sofort, Besucher ändern die Werte selbst. Nur zusammen mit service. Unbekannte Werte ignoriert der Rechner. |
| `start.variant` | Text | optional | 1 bis 40 Zeichen |  | id einer Variante aus calc.variants der Leistung, zum Beispiel „14-taegig“. |
| `start.quantity` | Zahl | optional |  |  | Menge in der Einheit der Leistung (kWp, m², Hektar), zum Beispiel 300. |
| `start.options` | Liste | optional | 0 bis 5 Einträge |  | ids aus calc.options, zum Beispiel ["waermebild"]. |
| `start.options[]` | Text |  | 1 bis 40 Zeichen |  |  |
| `start.kind` | Text | optional | 1 bis 40 Zeichen |  | Art des Objekts, wo sie den Preis ändert (Gebäudethermografie: einfamilienhaus, mehrfamilienhaus, gross). |
| `start.place` | Text | optional | 1 bis 60 Zeichen | bis 30 Zeichen | Ort oder Postleitzahl für die Anfahrt, zum Beispiel „Trier“ oder „54290“. |

### 8.18 funnel

Anfragestrecke in 4 Schritten. Leichte Fragen zuerst, Kontaktdaten zuletzt.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `funnel` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `service` | Leistung (Abschnitt 6.2) | optional |  |  | Vorausgewählte Leistung. Der Parameter leistung in der Adresse hat Vorrang. |
| `steps` | Liste | optional | genau 4 Einträge |  | Texte der 4 festen Schritte: Leistung wählen, Objekt beschreiben, Ort und Zeitraum, Richtpreis mit Kontaktdaten. |
| `steps[].title` | Text | Pflicht | 1 bis 80 Zeichen | bis 40 Zeichen | Titel des Schritts. |
| `steps[].text` | Text | optional | 1 bis 300 Zeichen | bis 120 Zeichen | Kurze Hilfe zum Schritt. |
| `assurances` | Liste | optional | 0 bis 4 Einträge |  | Bis zu 4 kurze Zusagen neben dem Formular. |
| `assurances[]` | Text |  | 1 bis 120 Zeichen | bis 60 Zeichen | Kurze Zusage neben dem Formular. |
| `submitLabel` | Text | optional | 1 bis 60 Zeichen | bis 28 Zeichen | Beschriftung des Absenden Buttons. |
| `privacyNote` | Text | optional | 1 bis 400 Zeichen | bis 200 Zeichen | Hinweis zum Datenschutz mit Link auf /datenschutz. |

### 8.19 contact

Kontakt: Telefon und E-Mail aus site.config.ts, dazu Formular für Nachricht oder Rückruf.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `contact` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `form` | Auswahl: `message`, `callback`, `none` | optional |  |  | message = Nachricht. callback = Rückruf mit Wunschzeit. none = nur Kontaktdaten. Standard: message. |
| `formTitle` | Text | optional | 1 bis 100 Zeichen | bis 40 Zeichen | Überschrift über dem Formular. |
| `submitLabel` | Text | optional | 1 bis 60 Zeichen | bis 28 Zeichen | Beschriftung des Absenden Buttons. |
| `availability` | Text | optional | 1 bis 240 Zeichen | bis 100 Zeichen | Erreichbarkeit, zum Beispiel Zeiten. |
| `privacyNote` | Text | optional | 1 bis 400 Zeichen | bis 200 Zeichen | Hinweis zum Datenschutz mit Link auf /datenschutz. |
| `showAddress` | true oder false | optional |  |  | Ort und Anschrift aus site.config.ts zeigen. Standard: true. |

### 8.20 team

Ansprechpartner. Nur echte Personen, keine erfundenen Teamfotos.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `team` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `members` | Liste | Pflicht | 1 bis 6 Einträge |  |  |
| `members[].name` | Text | Pflicht | 1 bis 80 Zeichen | bis 40 Zeichen | Vor und Nachname. Nur echte Personen. |
| `members[].role` | Text | Pflicht | 1 bis 120 Zeichen | bis 60 Zeichen | Aufgabe. |
| `members[].text` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Zwei bis drei Sätze zur Person. |
| `members[].visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Echtes Foto der Person. Kein KI Bild. |

### 8.21 legalText

Rechtstext für Impressum und Datenschutz: Abschnitte mit H2 und Inhaltsknoten.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `legalText` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `updatedAt` | Datum | optional |  | JJJJ-MM-TT | Stand des Textes. |
| `sections` | Liste | Pflicht | 1 bis 40 Einträge |  |  |
| `sections[].title` | Text | Pflicht | 1 bis 140 Zeichen | bis 70 Zeichen | Überschrift H2 des Abschnitts. |
| `sections[].content` | Liste | Pflicht | 1 bis 60 Einträge |  | Liste von Inhaltsknoten (p, h3, ul, ol, table, callout, visual). |
| `sections[].content[]` | Inhaltsknoten (Abschnitt 9) |  |  |  | Jeder Eintrag ist ein Inhaltsknoten. |

### 8.22 articleBody

Ratgeber: Kurzantwort, Abschnitte mit H2 und H3, Absätze, Listen, Tabellen, Infokästen, Quellenliste.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `articleBody` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `summary` | Objekt | Pflicht |  |  | Kurzantwort am Anfang. |
| `summary.title` | Text | optional | 1 bis 60 Zeichen | bis 30 Zeichen | Überschrift der Kurzantwort. Standard: „Kurz gesagt“. |
| `summary.text` | Text | Pflicht | 1 bis 800 Zeichen | 200 bis 400 Zeichen | Kurzantwort auf die Frage des Artikels. Steht ganz am Anfang. |
| `toc` | true oder false | optional |  |  | Inhaltsverzeichnis aus den H2 zeigen. Standard: true. |
| `sections` | Liste | Pflicht | 1 bis 20 Einträge |  |  |
| `sections[].id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `sections[].title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Abschnitts, gern als Frage. |
| `sections[].content` | Liste | Pflicht | 1 bis 60 Einträge |  | Liste von Inhaltsknoten (p, h3, ul, ol, table, callout, visual). |
| `sections[].content[]` | Inhaltsknoten (Abschnitt 9) |  |  |  | Jeder Eintrag ist ein Inhaltsknoten. |
| `sources` | Liste | optional | 0 bis 24 Einträge |  | Quellenliste. Jede Behauptung aus dem Netz braucht eine Quelle. |
| `sources[].label` | Text | Pflicht | 1 bis 200 Zeichen | bis 100 Zeichen | Titel der Quelle. |
| `sources[].url` | Adresse https | Pflicht | höchstens 400 Zeichen |  | Vollständige https Adresse der Quelle. |
| `sources[].publisher` | Text | optional | 1 bis 100 Zeichen | bis 50 Zeichen | Herausgeber. |
| `sources[].accessed` | Datum | optional |  | JJJJ-MM-TT | Abrufdatum. |

### 8.23 pageList

Automatische Liste aller Leistungen, Branchen, Regionen oder Ratgeber. Für Übersichtsseiten.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `pageList` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | optional | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `source` | Auswahl: `services`, `industries`, `regions`, `articles` | Pflicht |  |  | Welche Seiten gelistet werden. Titel und Kurztext kommen aus label und teaser der Zielseiten. |
| `layout` | Auswahl: `cards`, `list`, `carousel` | optional |  |  | cards (Fotoraster), list oder carousel (waagerechtes Karussell mit großen Fotokarten, Pfeilen und Zähler). Standard: cards. |
| `showPrice` | true oder false | optional |  |  | „ab“ Preis der Leistung zeigen (nur bei source services). Standard: true. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.24 serviceArea

Einsatzgebiet: Basis, Kernorte mit Link und Anfahrt. Orte und Preise kommen aus site.config.ts.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `serviceArea` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `hints` | Liste | optional | 0 bis 6 Einträge |  | Bis zu 6 eigene Hinweise zum Ort, als Liste unter der Einleitung. |
| `hints[]` | Text |  | 1 bis 300 Zeichen | bis 120 Zeichen | Kurzer Hinweis mit echtem Ortsbezug. |
| `showTravelCosts` | true oder false | optional |  |  | Tabelle der Anfahrt aus site.config.ts zeigen. Standard: true. |
| `visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Karte oder Bild des Einsatzgebiets. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis zum Einsatzgebiet. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.25 examples

Beispielergebnisse, klar als Beispiel gekennzeichnet. Später Referenzen.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `examples` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `items` | Liste | Pflicht | 1 bis 12 Einträge |  |  |
| `items[].title` | Text | Pflicht | 1 bis 100 Zeichen | bis 50 Zeichen | Titel des Beispiels. |
| `items[].text` | Text | Pflicht | 1 bis 600 Zeichen | bis 240 Zeichen | Was das Beispiel zeigt. |
| `items[].visual` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen |  | Bild des Beispiels. |
| `items[].badge` | Text | optional | 1 bis 40 Zeichen | bis 20 Zeichen | Kennzeichnung. Standard: „Beispiel“. |
| `items[].service` | Leistung (Abschnitt 6.2) | optional |  |  | Leistung, zu der das Beispiel gehört. |
| `items[].facts` | Liste | optional | 0 bis 5 Einträge |  | Eckdaten des Beispiels. |
| `items[].facts[].label` | Text | Pflicht | 1 bis 80 Zeichen | bis 40 Zeichen | Bezeichnung. |
| `items[].facts[].value` | Text | Pflicht | 1 bis 200 Zeichen | bis 60 Zeichen | Wert mit Einheit. |
| `items[].href` | Linkziel (Abschnitt 5.3) | optional | 1 bis 300 Zeichen |  | Linkziel. Intern: /slug, /slug#anker, /anfrage?leistung=<Leistung>. Sonst tel:{telefon}, mailto:{email} oder https://... Der Validator prüft, dass interne Ziele existieren. |
| `items[].linkLabel` | Text | optional | 1 bis 60 Zeichen | bis 28 Zeichen | Linktext. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis, dass es Beispiele und keine Kundenprojekte sind. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

### 8.26 priceTable

Vollständige Preistabelle aus site.config.ts. Für /preise. Mit Umschalter netto und brutto.

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `priceTable` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `id` | Anker | optional | höchstens 40 Zeichen | kurz, zum Beispiel rechner, faq, ablauf | Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig. |
| `eyebrow` | Text | optional | 1 bis 60 Zeichen | bis 32 Zeichen | Kleine Zeile über der Überschrift. |
| `tone` | Auswahl: `default`, `muted`, `contrast` | optional |  |  | Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted. |
| `band` | Bildplatz (Abschnitt 10) | optional | höchstens 60 Zeichen | höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild | Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual. |
| `title` | Text | Pflicht | 1 bis 140 Zeichen | 30 bis 70 Zeichen | Überschrift H2 des Blocks. |
| `intro` | Text | optional | 1 bis 600 Zeichen | bis 240 Zeichen | Einleitung unter der Überschrift. |
| `services` | Liste | optional | 1 bis 10 Einträge |  | Beschränkt die Tabelle auf diese Leistungen. Ohne Angabe: alle. |
| `services[]` | Leistung (Abschnitt 6.2) |  |  |  | Leistung (Kennung aus der Liste der Leistungen in SCHEMA.md). |
| `showTravel` | true oder false | optional |  |  | Anfahrt zeigen. Standard: true. |
| `showPartner` | true oder false | optional |  |  | Partner Abos zeigen. Standard: false. |
| `note` | Text | optional | 1 bis 500 Zeichen | bis 200 Zeichen | Hinweis unter der Tabelle. |
| `cta` | CTA Objekt (Abschnitt 4) | optional |  |  | Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis. |
| `secondaryCta` | CTA Objekt (Abschnitt 4) | optional |  |  | Zweite, leichtere Aktion neben dem Button. |

<!-- anchor:inhaltsknoten -->
## 9. Inhaltsknoten

Die Blöcke `richText`, `legalText` und `articleBody` enthalten Listen von Inhaltsknoten. Jeder Knoten hat ein Feld `type`.

**p**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `p` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `text` | Text | Pflicht | 1 bis 1600 Zeichen | bis 500 Zeichen, 2 bis 4 Sätze | Absatz. |

**h3**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `h3` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `text` | Text | Pflicht | 1 bis 140 Zeichen | bis 70 Zeichen | Zwischenüberschrift H3. |

**ul**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `ul` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `items` | Liste | Pflicht | 1 bis 24 Einträge |  | Aufzählung. |
| `items[]` | Text |  | 1 bis 500 Zeichen | bis 160 Zeichen | Listenpunkt. |

**ol**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `ol` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `items` | Liste | Pflicht | 1 bis 24 Einträge |  | Nummerierte Liste. |
| `items[]` | Text |  | 1 bis 500 Zeichen | bis 160 Zeichen | Listenpunkt. |

**table**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `table` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `caption` | Text | optional | 1 bis 200 Zeichen | bis 100 Zeichen | Tabellenunterschrift. |
| `head` | Liste | Pflicht | 2 bis 6 Einträge |  | Kopfzeile, 2 bis 6 Spalten. |
| `head[]` | Text |  | 1 bis 80 Zeichen | bis 30 Zeichen | Spaltenkopf. |
| `rows` | Liste | Pflicht | 1 bis 40 Einträge |  | Zeilen. Jede Zeile hat so viele Zellen wie die Kopfzeile. |
| `rows[]` | Liste |  | 2 bis 6 Einträge |  | Eine Zeile. |
| `rows[][]` | Text |  | 1 bis 300 Zeichen | bis 80 Zeichen | Zelle. |

**callout**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `callout` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `variant` | Auswahl: `info`, `tip`, `warning`, `example` | Pflicht |  |  | Art des Infokastens: info, tip, warning oder example. |
| `title` | Text | optional | 1 bis 100 Zeichen | bis 50 Zeichen | Titel des Infokastens. |
| `text` | Text | Pflicht | 1 bis 900 Zeichen | bis 400 Zeichen | Text des Infokastens. |

**visual**

| Feld | Typ | Pflicht | Grenze | Empfehlung | Bedeutung |
| --- | --- | --- | --- | --- | --- |
| `type` | fest `visual` | Pflicht |  |  | Typ. Immer genau dieser Wert. |
| `visual` | Bildplatz (Abschnitt 10) | Pflicht | höchstens 60 Zeichen |  | Bild im Textfluss. |
| `caption` | Text | optional | 1 bis 240 Zeichen | bis 120 Zeichen | Bildunterschrift. |

Überschriften: H1 steht nur in `hero.h1`. H2 sind die Titel der Blöcke und der Abschnitte in `articleBody` und `legalText`. H3 gibt es als Knoten `h3` und als Titel von Karten.

<!-- anchor:bildplaetze -->
## 10. Bildplätze

Felder vom Typ „Bildplatz“ nennen nur einen Namen, zum Beispiel `"visual": "hero-pv-thermografie"`. Die Seite sucht `site/public/images/<name>.webp`. Fehlt die Datei, erscheint ein Marken Visual. Es gibt also nie ein kaputtes Bild.

- Alle vorgesehenen Namen stehen in `/home/claude/company/04_images/SLOTS.md` (Quelle: `site/content/visuals.json`).
- Je Leistung, Branche, Region und Ratgeber gibt es einen Hero: `hero-<leistung>`, `hero-branche-<branche>`, `hero-region-<region>`, `hero-ratgeber-<artikel>`.
- Der Alternativtext gehört zum Bild und steht in `visuals.json`, nicht in der Seite.
- Eine Kennzeichnung wie „Symbolbild“ oder „Symbolbild, mit KI erzeugt“ gehört ebenfalls zum Bild: Feld `label` am Bildplatz in `visuals.json`. Sie steht dann auf dem Bild, überall wo es gezeigt wird, auch im ersten Bildschirm.
- Unbekannte Namen meldet der Validator als Warnung. Neue Bildplätze nicht erfinden, sondern dem Hauptagenten melden.

<!-- anchor:validator -->
## 11. Validator

`cd /home/claude/company/site && npm run validate`

Ausgabe: eine Zeile je Befund, Spalten mit Tabulator getrennt: Stufe, Datei, Feld, Problem. Am Ende eine Zeile SUMMARY.

```text
ERROR	content/pages/preise.json	seo.title	Title hat 64 Zeichen, erlaubt sind höchstens 60 („...“)
WARN	content/pages/technik.json	sections[0].items[0].sourceUrl	Quelle ohne Link. Bitte Adresse ergänzen oder als ungeprüft kennzeichnen
SUMMARY	pages=52	expected=52	errors=1	warnings=1	placeholders=50
```

| Schalter | Wirkung |
| --- | --- |
| `npm run validate -- --json` | Ausgabe als JSON |
| `npm run validate -- --no-warn` | nur Fehler zeigen |
| `npm run validate -- --placeholders` | Platzhalter Seiten einzeln auflisten |
| `npm run validate -- --strict` | Warnungen zählen als Fehler |

**Fehler (ERROR), die Seite ist nicht fertig:**

- Datei passt nicht zum Schema: Pflichtfeld fehlt, unbekanntes Feld, Text zu lang, falscher Wert
- `type` passt nicht zum Slug, oder eine Datei aus der Seitenstruktur fehlt
- Title über 60 Zeichen, Description nicht zwischen 120 und 155 Zeichen (nach Ersetzen der Platzhalter)
- nicht genau eine H1 (`hero.h1`)
- Gedankenstrich oder Bindestrich mit Leerzeichen davor und danach im Text
- HTML, Markdown Überschrift, unbekannter Platzhalter, fehlerhafter Link, nicht geschlossenes `**`
- leeres Feld
- internes Linkziel oder Anker existiert nicht, unbekannter Parameter, unbekannte Leistung
- CTA: intent calculator mit anderem label als „Preis berechnen“, intent phone ohne `tel:`
- Pflichtblock des Seitentyps fehlt (Abschnitt 2), Ratgeber ohne `meta.publishedAt`
- Block Regeln: `compare` mit falscher Zahl von Werten je Zeile, Tabelle mit falscher Zellenzahl, `pricing` Paket ohne oder mit beiden Preisfeldern, `links` ohne Einträge, `viewer` ohne Daten zum Modus, doppelte `id`

**Warnungen (WARN), bitte prüfen:**

- Länge deutlich über der Empfehlung (mehr als 25 %)
- Hauptkeyword steht nicht vollständig in der H1, Title sehr kurz, doppelte Titles, Descriptions, H1 oder Hauptkeywords
- gerade Anführungszeichen, Ergänzungsstrich („Dach- und“), doppelte Leerzeichen
- heikle Wörter ohne Verneinung im selben Satz: zertifiziert, Gutachten, geprüft nach, amtlich, Garantie, Superlative, Projektzahlen, „Saarpfalz“
- Verkaufsseite ohne Hauptbutton oder ohne Block `cta` am Ende, Leistungsseite ohne Preis, Preisblock oder `faq`
- Kennzahl ohne Link zur Quelle, Ratgeber ohne Quellenliste (nicht bei Platzhaltern)
- Bildplatz steht nicht in `visuals.json`, Kurzname fehlt bei langer H1

## 12. Vollständige Beispiele je Seitentyp

Jedes Beispiel ist eine gültige, vollständige Seite. Die Texte sind Platzhalter mit Sinn: Aufbau und Tonfall stimmen, Inhalt und Suchbegriffe schreibt der Copy Agent neu.

<!-- anchor:ex-home -->
### 12.1 Beispiel home (Startseite)

Vorlage: `site/content/examples/home.json`. Slug der Seite: `/`. Verwendete Blöcke: `trust`, `benefits`, `pageList`, `viewer`, `deliverables`, `process`, `pricing`, `promise`, `serviceArea`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp home. Der Copy Agent ersetzt den Text. Serviceversprechen, Versicherung und Fernpilotenzeugnis sind noch nicht bestätigt (site/FAKTEN_OFFEN.md).",
  "type": "home",
  "label": "Startseite",
  "seo": {
    "title": "Wärmebild, Zoom, 3D Vermessung | {marke}",
    "description": "Drohnenservice mit Wärmebild, Zoom und 3D Vermessung in {gebiet}. Festpreise ab {preis:luftaufnahmen-foto}, Befundbericht mit Prioritäten.",
    "primaryKeyword": "drohnenservice",
    "secondaryKeywords": ["drohnen dienstleistungen", "drohnen dienstleister", "drohnenpilot"]
  },
  "hero": {
    "eyebrow": "Saarland und Rheinland-Pfalz",
    "h1": "Drohnenservice mit Wärmebild, Zoom und 3D Vermessung",
    "sub": "Aus einem Flug wird eine Entscheidung. Sie bekommen einen klaren Befund mit Prioritäten und keine Bilderflut.",
    "bullets": ["Festpreise, die auf der Website stehen", "Befundbericht mit Prioritätenliste", "Basis Ottweiler, Einsatz in zwei Bundesländern"],
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "secondaryCta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" },
    "visual": "hero-startseite",
    "note": "Richtpreis in einer Minute. Den Festpreis nennen wir vor dem Flug."
  },
  "sections": [
    {
      "type": "trust",
      "items": [
        { "icon": "price", "label": "Festpreis vor dem Flug", "text": "Sie kennen die Kosten, bevor wir starten." },
        { "icon": "report", "label": "Bericht statt Bilderflut", "text": "Befunde mit Bild, Lage und Priorität." },
        { "icon": "shield", "label": "Versichert geflogen", "text": "Mit EU Fernpilotenzeugnis und Haftpflicht." },
        { "icon": "pin", "label": "Regional", "text": "Basis Ottweiler im Landkreis Neunkirchen." }
      ]
    },
    {
      "type": "benefits",
      "id": "nutzen",
      "eyebrow": "Warum {marke}",
      "title": "Was Sie von einem Flug haben",
      "intro": "Viele Anbieter liefern Fotos und Videos. Wir liefern eine Grundlage für Ihre nächste Entscheidung.",
      "items": [
        {
          "icon": "thermal",
          "title": "Ein Flug, drei Sichten",
          "text": "Wärmebild, Zoom und 3D Vermessung entstehen in einem Einsatz. Sie zahlen eine Anfahrt und bekommen drei Blickwinkel."
        },
        {
          "icon": "report",
          "title": "Bericht statt Bilderflut",
          "text": "Sie erhalten einen verständlichen Befundbericht mit Prioritätenliste, als PDF und im Online Viewer."
        },
        {
          "icon": "price",
          "title": "Festpreise auf der Website",
          "text": "Alle Pakete stehen mit Preis auf der Seite. Der Rechner nennt in einer Minute einen Richtpreis."
        },
        { "icon": "layers", "title": "Daten, die weiterarbeiten", "text": "Aus dem Flug entstehen 3D Modell, Visualisierung und Material für Vertrieb und Marketing." },
        { "icon": "route", "title": "Regional und schnell", "text": "Wir starten in Ottweiler und fliegen im ganzen Saarland und in Rheinland-Pfalz." }
      ],
      "cta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" }
    },
    {
      "type": "pageList",
      "id": "leistungen",
      "eyebrow": "Leistungen",
      "title": "Zehn Leistungen, ein Ansprechpartner",
      "intro": "Vom Wärmebild der PV Anlage bis zum 3D Modell der Baustelle. Jede Leistung hat einen festen Preis oder einen klaren Richtwert.",
      "source": "services"
    },
    {
      "type": "viewer",
      "id": "beispiel",
      "tone": "muted",
      "eyebrow": "Beispiel",
      "title": "So sieht ein Befund im Wärmebild aus",
      "intro": "Schieben Sie den Regler und vergleichen Sie Foto und Wärmebild derselben Fläche.",
      "mode": "thermal-slider",
      "badge": "Beispiel",
      "caption": "Beispiel zur Veranschaulichung. Kein Kundenprojekt.",
      "thermal": {
        "visible": "demo-pv-foto",
        "thermal": "demo-pv-waermebild",
        "visibleLabel": "Foto",
        "thermalLabel": "Wärmebild",
        "findings": [
          { "x": 32, "y": 41, "label": "Überhitzte Zelle", "text": "Einzelne Zelle deutlich wärmer als die Nachbarn.", "severity": "critical" },
          { "x": 68, "y": 63, "label": "Auffälliger Strang", "text": "Mehrere Module einer Reihe gleichmäßig wärmer.", "severity": "notice" }
        ]
      }
    },
    {
      "type": "deliverables",
      "id": "ergebnis",
      "title": "Das bekommen Sie nach dem Flug",
      "intro": "Jeder Einsatz endet mit Unterlagen, die Sie direkt weitergeben können.",
      "items": [
        { "icon": "report", "title": "Befundbericht als PDF", "text": "Jeder Befund mit Bild, Lage und Einschätzung. Vorn steht die Prioritätenliste.", "format": "PDF" },
        {
          "icon": "monitor",
          "title": "Online Viewer",
          "text": "Sie sehen Wärmebild Karte, Orthofoto und 3D Modell im Browser und teilen den Link mit Ihrem Handwerker.",
          "format": "Link"
        },
        {
          "icon": "download",
          "title": "Originaldaten",
          "text": "Fotos, Wärmebilder und Messdaten gehören Ihnen und liegen zum Herunterladen bereit.",
          "format": "Bilddateien"
        }
      ],
      "visual": "bericht-beispiel",
      "note": "Abbildung zeigt einen Beispielbericht.",
      "cta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" }
    },
    {
      "type": "process",
      "id": "ablauf",
      "tone": "muted",
      "title": "In vier Schritten zum Befund",
      "steps": [
        { "title": "Preis berechnen", "text": "Sie wählen die Leistung und beschreiben das Objekt. Der Rechner nennt sofort einen Richtpreis.", "duration": "1 Minute" },
        { "title": "Festpreis und Termin", "text": "Wir prüfen Standort und Luftraum und melden uns mit Festpreis und Terminvorschlag.", "duration": "am selben Werktag" },
        { "title": "Flug vor Ort", "text": "Wir fliegen das Objekt ab. Sie müssen in der Regel nicht dabei sein.", "duration": "1 bis 3 Stunden" },
        { "title": "Bericht", "text": "Sie erhalten den Befundbericht als PDF und den Zugang zum Online Viewer.", "duration": "3 Werktage" }
      ],
      "cta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" }
    },
    {
      "type": "pricing",
      "id": "preise",
      "eyebrow": "Preise",
      "title": "Drei Pakete für den Einstieg",
      "intro": "Alle Preise sind Festpreise für den genannten Umfang. Die vollständige Liste steht auf der Seite [Preise](/preise).",
      "packages": [
        {
          "name": "PV Check Gewerbe",
          "priceId": "pv-check-gewerbe",
          "description": "Für PV Anlagen bis 100 kWp.",
          "features": ["Befliegung mit Wärmebild und Foto", "Befundbericht mit Prioritätenliste", "Zugang zum Online Viewer"],
          "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
        },
        {
          "name": "Dach und Fassaden Check",
          "priceId": "dach-check",
          "description": "Für Gebäude bis 500 m² Dachfläche.",
          "features": ["Zoomaufnahmen von Dach und Fassade", "Befundbericht mit Prioritätenliste", "Wärmebild für {preis:dach-waermebild} dazu"],
          "highlight": true,
          "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=dachinspektion", "intent": "calculator" }
        },
        {
          "name": "Aufmaß und 3D Modell",
          "priceId": "aufmass-3d",
          "description": "Für ein Gebäude oder bis 1 Hektar Fläche.",
          "features": ["Maßhaltiges 3D Modell", "Orthofoto und Punktwolke", "Online Viewer inklusive"],
          "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=drohnenvermessung", "intent": "calculator" }
        }
      ],
      "note": "Anfahrt bis 50 km ab Ottweiler inklusive."
    },
    {
      "type": "promise",
      "tone": "muted",
      "title": "Darauf können Sie sich verlassen",
      "items": [
        {
          "icon": "clock",
          "title": "Rückmeldung am selben Werktag",
          "text": "Auf jede Anfrage antworten wir noch am selben Werktag mit Festpreis oder einer Rückfrage.",
          "condition": "Gilt für Anfragen bis 15 Uhr."
        },
        { "icon": "calendar", "title": "Bericht in 3 Werktagen", "text": "Der Befundbericht liegt innerhalb von 3 Werktagen nach dem Flug bei Ihnen." },
        { "icon": "price", "title": "Festpreis vor dem Flug", "text": "Der Preis steht fest, bevor wir starten. Nachträgliche Aufschläge gibt es nicht." }
      ]
    },
    {
      "type": "serviceArea",
      "id": "einsatzgebiet",
      "title": "Einsatzgebiet: Saarland und Rheinland-Pfalz",
      "intro": "Wir starten in {ort}. Bis 50 km ist die Anfahrt im Preis enthalten.",
      "visual": "einsatzgebiet-karte"
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zum Drohnenservice",
      "items": [
        {
          "question": "Was kostet ein Drohneneinsatz?",
          "answer": "Das hängt von der Leistung ab. Ein Fotopaket beginnt bei {preis:luftaufnahmen-foto}, der PV Check Gewerbe kostet {preis:pv-check-gewerbe}. Alle Preise stehen auf der Seite [Preise](/preise). Der Rechner nennt Ihnen in einer Minute einen Richtpreis."
        },
        {
          "question": "Was bekomme ich nach dem Flug?",
          "answer": "Sie bekommen einen Befundbericht als PDF mit Prioritätenliste, den Zugang zum Online Viewer und die Originaldaten."
        },
        {
          "question": "Ersetzt der Bericht ein Gutachten?",
          "answer": "Nein. Der Bericht liefert Befunde und Hinweise mit Bild und Lage. Er ist kein Sachverständigengutachten. Sachverständige können die Daten aber als Grundlage nutzen."
        },
        {
          "question": "Was passiert bei schlechtem Wetter?",
          "answer": "Bei Regen, starkem Wind oder Nebel fliegen wir nicht. Wir stimmen dann einen neuen Termin mit Ihnen ab."
        },
        {
          "question": "Dürfen Sie überall fliegen?",
          "answer": "Nein. Vor jedem Einsatz prüfen wir, ob und unter welchen Auflagen am Standort geflogen werden darf. Mehr dazu steht im Ratgeber [Regeln für Drohnenflüge](/ratgeber/drohnenflug-regeln-saarland-rheinland-pfalz)."
        }
      ]
    },
    {
      "type": "cta",
      "title": "In einer Minute zum Richtpreis",
      "text": "Wählen Sie die Leistung, beschreiben Sie das Objekt und sehen Sie sofort, womit Sie rechnen können.",
      "bullets": ["Unverbindlich", "Festpreis vor dem Flug", "Antwort am selben Werktag"],
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-hub -->
### 12.2 Beispiel hub (Übersichtsseite)

Vorlage: `site/content/examples/hub.json`. Slug der Seite: `/leistungen`. Verwendete Blöcke: `pageList`, `benefits`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp hub (Übersichtsseite). Die Liste der Leistungen kommt automatisch aus den Leistungsseiten (label aus site.config.ts, teaser aus der jeweiligen Datei).",
  "type": "hub",
  "label": "Leistungen",
  "teaser": "Zehn Leistungen mit Drohne, vom Wärmebild bis zum 3D Modell. Alle mit Festpreis oder klarem Richtwert.",
  "seo": {
    "title": "Drohnen Dienstleistungen | {marke}",
    "description": "Drohnen Dienstleistungen in {gebiet}: Thermografie, Inspektion, Vermessung, 3D Modell und Luftaufnahmen. Mit Festpreis und Bericht.",
    "primaryKeyword": "drohnen dienstleistungen",
    "secondaryKeywords": ["drohnen dienstleister", "drohnenservice", "drohneninspektion"]
  },
  "hero": {
    "eyebrow": "Leistungen",
    "h1": "Drohnen Dienstleistungen mit Festpreis und Befundbericht",
    "sub": "Zehn Leistungen aus einer Hand. Sie wählen, was Sie wissen wollen. Wir fliegen, werten aus und liefern den Befund.",
    "bullets": ["Wärmebild, Zoom und 3D Vermessung", "Preise stehen auf jeder Seite", "Saarland und Rheinland-Pfalz"],
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "secondaryCta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" },
    "visual": "hero-leistungen"
  },
  "sections": [
    {
      "type": "pageList",
      "id": "alle-leistungen",
      "title": "Alle Leistungen im Überblick",
      "intro": "Jede Leistung hat eine eigene Seite mit Ablauf, Ergebnis und Preis.",
      "source": "services",
      "showPrice": true
    },
    {
      "type": "benefits",
      "tone": "muted",
      "title": "Was alle Leistungen gemeinsam haben",
      "items": [
        { "icon": "price", "title": "Festpreis vor dem Flug", "text": "Sie kennen den Preis, bevor wir starten." },
        { "icon": "report", "title": "Befund statt Bilderflut", "text": "Jeder Einsatz endet mit einem Bericht, der sagt, was zuerst zu tun ist." },
        { "icon": "monitor", "title": "Online Viewer", "text": "Sie sehen die Ergebnisse im Browser und teilen sie mit einem Link." }
      ],
      "cta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" }
    },
    {
      "type": "pageList",
      "title": "Leistungen nach Branche",
      "intro": "Sie suchen den Einstieg über Ihre Branche? Hier steht, welche Leistungen zu Ihrem Betrieb passen.",
      "source": "industries",
      "layout": "list"
    },
    {
      "type": "cta",
      "title": "Nicht sicher, welche Leistung passt?",
      "text": "Beschreiben Sie kurz Ihr Objekt. Wir sagen Ihnen, was sinnvoll ist und was es kostet.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-service -->
### 12.3 Beispiel service (Leistungsseite)

Vorlage: `site/content/examples/service.json`. Slug der Seite: `/leistungen/pv-thermografie`. Verwendete Blöcke: `trust`, `problem`, `benefits`, `deliverables`, `viewer`, `process`, `pricing`, `calculator`, `compare`, `tech`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp service. Zeigt alle Blöcke, die auf einer Leistungsseite vorgesehen sind. Leistungsumfang der Pakete, Dauer vor Ort und Serviceversprechen sind Vorschläge (site/FAKTEN_OFFEN.md).",
  "type": "service",
  "teaser": "Wärmebild Befliegung Ihrer PV Anlage. Der Befundbericht zeigt auffällige Module mit Lage und Priorität.",
  "seo": {
    "title": "PV Thermografie mit Drohne | {marke}",
    "description": "PV Thermografie mit Drohne in {gebiet}: PV Check Gewerbe für {preis:pv-check-gewerbe} bis 100 kWp. Befundbericht mit Prioritäten.",
    "primaryKeyword": "pv thermografie",
    "secondaryKeywords": ["photovoltaik thermografie", "thermografie drohne", "pv anlage prüfen", "pv inspektion", "pv anlage mit drohne prüfen", "pv thermografie kosten"]
  },
  "hero": {
    "eyebrow": "PV Thermografie mit Drohne",
    "h1": "PV Thermografie: defekte Module finden, bevor Ertrag verloren geht",
    "sub": "Wir befliegen Ihre PV Anlage mit der Wärmebildkamera. Der Befundbericht zeigt, welche Module auffällig sind und was zuerst zu tun ist.",
    "bullets": ["Festpreis bis 100 kWp", "Befundbericht mit Prioritätenliste", "Die Anlage läuft während des Flugs weiter"],
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
    "secondaryCta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" },
    "visual": "hero-pv-thermografie",
    "priceFrom": "pv-check-gewerbe"
  },
  "sections": [
    {
      "type": "trust",
      "items": [
        { "icon": "price", "label": "Festpreis vor dem Flug" },
        { "icon": "thermal", "label": "Wärmebild mit 1280 × 1024 Pixeln" },
        { "icon": "report", "label": "Bericht als PDF und im Online Viewer" },
        { "icon": "pin", "label": "Saarland und Rheinland-Pfalz" }
      ]
    },
    {
      "type": "problem",
      "title": "Defekte Module fallen im Alltag nicht auf",
      "intro": "Eine PV Anlage kann jahrelang weniger liefern als geplant, ohne dass jemand die Ursache sieht.",
      "items": [
        {
          "icon": "trending-down",
          "title": "Der Ertrag sinkt schleichend",
          "text": "Ein defektes Modul kann den Ertrag eines ganzen Strangs mindern. Im Monitoring ist die Ursache oft nicht zu erkennen."
        },
        {
          "icon": "eye",
          "title": "Die Sichtprüfung zeigt wenig",
          "text": "Vom Dach aus sieht man Glasbruch und Schmutz. Überhitzte Zellen und defekte Bypassdioden sieht man nicht."
        },
        { "icon": "clock", "title": "Die Begehung kostet Zeit", "text": "Große Dächer und Freiflächen lassen sich zu Fuß nur in vielen Stunden prüfen." }
      ],
      "conclusion": "Das Wärmebild aus der Luft macht auffällige Stellen in einem Flug sichtbar."
    },
    {
      "type": "benefits",
      "id": "nutzen",
      "title": "Was Ihnen die PV Thermografie bringt",
      "items": [
        {
          "icon": "thermal",
          "title": "Jedes Modul im Blick",
          "text": "Die Drohne nimmt die ganze Anlage senkrecht von oben auf. Auch hintere Reihen sind vollständig sichtbar."
        },
        {
          "icon": "target",
          "title": "Befund mit Lage und Priorität",
          "text": "Jede auffällige Stelle steht mit Bild, Position im Modulfeld und Einschätzung im Bericht."
        },
        { "icon": "zap", "title": "Kein Stillstand, kein Gerüst", "text": "Die Anlage bleibt in Betrieb. Niemand muss aufs Dach." },
        {
          "icon": "report-check",
          "title": "Unterlage für Ihre Gespräche",
          "text": "Der Bericht dokumentiert den Zustand mit Datum und Bild. Das hilft im Gespräch mit Errichter, Hersteller oder Versicherung."
        }
      ],
      "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
    },
    {
      "type": "deliverables",
      "id": "ergebnis",
      "tone": "muted",
      "title": "Das bekommen Sie nach dem Flug",
      "items": [
        { "icon": "report", "title": "Befundbericht", "text": "Alle Befunde mit Wärmebild, Foto und Lage. Vorn steht, was zuerst zu tun ist.", "format": "PDF" },
        {
          "icon": "map",
          "title": "Wärmebild Karte der Anlage",
          "text": "Die ganze Anlage als eine Karte. Sie zoomen im Browser bis zum einzelnen Modul.",
          "format": "Online Viewer"
        },
        {
          "icon": "checklist",
          "title": "Liste der auffälligen Module",
          "text": "Eine Tabelle für Ihren Solarteur mit Position und Art der Auffälligkeit.",
          "format": "Tabelle"
        }
      ],
      "visual": "bericht-beispiel",
      "note": "Abbildung zeigt einen Beispielbericht.",
      "cta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" }
    },
    {
      "type": "viewer",
      "id": "beispiel",
      "title": "Foto und Wärmebild im Vergleich",
      "intro": "Im Foto sieht das Modulfeld unauffällig aus. Das Wärmebild zeigt, wo Zellen heißer sind als ihre Nachbarn.",
      "mode": "thermal-slider",
      "caption": "Beispiel zur Veranschaulichung. Kein Kundenprojekt.",
      "thermal": {
        "visible": "demo-pv-foto",
        "thermal": "demo-pv-waermebild",
        "visibleLabel": "Foto",
        "thermalLabel": "Wärmebild",
        "findings": [
          { "x": 32, "y": 41, "label": "Überhitzte Zelle", "text": "Einzelne Zelle deutlich wärmer als die Nachbarn.", "severity": "critical" },
          { "x": 68, "y": 63, "label": "Auffälliger Strang", "text": "Mehrere Module einer Reihe gleichmäßig wärmer.", "severity": "notice" }
        ]
      }
    },
    {
      "type": "process",
      "id": "ablauf",
      "title": "So läuft die PV Thermografie ab",
      "steps": [
        { "title": "Preis berechnen", "text": "Sie nennen Größe und Standort der Anlage. Der Rechner zeigt sofort den Richtpreis.", "duration": "1 Minute" },
        { "title": "Festpreis und Termin", "text": "Wir prüfen Standort und Luftraum und melden uns mit Festpreis und Terminvorschlag.", "duration": "am selben Werktag" },
        {
          "title": "Flug bei Sonne",
          "text": "Die Anlage läuft normal weiter. Für ein aussagekräftiges Wärmebild braucht es einen trockenen, sonnigen Tag.",
          "duration": "1 bis 3 Stunden"
        },
        { "title": "Befundbericht", "text": "Sie erhalten Bericht, Wärmebild Karte und Modulliste.", "duration": "3 Werktage" }
      ]
    },
    {
      "type": "pricing",
      "id": "preise",
      "tone": "muted",
      "title": "Was kostet die PV Thermografie?",
      "intro": "Der Preis richtet sich nach der Größe der Anlage. Bis 100 kWp gilt ein Festpreis.",
      "packages": [
        {
          "name": "PV Check Gewerbe",
          "priceId": "pv-check-gewerbe",
          "description": "Für Dachanlagen bis 100 kWp.",
          "features": ["Befliegung mit Wärmebild und Foto", "Befundbericht mit Prioritätenliste", "Wärmebild Karte im Online Viewer", "Anfahrt bis 50 km ab Ottweiler"],
          "note": "Über 100 kWp kommen {preis:pv-kwp-zuschlag} je weiterem kWp dazu.",
          "highlight": true,
          "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
        },
        {
          "name": "PV Check Groß",
          "priceId": "pv-check-gross",
          "description": "Für Solarparks ab 1 MWp.",
          "features": ["Befliegung in Abschnitten", "Befundbericht je Abschnitt", "Wärmebild Karte der ganzen Fläche", "Abstimmung mit Ihrem Betriebsführer"],
          "note": "Die Zahl der Einsatztage nennen wir vor dem Flug.",
          "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
        }
      ],
      "note": "Alle Preise für Unternehmen netto. Privatkunden sehen über den Umschalter die Preise mit Umsatzsteuer."
    },
    {
      "type": "calculator",
      "id": "rechner",
      "title": "Richtpreis für Ihre Anlage",
      "intro": "Geben Sie die Leistung Ihrer Anlage ein.",
      "service": "pv-thermografie",
      "note": "Richtpreis. Den Festpreis nennen wir nach kurzer Prüfung von Standort und Luftraum."
    },
    {
      "type": "compare",
      "title": "Drohne, Handkamera oder Hubsteiger",
      "intro": "Drei Wege, eine PV Anlage mit Wärmebild zu prüfen.",
      "criterionLabel": "Kriterium",
      "columns": ["Drohne", "Handkamera", "Hubsteiger"],
      "highlightColumn": 0,
      "rows": [
        {
          "label": "Blickwinkel",
          "values": ["Senkrecht von oben", "Schräg vom Boden oder Dachrand", "Von oben, abschnittsweise"]
        },
        {
          "label": "Hintere Modulreihen",
          "values": ["Vollständig sichtbar", "Oft verdeckt", "Sichtbar nach Umsetzen"]
        },
        {
          "label": "Zugang zum Dach",
          "values": ["Nicht nötig", "Häufig nötig", "Stellfläche nötig"]
        },
        {
          "label": "Ergebnis",
          "values": ["Wärmebild Karte mit Lage je Befund", "Einzelbilder", "Einzelbilder"]
        }
      ],
      "note": "Eigene Einschätzung für typische Dachanlagen. Die Bedingungen vor Ort können abweichen."
    },
    {
      "type": "tech",
      "tone": "muted",
      "title": "Technik für die PV Thermografie",
      "intro": "Geplant ist der Einsatz der DJI Matrice 5T.",
      "groups": [
        {
          "title": "Wärmebildkamera",
          "specs": [
            { "label": "Auflösung", "value": "1280 × 1024 Pixel", "note": "Einzelne Zellen bleiben auch aus größerer Höhe erkennbar." },
            { "label": "Thermische Empfindlichkeit", "value": "≤ 50 mK", "note": "Kleine Temperaturunterschiede werden sichtbar." },
            { "label": "Messgenauigkeit", "value": "±2 °C" }
          ]
        },
        {
          "title": "Position und Zoom",
          "specs": [
            { "label": "RTK Positionierung", "value": "1 cm + 1 ppm", "note": "Befunde lassen sich dem richtigen Modul zuordnen." },
            { "label": "Zoom", "value": "bis 176 fach", "note": "Details wie Glasbruch oder Verschmutzung im Foto." }
          ]
        }
      ],
      "note": "Herstellerangaben."
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zur PV Thermografie",
      "items": [
        {
          "question": "Was kostet eine PV Thermografie mit Drohne?",
          "answer": "Der PV Check Gewerbe kostet {preis:pv-check-gewerbe} für Anlagen bis 100 kWp. Darüber kommen {preis:pv-kwp-zuschlag} je weiterem kWp dazu. Solarparks ab 1 MWp rechnen wir mit {preis:pv-check-gross} je Einsatztag ab."
        },
        {
          "question": "Muss die Anlage für die Messung abgeschaltet werden?",
          "answer": "Nein. Die Anlage muss in Betrieb sein, denn nur unter Last erwärmen sich defekte Stellen stärker als ihre Umgebung."
        },
        {
          "question": "Wann ist der richtige Zeitpunkt?",
          "answer": "Ein trockener, sonniger Tag mit klarem Himmel, an dem die Anlage unter Last läuft. Wir stimmen den Termin kurzfristig nach Wetterlage ab."
        },
        {
          "question": "Ersetzt der Bericht ein Gutachten?",
          "answer": "Nein. Der Bericht liefert Befunde und Hinweise mit Bild und Lage. Er ist kein Sachverständigengutachten. Ihr Solarteur oder ein Sachverständiger kann die Daten als Grundlage nutzen."
        },
        {
          "question": "Was passiert nach dem Befund?",
          "answer": "Sie geben den Bericht an Ihren Solarteur weiter. Mit der Modulliste findet er die betroffenen Module ohne eigene Suche."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Was kostet der Check Ihrer Anlage?",
      "text": "Nennen Sie uns Größe und Standort. Sie sehen sofort den Richtpreis und bekommen den Festpreis vor dem Flug.",
      "bullets": ["Unverbindlich", "Festpreis bis 100 kWp", "Bericht in 3 Werktagen"],
      "primary": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-industry -->
### 12.4 Beispiel industry (Branchenseite)

Vorlage: `site/content/examples/industry.json`. Slug der Seite: `/branchen/solar`. Verwendete Blöcke: `problem`, `useCases`, `benefits`, `process`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp industry. Die Querverweise zu Leistungen und Regionen erscheinen automatisch vor dem Abschlussblock (Zuordnung in site.config.ts).",
  "type": "industry",
  "teaser": "Für Betreiber von PV Anlagen und Solarteure: Thermografie, Dachaufmaß und Dokumentation aus einem Flug.",
  "seo": {
    "title": "Drohne für Solarteure | {marke}",
    "description": "Drohne für Solarteure und Betreiber von PV Anlagen in {gebiet}: Thermografie ab {preis:pv-check-gewerbe}, Dachaufmaß und Dokumentation.",
    "primaryKeyword": "pv anlage prüfen",
    "secondaryKeywords": ["pv anlage wartung", "photovoltaik wartung", "pv inspektion", "dachaufmaß"]
  },
  "hero": {
    "eyebrow": "Branche Solar und PV",
    "h1": "PV Anlage prüfen und planen mit der Drohne",
    "sub": "Für Betreiber und Solarteure: Wir finden auffällige Module im Wärmebild und liefern das Dachaufmaß für die nächste Anlage.",
    "bullets": ["PV Check Gewerbe mit Festpreis", "Dachaufmaß ohne Begehung", "Bericht für Ihre Kunden"],
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
    "secondaryCta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" },
    "visual": "hero-branche-solar"
  },
  "sections": [
    {
      "type": "problem",
      "title": "Was Betreiber und Solarteure Zeit kostet",
      "items": [
        {
          "icon": "trending-down",
          "title": "Minderertrag ohne klare Ursache",
          "text": "Das Monitoring zeigt, dass etwas nicht stimmt. Wo das Problem liegt, zeigt es nicht."
        },
        { "icon": "ruler", "title": "Aufmaß auf dem Dach", "text": "Für jedes Angebot muss jemand aufs Dach. Das kostet Zeit und braucht Sicherung." },
        { "icon": "clipboard", "title": "Abnahme ohne Nachweis", "text": "Nach der Montage fehlt oft ein Bild, das den Zustand der Anlage am Tag der Übergabe zeigt." }
      ],
      "conclusion": "Ein Flug liefert Wärmebild, Maße und Dokumentation."
    },
    {
      "type": "useCases",
      "id": "leistungen",
      "title": "Drei Einsätze, die sich für Solarbetriebe lohnen",
      "items": [
        {
          "icon": "thermal",
          "title": "Thermografie im Bestand",
          "text": "Auffällige Module finden, bevor der Kunde reklamiert.",
          "href": "/leistungen/pv-thermografie",
          "linkLabel": "Zur PV Thermografie"
        },
        {
          "icon": "ruler",
          "title": "Dachaufmaß für die Planung",
          "text": "Maßhaltiges 3D Modell des Dachs als Grundlage für Belegung und Angebot.",
          "href": "/leistungen/drohnenvermessung",
          "linkLabel": "Zur Drohnenvermessung"
        },
        {
          "icon": "camera",
          "title": "Dokumentation der Abnahme",
          "text": "Luftbilder und Wärmebild am Tag der Übergabe als Nachweis für beide Seiten.",
          "href": "/leistungen/luftaufnahmen",
          "linkLabel": "Zu den Luftaufnahmen"
        }
      ]
    },
    {
      "type": "benefits",
      "tone": "muted",
      "title": "Was Sie davon haben",
      "items": [
        { "icon": "clock", "title": "Weniger Zeit auf dem Dach", "text": "Aufmaß und Prüfung entstehen aus der Luft. Ihre Monteure bleiben bei der Montage." },
        { "icon": "report", "title": "Bericht für Ihre Kunden", "text": "Sie geben den Befundbericht weiter und zeigen, was zu tun ist." },
        { "icon": "handshake", "title": "Fester Partner", "text": "Für regelmäßige Einsätze gibt es das [Partnerprogramm](/partner) mit festem Monatspreis." }
      ],
      "cta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
    },
    {
      "type": "process",
      "title": "So arbeiten wir mit Solarbetrieben",
      "steps": [
        { "title": "Anfrage", "text": "Sie nennen Standort und Größe der Anlage.", "duration": "1 Minute" },
        { "title": "Festpreis", "text": "Wir melden uns mit Festpreis und Terminvorschlag.", "duration": "am selben Werktag" },
        { "title": "Flug", "text": "Wir fliegen, ohne dass jemand von Ihnen vor Ort sein muss.", "duration": "1 bis 3 Stunden" },
        { "title": "Bericht", "text": "Sie erhalten Bericht und Daten für Ihren Kunden.", "duration": "3 Werktage" }
      ]
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen aus der Solarbranche",
      "items": [
        {
          "question": "Können Sie den Bericht mit unserem Logo liefern?",
          "answer": "Ja, im Partnerprogramm liefern wir Berichte in neutraler Form, die Sie an Ihre Kunden weitergeben können."
        },
        {
          "question": "Reicht das Dachaufmaß für die Modulplanung?",
          "answer": "Das 3D Modell liefert Flächen, Neigungen und Abstände zu Dachaufbauten. Es ist keine amtliche Vermessung, für die Planung der Belegung aber gut geeignet."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Wie viele Anlagen betreuen Sie?",
      "text": "Nennen Sie uns die erste Anlage. Den Festpreis bekommen Sie am selben Werktag.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-region -->
### 12.5 Beispiel region (Regionsseite)

Vorlage: `site/content/examples/region.json`. Slug der Seite: `/drohnenservice-saarbruecken`. Verwendete Blöcke: `trust`, `useCases`, `richText`, `serviceArea`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp region. Regionale Aussagen nur schreiben, wenn sie stimmen. Keine erfundenen Projekte vor Ort.",
  "type": "region",
  "teaser": "Wärmebild, Inspektion und Vermessung in Saarbrücken und Umgebung. Anfahrt ab Ottweiler ohne Aufpreis.",
  "seo": {
    "title": "Drohnenservice Saarbrücken | {marke}",
    "description": "Drohnenservice in Saarbrücken: PV Thermografie, Dachinspektion und Vermessung mit Festpreis. Anfahrt ab {ort} inklusive, Bericht mit Prioritäten.",
    "primaryKeyword": "drohnenservice saarbrücken",
    "secondaryKeywords": ["dachinspektion saarbrücken", "pv thermografie saarbrücken", "drohnenvermessung saarbrücken", "luftaufnahmen saarbrücken"]
  },
  "hero": {
    "eyebrow": "Einsatzgebiet Saarbrücken",
    "h1": "Drohnenservice in Saarbrücken",
    "sub": "Wärmebild, Inspektion und Vermessung für Unternehmen und Hausbesitzer in Saarbrücken. Wir starten in {ort}.",
    "bullets": ["Anfahrt im Preis enthalten", "Festpreis vor dem Flug", "Befundbericht in 3 Werktagen"],
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "secondaryCta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" },
    "visual": "hero-region-saarbruecken"
  },
  "sections": [
    {
      "type": "trust",
      "items": [
        { "icon": "pin", "label": "Basis in Ottweiler" },
        { "icon": "price", "label": "Festpreis vor dem Flug" },
        { "icon": "report", "label": "Bericht statt Bilderflut" }
      ]
    },
    {
      "type": "useCases",
      "id": "leistungen",
      "title": "Häufig gefragt in Saarbrücken",
      "items": [
        {
          "icon": "solar",
          "title": "PV Thermografie",
          "text": "Wärmebild Check für Dachanlagen auf Hallen und Gewerbebauten.",
          "href": "/leistungen/pv-thermografie",
          "linkLabel": "Zur PV Thermografie"
        },
        {
          "icon": "roof",
          "title": "Dachinspektion",
          "text": "Zustand von Dach und Fassade ohne Gerüst, mit Zoomaufnahmen.",
          "href": "/leistungen/dachinspektion",
          "linkLabel": "Zur Dachinspektion"
        },
        {
          "icon": "ruler",
          "title": "Vermessung und Aufmaß",
          "text": "3D Modell von Gebäude oder Grundstück als Grundlage für Planung und Angebot.",
          "href": "/leistungen/drohnenvermessung",
          "linkLabel": "Zur Drohnenvermessung"
        }
      ]
    },
    {
      "type": "richText",
      "tone": "muted",
      "title": "Fliegen in der Stadt: Das klären wir vorab",
      "content": [
        {
          "type": "p",
          "text": "In Städten gelten für Drohnenflüge besondere Regeln. Vor jedem Einsatz prüfen wir, welche Auflagen am Standort gelten und ob eine Genehmigung nötig ist."
        },
        {
          "type": "ul",
          "items": ["Lage des Objekts und Abstand zu Verkehrswegen", "Luftraum und Nähe zu Flugplätzen", "Zustimmung der Eigentümer und Nachbarn, wo sie nötig ist"]
        },
        {
          "type": "p",
          "text": "Mehr dazu steht im Ratgeber [Regeln für Drohnenflüge im Saarland und in Rheinland-Pfalz](/ratgeber/drohnenflug-regeln-saarland-rheinland-pfalz)."
        }
      ]
    },
    {
      "type": "serviceArea",
      "title": "Von Ottweiler nach Saarbrücken",
      "intro": "Saarbrücken liegt in unserem Kerngebiet. Die Anfahrt ist im Preis enthalten.",
      "showTravelCosts": true
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen aus Saarbrücken",
      "items": [
        { "question": "Kostet die Anfahrt nach Saarbrücken extra?", "answer": "Nein. Bis 50 km ab {ort} ist die Anfahrt im Preis enthalten." },
        {
          "question": "Wie schnell bekomme ich einen Termin?",
          "answer": "Auf Ihre Anfrage antworten wir am selben Werktag mit Festpreis und Terminvorschlag. Der Flug selbst hängt vom Wetter ab."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Drohneneinsatz in Saarbrücken anfragen",
      "text": "Beschreiben Sie Ihr Objekt. Sie sehen sofort den Richtpreis.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-pricing -->
### 12.6 Beispiel pricing (Preisseite)

Vorlage: `site/content/examples/pricing.json`. Slug der Seite: `/preise`. Verwendete Blöcke: `calculator`, `priceTable`, `richText`, `promise`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp pricing. Preistabelle und Rechner lesen ihre Zahlen aus site.config.ts. Preise mit Stern im Briefing sind Vorschläge (site/FAKTEN_OFFEN.md).",
  "type": "pricing",
  "label": "Preise",
  "teaser": "Alle Pakete mit Festpreis, der Rechner für den Richtpreis und die Kosten der Anfahrt.",
  "seo": {
    "title": "Preise und Kostenrechner | {marke}",
    "description": "Was kostet ein Drohneneinsatz? Alle Festpreise auf einen Blick: Thermografie ab {preis:waerme-check}, Vermessung ab {preis:aufmass-3d}. Mit Rechner.",
    "primaryKeyword": "drohnenservice preise",
    "secondaryKeywords": ["drohnenaufnahmen kosten", "pv thermografie kosten", "dachinspektion drohne kosten", "drohnenvermessung kosten", "thermografie kosten"]
  },
  "hero": {
    "eyebrow": "Preise",
    "h1": "Drohnenservice Preise: Festpreise für jede Leistung",
    "sub": "Hier steht, was ein Einsatz kostet. Der Rechner nennt in einer Minute den Richtpreis für Ihr Objekt.",
    "bullets": ["Festpreis vor dem Flug", "Anfahrt bis 50 km inklusive", "Unternehmen netto, Privatkunden brutto"],
    "primaryCta": { "label": "Preis berechnen", "href": "/preise#rechner", "intent": "calculator" },
    "secondaryCta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
  },
  "sections": [
    {
      "type": "calculator",
      "id": "rechner",
      "tone": "muted",
      "title": "Richtpreis berechnen",
      "intro": "Wählen Sie die Leistung und geben Sie die Größe an.",
      "note": "Richtpreis. Den Festpreis nennen wir nach kurzer Prüfung von Standort und Luftraum."
    },
    {
      "type": "priceTable",
      "id": "preisliste",
      "title": "Alle Preise im Überblick",
      "intro": "Preise für Unternehmen netto. Über den Umschalter sehen Privatkunden die Preise mit 19 % Umsatzsteuer.",
      "showTravel": true,
      "showPartner": true,
      "note": "Kitzrettung ist ein Ehrenamt und nur nach Verfügbarkeit möglich."
    },
    {
      "type": "richText",
      "id": "inklusive",
      "tone": "muted",
      "title": "Das ist in jedem Festpreis enthalten",
      "content": [
        {
          "type": "ul",
          "items": [
            "Prüfung von Standort und Luftraum vor dem Flug",
            "Flug mit Wärmebild, Zoom oder Vermessung je nach Paket",
            "Auswertung und Befundbericht als PDF",
            "Zugang zum Online Viewer",
            "Anfahrt bis 50 km ab {ort}"
          ]
        },
        {
          "type": "callout",
          "variant": "info",
          "title": "Wann kommt etwas dazu?",
          "text": "Wenn das Objekt größer ist als im Paket genannt, wenn die Anfahrt über 50 km liegt oder wenn Sie Zusatzleistungen wie ein Wärmebild zur Dachinspektion wünschen. Jeder Aufpreis steht vor dem Flug im Festpreis."
        }
      ]
    },
    {
      "type": "promise",
      "title": "Unser Preisversprechen",
      "items": [
        { "icon": "price", "title": "Festpreis vor dem Flug", "text": "Sie bekommen den Preis schriftlich, bevor wir starten." },
        { "icon": "calculator", "title": "Richtpreis ohne Kontaktdaten", "text": "Der Rechner zeigt den Richtpreis, ohne dass Sie Ihre Daten angeben müssen." }
      ]
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zu den Preisen",
      "items": [
        {
          "question": "Sind die Preise netto oder brutto?",
          "answer": "Die Preise für Unternehmen sind Nettopreise zuzüglich Umsatzsteuer. Privatkunden schalten oben auf brutto um und sehen den Preis inklusive 19 % Umsatzsteuer."
        },
        {
          "question": "Was kostet die Anfahrt?",
          "answer": "Bis 50 km ab {ort} ist die Anfahrt enthalten. Von 50 bis 100 km kommen {preis:anfahrt-zone-2} dazu, von 100 bis 150 km {preis:anfahrt-zone-3}."
        },
        {
          "question": "Was ist der Unterschied zwischen Richtpreis und Festpreis?",
          "answer": "Der Richtpreis kommt aus dem Rechner und beruht auf Ihren Angaben. Den Festpreis nennen wir, nachdem wir Standort und Luftraum geprüft haben. Er gilt dann verbindlich."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Ihr Objekt, Ihr Preis",
      "text": "Vier kurze Schritte, dann sehen Sie den Richtpreis und können den Festpreis anfordern.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-funnel -->
### 12.7 Beispiel funnel (Anfragestrecke)

Vorlage: `site/content/examples/funnel.json`. Slug der Seite: `/anfrage`. Verwendete Blöcke: `funnel`, `trust`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp funnel. Die Anfragestrecke selbst baut der Interaktiv Agent (src/features/funnel). Hier stehen nur die Texte.",
  "type": "funnel",
  "label": "Anfrage",
  "seo": {
    "title": "Preis berechnen und anfragen | {marke}",
    "description": "In vier Schritten zum Richtpreis für den Drohneneinsatz in {gebiet}. Leistung wählen, Objekt beschreiben, Festpreis am selben Werktag.",
    "primaryKeyword": "drohneneinsatz anfragen",
    "secondaryKeywords": ["drohnenservice anfrage", "drohnenservice kosten"]
  },
  "hero": { "h1": "Preis berechnen und Drohneneinsatz anfragen", "sub": "Vier kurze Schritte. Ihre Kontaktdaten brauchen wir erst ganz am Ende." },
  "sections": [
    {
      "type": "funnel",
      "id": "strecke",
      "steps": [
        { "title": "Leistung wählen", "text": "Was sollen wir für Sie prüfen, messen oder aufnehmen?" },
        { "title": "Objekt beschreiben", "text": "Größe und Art des Objekts. Eine Schätzung reicht." },
        { "title": "Ort und Zeitraum", "text": "Wo steht das Objekt und bis wann brauchen Sie das Ergebnis?" },
        { "title": "Richtpreis und Kontakt", "text": "Sie sehen den Richtpreis. Mit Ihren Kontaktdaten fordern Sie den Festpreis an." }
      ],
      "assurances": ["Unverbindlich und kostenlos", "Festpreis vor dem Flug", "Antwort am selben Werktag"],
      "submitLabel": "Festpreis anfordern",
      "privacyNote": "Wir nutzen Ihre Angaben nur, um Ihre Anfrage zu beantworten. Mehr dazu in der [Datenschutzerklärung](/datenschutz)."
    },
    {
      "type": "trust",
      "items": [
        { "icon": "lock", "label": "Kein Konto nötig" },
        { "icon": "phone", "label": "Lieber telefonieren? {telefon}" }
      ]
    }
  ]
}
```

<!-- anchor:ex-thanks -->
### 12.8 Beispiel thanks (Danke Seite)

Vorlage: `site/content/examples/thanks.json`. Slug der Seite: `/anfrage/danke`. Verwendete Blöcke: `process`, `links`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp thanks. Immer noindex. In der Vorschau zeigt die Seite zusätzlich den Hinweis, dass nichts versendet wird.",
  "type": "thanks",
  "label": "Danke",
  "seo": {
    "title": "Danke für Ihre Anfrage | {marke}",
    "description": "Ihre Anfrage ist bei uns angekommen. Wir prüfen Standort und Luftraum und melden uns am selben Werktag mit Festpreis und Terminvorschlag.",
    "primaryKeyword": "anfrage gesendet",
    "secondaryKeywords": []
  },
  "hero": {
    "h1": "Danke, Ihre Anfrage ist angekommen",
    "sub": "Wir melden uns am selben Werktag mit Festpreis und Terminvorschlag.",
    "secondaryCta": { "label": "Zur Startseite", "href": "/", "intent": "link" }
  },
  "sections": [
    {
      "type": "process",
      "title": "So geht es weiter",
      "steps": [
        { "title": "Wir prüfen Ihre Angaben", "text": "Standort, Luftraum und Umfang des Einsatzes.", "duration": "heute" },
        { "title": "Sie erhalten den Festpreis", "text": "Per E-Mail, mit Terminvorschlag.", "duration": "am selben Werktag" },
        { "title": "Sie entscheiden", "text": "Erst mit Ihrer Zusage wird der Auftrag verbindlich." }
      ]
    },
    {
      "type": "links",
      "title": "In der Zwischenzeit",
      "items": [
        { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "text": "So sieht ein Befundbericht aus." },
        { "label": "Technik und Verfahren", "href": "/technik", "text": "Womit wir fliegen und messen." },
        { "label": "Ratgeber", "href": "/ratgeber", "text": "Antworten auf häufige Fragen." }
      ]
    }
  ]
}
```

<!-- anchor:ex-projects -->
### 12.9 Beispiel projects (Projekte)

Vorlage: `site/content/examples/projects.json`. Slug der Seite: `/projekte`. Verwendete Blöcke: `deliverables`, `examples`, `viewer`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp projects. Solange es keine Kundenprojekte gibt, zeigt die Seite nur Beispielergebnisse, jedes klar als Beispiel gekennzeichnet. Keine erfundenen Referenzen.",
  "type": "projects",
  "label": "Projekte",
  "teaser": "Beispielergebnisse aus Wärmebild, Inspektion und Vermessung. So sehen Bericht und Online Viewer aus.",
  "seo": {
    "title": "Beispiele: Bericht, Wärmebild, 3D | {marke}",
    "description": "So sehen die Ergebnisse aus: Beispielbericht, Wärmebild Karte und 3D Modell zum Ansehen. Alle Abbildungen sind als Beispiel gekennzeichnet.",
    "primaryKeyword": "drohnenservice beispiele",
    "secondaryKeywords": ["thermografie bericht beispiel", "3d modell gebäude", "punktwolke"]
  },
  "hero": {
    "eyebrow": "Projekte",
    "h1": "Drohnenservice Beispiele: So sehen die Ergebnisse aus",
    "sub": "Wir sind neu am Start. Statt erfundener Referenzen zeigen wir Ihnen ehrlich, was Sie nach einem Flug in der Hand halten.",
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "visual": "hero-projekte"
  },
  "sections": [
    {
      "type": "deliverables",
      "id": "beispielbericht",
      "title": "Der Beispielbericht",
      "intro": "So ist jeder Befundbericht aufgebaut.",
      "items": [
        { "icon": "checklist", "title": "Prioritätenliste auf Seite 1", "text": "Was sofort zu tun ist, was beobachtet werden sollte und was in Ordnung ist." },
        { "icon": "image", "title": "Jeder Befund mit Bild und Lage", "text": "Wärmebild, Foto und Position im Plan stehen nebeneinander." },
        { "icon": "info", "title": "Verständliche Einschätzung", "text": "Kurze Erklärung in klarer Sprache, ohne Fachbegriffe, die niemand kennt." }
      ],
      "visual": "bericht-beispiel",
      "note": "Abbildung zeigt einen Beispielbericht. Kein Kundenprojekt."
    },
    {
      "type": "examples",
      "id": "beispiele",
      "tone": "muted",
      "title": "Beispielergebnisse nach Leistung",
      "items": [
        {
          "title": "PV Anlage auf einem Hallendach",
          "text": "Wärmebild Karte einer Dachanlage mit markierten Auffälligkeiten und Modulliste.",
          "visual": "beispiel-pv-befund",
          "service": "pv-thermografie",
          "facts": [
            { "label": "Ergebnis", "value": "Bericht, Wärmebild Karte, Modulliste" }
          ],
          "href": "/leistungen/pv-thermografie",
          "linkLabel": "Zur PV Thermografie"
        },
        {
          "title": "Steildach eines Wohnhauses",
          "text": "Zoomaufnahmen von First, Kamin und Anschlüssen mit Einschätzung je Befund.",
          "visual": "beispiel-dach-befund",
          "service": "dachinspektion",
          "facts": [
            { "label": "Ergebnis", "value": "Bericht mit Prioritätenliste" }
          ],
          "href": "/leistungen/dachinspektion",
          "linkLabel": "Zur Dachinspektion"
        },
        {
          "title": "Aufmaß eines Grundstücks",
          "text": "Orthofoto und 3D Modell mit Maßen als Grundlage für die Planung.",
          "visual": "beispiel-aufmass",
          "service": "drohnenvermessung",
          "facts": [
            { "label": "Ergebnis", "value": "Orthofoto, Punktwolke, 3D Modell" }
          ],
          "href": "/leistungen/drohnenvermessung",
          "linkLabel": "Zur Drohnenvermessung"
        }
      ],
      "note": "Alle Abbildungen sind Beispiele zur Veranschaulichung. Echte Projekte zeigen wir hier, sobald Kunden zugestimmt haben."
    },
    {
      "type": "viewer",
      "id": "punktwolke",
      "title": "3D Modell zum Drehen",
      "intro": "So sieht eine Punktwolke im Online Viewer aus. Ziehen Sie mit Maus oder Finger.",
      "mode": "pointcloud",
      "caption": "Beispielszene zur Veranschaulichung. Kein Kundenprojekt.",
      "pointcloud": {
        "scene": "halle",
        "poster": "demo-punktwolke-halle",
        "facts": [
          { "label": "Darstellung", "value": "Punktwolke" },
          { "label": "Export", "value": "Punktwolke, Orthofoto, Mesh" }
        ]
      }
    },
    {
      "type": "cta",
      "title": "Ihr Objekt als nächstes Projekt",
      "text": "Berechnen Sie den Richtpreis. Den Festpreis bekommen Sie vor dem Flug.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-tech -->
### 12.10 Beispiel tech (Technik)

Vorlage: `site/content/examples/tech.json`. Slug der Seite: `/technik`. Verwendete Blöcke: `stats`, `tech`, `richText`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp tech. Technische Daten stammen aus dem Briefing Abschnitt 3 (Herstellerangaben). Die Drohne wird geleast und ist noch nicht im Haus, deshalb „geplant“.",
  "type": "tech",
  "label": "Technik",
  "teaser": "Womit wir fliegen und messen: Wärmebild, drei Kameras, RTK Positionierung und die Auswertung danach.",
  "seo": {
    "title": "Technik: Wärmebild und RTK | {marke}",
    "description": "Womit wir fliegen: Wärmebild mit 1280 × 1024 Pixeln, drei 50 Megapixel Kameras, RTK Positionierung. So entstehen Befundbericht und 3D Modell.",
    "primaryKeyword": "thermografie drohne",
    "secondaryKeywords": ["wärmebild drohne", "photogrammetrie drohne", "rtk drohne"]
  },
  "hero": {
    "eyebrow": "Technik",
    "h1": "Thermografie Drohne mit Zoom und RTK: unsere Technik",
    "sub": "Gute Befunde brauchen gute Daten. Hier steht, womit wir fliegen, wie wir auswerten und was die Zahlen für Sie bedeuten.",
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "visual": "hero-technik"
  },
  "sections": [
    {
      "type": "stats",
      "title": "Die wichtigsten Werte",
      "items": [
        { "value": "1280 × 1024", "label": "Pixel Auflösung der Wärmebildkamera", "source": "Herstellerangabe DJI Matrice 5T" },
        { "value": "≤ 50 mK", "label": "Thermische Empfindlichkeit", "source": "Herstellerangabe DJI Matrice 5T" },
        { "value": "1 cm + 1 ppm", "label": "RTK Positionierung", "source": "Herstellerangabe DJI Matrice 5T" },
        { "value": "59 Minuten", "label": "Flugzeit, maximal", "source": "Herstellerangabe DJI Matrice 5T" }
      ],
      "note": "Herstellerangaben. Werte im Einsatz hängen von Wetter und Flughöhe ab."
    },
    {
      "type": "tech",
      "id": "daten",
      "tone": "muted",
      "title": "Drohne und Sensoren im Detail",
      "intro": "Geplant ist der Einsatz der DJI Matrice 5T.",
      "groups": [
        {
          "title": "Wärmebildkamera",
          "specs": [
            { "label": "Auflösung", "value": "1280 × 1024 Pixel", "note": "Mit Superauflösung 2560 × 2048 Pixel." },
            { "label": "Thermische Empfindlichkeit", "value": "≤ 50 mK", "note": "Kleine Temperaturunterschiede werden sichtbar." },
            { "label": "Messgenauigkeit", "value": "±2 °C" },
            { "label": "Fokus", "value": "ab 10 m" }
          ]
        },
        {
          "title": "Kameras für Foto und Zoom",
          "specs": [
            { "label": "Weitwinkel", "value": "50 Megapixel, 23,5 mm" },
            { "label": "Tele", "value": "50 Megapixel, 70 mm" },
            { "label": "Tele", "value": "50 Megapixel, 252 mm", "note": "Bis 176 fach Hybridzoom für Details aus sicherem Abstand." },
            { "label": "Video", "value": "4K mit 30 Bildern" }
          ]
        },
        {
          "title": "Position und Sicherheit",
          "specs": [
            { "label": "RTK Positionierung", "value": "1 cm + 1 ppm", "note": "Grundlage für maßhaltige Modelle." },
            { "label": "Laser Entfernungsmesser", "value": "bis 3.000 m" },
            { "label": "Hinderniserkennung", "value": "LiDAR und Radar", "note": "Dient der Sicherheit im Flug. Es ist kein Vermessungs LiDAR." },
            { "label": "Schutzart", "value": "IP55" },
            { "label": "Gewicht", "value": "2.239 g", "note": "Klasse C2." }
          ]
        }
      ],
      "note": "Herstellerangaben."
    },
    {
      "type": "richText",
      "id": "verfahren",
      "title": "Vom Flug zum Ergebnis",
      "content": [
        {
          "type": "p",
          "text": "Nach dem Flug werten wir die Daten mit DJI Terra aus. Aus den Einzelbildern entstehen Wärmebild Karten, Orthofotos, Punktwolken und 3D Modelle."
        },
        {
          "type": "table",
          "caption": "Welches Ergebnis wofür",
          "head": ["Ergebnis", "Wofür"],
          "rows": [
            ["Wärmebild Karte", "Auffällige Stellen an PV Anlage, Dach und Fassade finden"],
            ["Orthofoto", "Maßhaltiges Luftbild für Planung und Dokumentation"],
            ["Punktwolke und 3D Modell", "Aufmaß, Volumen und Visualisierung"]
          ]
        },
        {
          "type": "callout",
          "variant": "info",
          "title": "Was die Vermessung nicht ist",
          "text": "Vermessung per Drohne ist keine amtliche Vermessung. Katastervermessung bleibt Vermessungsämtern und öffentlich bestellten Vermessungsingenieuren vorbehalten."
        }
      ]
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zur Technik",
      "items": [
        {
          "question": "Fliegen Sie auch bei Regen?",
          "answer": "Die Drohne hat die Schutzart IP55. Für gute Bilder und Wärmebilder fliegen wir trotzdem nur bei trockenem Wetter."
        },
        {
          "question": "Wie genau ist die Vermessung?",
          "answer": "Die RTK Positionierung arbeitet laut Hersteller mit 1 cm + 1 ppm. Die Genauigkeit des fertigen Modells hängt zusätzlich von Flughöhe, Überlappung und Passpunkten ab. Mehr dazu im Ratgeber [Genauigkeit und Kosten der Drohnenvermessung](/ratgeber/drohnenvermessung-genauigkeit-kosten)."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Technik ist Mittel zum Zweck",
      "text": "Am Ende zählt der Befund. Berechnen Sie, was er für Ihr Objekt kostet.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" }
    }
  ]
}
```

<!-- anchor:ex-article -->
### 12.11 Beispiel article (Ratgeber)

Vorlage: `site/content/examples/article.json`. Slug der Seite: `/ratgeber/pv-thermografie-kosten`. Verwendete Blöcke: `articleBody`, `faq`, `links`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp article. Rechenbeispiele bei Preisänderungen anpassen. Die Quelle IEC TS 62446-3 wurde am 03.12.2026 über den IEC Webstore geprüft (nur Titel und Kurzbeschreibung). Weitere Aussagen aus dem Netz braucht der Copy Agent mit eigenen Quellen.",
  "type": "article",
  "label": "PV Thermografie Kosten",
  "teaser": "Was eine PV Thermografie mit Drohne kostet, wovon der Preis abhängt und wann sich die Prüfung rechnet.",
  "seo": {
    "title": "PV Thermografie Kosten und Preise | {marke}",
    "description": "PV Thermografie Kosten im Überblick: Festpreis {preis:pv-check-gewerbe} bis 100 kWp, darüber {preis:pv-kwp-zuschlag} je kWp. Mit Rechenbeispielen und Tipps.",
    "primaryKeyword": "pv thermografie kosten",
    "secondaryKeywords": ["pv thermografie", "pv anlage prüfen", "thermografie kosten", "pv inspektion"]
  },
  "hero": {
    "eyebrow": "Ratgeber",
    "h1": "PV Thermografie Kosten: Was die Prüfung mit der Drohne kostet",
    "sub": "Preise, Rechenbeispiele und die Punkte, die den Preis bestimmen.",
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
    "visual": "hero-ratgeber-pv-thermografie-kosten"
  },
  "meta": { "publishedAt": "2026-12-03", "updatedAt": "2026-12-03", "author": "Joel Westenburger", "readingMinutes": 4 },
  "sections": [
    {
      "type": "articleBody",
      "summary": {
        "title": "Kurz gesagt",
        "text": "Eine PV Thermografie mit Drohne kostet bei {marke} {preis:pv-check-gewerbe} für Anlagen bis 100 kWp. Größere Anlagen kosten {preis:pv-kwp-zuschlag} je weiterem kWp. Solarparks ab 1 MWp rechnen wir mit {preis:pv-check-gross} je Einsatztag ab. Im Preis sind Flug, Auswertung und Befundbericht enthalten."
      },
      "toc": true,
      "sections": [
        {
          "id": "preise",
          "title": "Was kostet eine PV Thermografie?",
          "content": [
            {
              "type": "p",
              "text": "Der Preis hängt vor allem von der Größe der Anlage ab. Bis 100 kWp gilt ein Festpreis. Darüber steigt der Preis mit jedem weiteren kWp."
            },
            {
              "type": "table",
              "caption": "Rechenbeispiele, Preise netto",
              "head": ["Größe der Anlage", "Rechnung", "Preis"],
              "rows": [
                ["30 kWp", "Festpreis", "690 €"],
                ["100 kWp", "Festpreis", "690 €"],
                ["250 kWp", "690 € plus 150 mal 1,50 €", "915 €"],
                ["500 kWp", "690 € plus 400 mal 1,50 €", "1.290 €"],
                ["ab 1 MWp", "je Einsatztag", "2.500 €"]
              ]
            },
            {
              "type": "callout",
              "variant": "tip",
              "title": "Eigenen Preis berechnen",
              "text": "Der [Rechner](/preise#rechner) zeigt den Richtpreis für Ihre Anlage in einer Minute."
            }
          ]
        },
        {
          "id": "einfluss",
          "title": "Wovon hängt der Preis ab?",
          "content": [
            { "type": "h3", "text": "Größe der Anlage" },
            { "type": "p", "text": "Je größer die Fläche, desto länger dauern Flug und Auswertung. Deshalb steigt der Preis über 100 kWp je kWp." },
            { "type": "h3", "text": "Entfernung" },
            {
              "type": "p",
              "text": "Bis 50 km ab {ort} ist die Anfahrt enthalten. Für größere Entfernungen gilt ein fester Aufpreis, der vor dem Flug im Festpreis steht."
            },
            { "type": "h3", "text": "Umfang des Berichts" },
            {
              "type": "ul",
              "items": [
                "Befundbericht mit Prioritätenliste ist immer dabei",
                "Wärmebild Karte im Online Viewer ist immer dabei",
                "Zusätzliche Auswertungen nennen wir vorab mit Preis"
              ]
            }
          ]
        },
        {
          "id": "bedingungen",
          "title": "Welche Bedingungen braucht eine gute Messung?",
          "content": [
            {
              "type": "p",
              "text": "Die Anlage muss in Betrieb sein und die Sonne muss kräftig scheinen. Nur dann erwärmen sich defekte Stellen stärker als ihre Umgebung."
            },
            {
              "type": "p",
              "text": "Für die Thermografie von PV Anlagen im Freien gibt es die technische Spezifikation IEC TS 62446-3. Sie beschreibt Anforderungen an Messgerät, Umgebungsbedingungen, Ablauf und Bericht."
            },
            {
              "type": "callout",
              "variant": "info",
              "title": "Was der Bericht ist und was nicht",
              "text": "Der Befundbericht liefert Befunde und Hinweise. Er ist kein Sachverständigengutachten."
            }
          ]
        },
        {
          "id": "lohnt-es-sich",
          "title": "Wann lohnt sich die Prüfung?",
          "content": [
            {
              "type": "ol",
              "items": [
                "Vor Ablauf der Gewährleistung, um Mängel rechtzeitig zu melden",
                "Bei unerklärtem Minderertrag",
                "Nach Hagel oder Sturm",
                "Vor Kauf oder Verkauf einer Anlage"
              ]
            }
          ]
        }
      ],
      "sources": [
        {
          "label": "IEC TS 62446-3:2017, Photovoltaic (PV) systems, Part 3: Outdoor infrared thermography",
          "url": "https://webstore.iec.ch/publication/28628",
          "publisher": "IEC",
          "accessed": "2026-12-03"
        }
      ]
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zu den Kosten",
      "items": [
        {
          "question": "Gibt es einen Preis für private Dachanlagen?",
          "answer": "Ja. Für kleine Anlagen gilt derselbe Festpreis von {preis:pv-check-gewerbe}. Privatkunden sehen über den Umschalter auf der Seite [Preise](/preise) den Preis mit Umsatzsteuer."
        },
        {
          "question": "Kommen Kosten für die Anfahrt dazu?",
          "answer": "Bis 50 km ab {ort} nicht. Von 50 bis 100 km sind es {preis:anfahrt-zone-2}, von 100 bis 150 km {preis:anfahrt-zone-3}."
        }
      ]
    },
    {
      "type": "links",
      "title": "Weiterlesen",
      "items": [
        { "label": "PV Thermografie mit Drohne", "href": "/leistungen/pv-thermografie", "text": "Ablauf, Ergebnis und Pakete." },
        { "label": "Alle Preise", "href": "/preise", "text": "Preisliste und Rechner." }
      ]
    },
    {
      "type": "cta",
      "title": "Was kostet der Check Ihrer Anlage?",
      "text": "Nennen Sie Größe und Standort. Der Richtpreis steht sofort da.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-about -->
### 12.12 Beispiel about (Über uns)

Vorlage: `site/content/examples/about.json`. Slug der Seite: `/ueber-uns`. Verwendete Blöcke: `richText`, `team`, `benefits`, `promise`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp about. Ehrlich bleiben: Gründungsphase, noch keine Drohnenprojekte. Die Aufgaben der beiden Ansprechpartner sind ein Vorschlag. Dass Joel Jäger ist, darf als persönliche Note stehen, muss aber bestätigt werden (site/FAKTEN_OFFEN.md). Fotos nur echte Aufnahmen.",
  "type": "about",
  "label": "Über uns",
  "teaser": "Wer hinter {marke} steht: ein Team aus Ottweiler, das Drohnendaten in klare Befunde übersetzt.",
  "seo": {
    "title": "Über uns: Team aus Ottweiler | {marke}",
    "description": "{kurzmarke} ist eine Marke der {firma} aus {ort}. Wer wir sind, wie wir arbeiten und warum am Ende ein Befund steht und keine Bilderflut.",
    "primaryKeyword": "drohnenpilot saarland",
    "secondaryKeywords": ["drohnenpilot", "drohnen dienstleister saarland"]
  },
  "hero": {
    "eyebrow": "Über uns",
    "h1": "Drohnenpilot im Saarland: Wer hinter {marke} steht",
    "sub": "Wir kommen aus der Film und Webproduktion. Jetzt nutzen wir die Drohne, um Ihnen Entscheidungen leichter zu machen.",
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "secondaryCta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" },
    "visual": "hero-ueber-uns"
  },
  "sections": [
    {
      "type": "richText",
      "title": "Aus einem Flug wird eine Entscheidung",
      "content": [
        {
          "type": "p",
          "text": "{marke} ist eine Marke der {firma} aus {ort} im Landkreis Neunkirchen. Als Agentur arbeiten wir mit Kamera, Schnitt und Web für Unternehmen aus der Region."
        },
        {
          "type": "p",
          "text": "Die Sparte für Drohnendienstleistungen ist neu. Deshalb finden Sie hier keine lange Liste von Referenzen. Sie finden klare Preise, einen Beispielbericht und ein Versprechen: Am Ende steht ein Befund, mit dem Sie etwas anfangen können."
        }
      ]
    },
    {
      "type": "team",
      "tone": "muted",
      "title": "Ihre Ansprechpartner",
      "members": [
        {
          "name": "Joel Westenburger",
          "role": "Pilot, Auswertung und Technik",
          "text": "Fliegt, wertet aus und schreibt die Berichte. In der Agentur dreht und fotografiert er selbst.",
          "visual": "team-joel-westenburger"
        },
        { "name": "Luca Weigerding", "role": "Beratung und Projektleitung", "text": "Klärt mit Ihnen Umfang, Termin und Festpreis.", "visual": "team-luca-weigerding" }
      ]
    },
    {
      "type": "benefits",
      "title": "Was uns von einem Einzelpiloten unterscheidet",
      "items": [
        { "icon": "report", "title": "Wir liefern Befunde", "text": "Bilder sind der Rohstoff. Sie bekommen die Auswertung mit Prioritäten." },
        { "icon": "layers", "title": "Agentur im Rücken", "text": "Aus den Daten entstehen auf Wunsch 3D Visualisierung, Animation und Material für Ihren Vertrieb." },
        { "icon": "price", "title": "Preise, die jeder sehen kann", "text": "Alle Pakete stehen mit Preis auf der Website." }
      ]
    },
    {
      "type": "promise",
      "tone": "muted",
      "title": "Unser Versprechen",
      "items": [
        { "icon": "clock", "title": "Rückmeldung am selben Werktag", "text": "Sie warten nicht tagelang auf eine Antwort." },
        { "icon": "calendar", "title": "Bericht in 3 Werktagen", "text": "Nach dem Flug liegt der Befundbericht innerhalb von 3 Werktagen bei Ihnen." },
        { "icon": "price", "title": "Festpreis vor dem Flug", "text": "Der Preis steht fest, bevor wir starten." }
      ]
    },
    {
      "type": "cta",
      "title": "Lernen Sie uns bei einem ersten Einsatz kennen",
      "text": "Berechnen Sie den Richtpreis oder lassen Sie sich zurückrufen.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
      "secondary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
    }
  ]
}
```

<!-- anchor:ex-partner -->
### 12.13 Beispiel partner (Partnerprogramm)

Vorlage: `site/content/examples/partner.json`. Slug der Seite: `/partner`. Verwendete Blöcke: `problem`, `pricing`, `process`, `faq`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp partner. Das Briefing nennt nur die Preise der Partner Abos. Der Leistungsumfang hier ist ein Vorschlag und muss von Joel bestätigt werden (site/FAKTEN_OFFEN.md).",
  "type": "partner",
  "label": "Partnerprogramm",
  "teaser": "Für Dachdecker, Solarteure und Verwalter: feste Flugkontingente zum Monatspreis und Berichte für Ihre Kunden.",
  "seo": {
    "title": "Partner Abo für Handwerker | {marke}",
    "description": "Drohnenservice im Abo für Dachdecker, Solarteure und Hausverwaltungen in {gebiet}. Partner Abo Basis für {preis:partner-abo-basis} im Monat.",
    "primaryKeyword": "drohnenservice partner",
    "secondaryKeywords": ["dachinspektion drohne", "pv inspektion", "dachaufmaß"]
  },
  "hero": {
    "eyebrow": "Partnerprogramm",
    "h1": "Drohnenservice als Partner für Dachdecker, Solarteure und Verwalter",
    "sub": "Sie brauchen regelmäßig Luftbilder, Wärmebilder oder ein Aufmaß? Im Abo fliegen wir zum festen Monatspreis für Sie.",
    "bullets": ["Fester Monatspreis", "Berichte für Ihre Kunden", "Ein Ansprechpartner"],
    "primaryCta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" },
    "secondaryCta": { "label": "Beispielbericht ansehen", "href": "/projekte#beispielbericht", "intent": "sample" },
    "visual": "hero-partner"
  },
  "sections": [
    {
      "type": "problem",
      "title": "Eine eigene Drohne rechnet sich selten",
      "items": [
        { "icon": "coins", "title": "Anschaffung und Schulung", "text": "Wärmebilddrohne, Führerschein, Versicherung und Software binden Geld und Zeit." },
        { "icon": "clock", "title": "Auswertung nach Feierabend", "text": "Die Bilder sind schnell gemacht. Der Bericht kostet die Stunden, die im Betrieb fehlen." }
      ],
      "conclusion": "Im Partnerprogramm nutzen Sie die Technik, ohne sie zu besitzen."
    },
    {
      "type": "pricing",
      "id": "abos",
      "tone": "muted",
      "title": "Zwei Abos für regelmäßige Einsätze",
      "packages": [
        {
          "name": "Partner Abo Basis",
          "priceId": "partner-abo-basis",
          "description": "Für Betriebe mit einigen Einsätzen im Monat.",
          "features": ["Festes Kontingent an Flügen im Monat", "Befundbericht je Einsatz", "Zugang zum Online Viewer für Ihre Kunden"],
          "cta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
        },
        {
          "name": "Partner Abo Plus",
          "priceId": "partner-abo-plus",
          "description": "Für Betriebe, die jede Woche Einsätze haben.",
          "features": ["Größeres Kontingent an Flügen im Monat", "Bevorzugte Termine", "Berichte in neutraler Form zur Weitergabe"],
          "highlight": true,
          "cta": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" }
        }
      ],
      "note": "Den genauen Umfang stimmen wir im Gespräch auf Ihren Betrieb ab."
    },
    {
      "type": "process",
      "title": "So starten wir",
      "steps": [
        { "title": "Gespräch", "text": "Wir klären, welche Einsätze bei Ihnen anfallen.", "duration": "20 Minuten" },
        { "title": "Erster Einsatz", "text": "Sie testen Ablauf und Bericht an einem echten Objekt." },
        { "title": "Abo", "text": "Wenn es passt, fliegen wir regelmäßig für Sie." }
      ]
    },
    {
      "type": "faq",
      "id": "faq",
      "title": "Häufige Fragen zum Partnerprogramm",
      "items": [
        { "question": "Gibt es eine Mindestlaufzeit?", "answer": "Die Laufzeit klären wir im Gespräch. Sie steht im Angebot, bevor Sie sich entscheiden." },
        {
          "question": "Für wen ist das Partnerprogramm gedacht?",
          "answer": "Für Dachdecker, Zimmerer, Solarteure und Hausverwaltungen, die regelmäßig Inspektionen, Aufmaße oder Wärmebilder brauchen."
        }
      ]
    },
    {
      "type": "cta",
      "title": "Passt das Abo zu Ihrem Betrieb?",
      "text": "Das klären wir in 20 Minuten am Telefon.",
      "primary": { "label": "Rückruf anfordern", "href": "/kontakt#rueckruf", "intent": "callback" },
      "secondary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" }
    }
  ]
}
```

<!-- anchor:ex-contact -->
### 12.14 Beispiel contact (Kontakt)

Vorlage: `site/content/examples/contact.json`. Slug der Seite: `/kontakt`. Verwendete Blöcke: `contact`, `cta`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp contact. Telefon und E-Mail kommen aus site.config.ts. Erreichbarkeit ist ein Vorschlag (site/FAKTEN_OFFEN.md).",
  "type": "contact",
  "label": "Kontakt",
  "seo": {
    "title": "Kontakt und Rückruf | {marke}",
    "description": "So erreichen Sie {marke} in {ort}: Telefon {telefon}, E-Mail oder Rückruf. Wir melden uns am selben Werktag bei Ihnen zurück.",
    "primaryKeyword": "drohnenservice kontakt",
    "secondaryKeywords": []
  },
  "hero": { "h1": "Kontakt zum Drohnenservice in Ottweiler", "sub": "Rufen Sie an, schreiben Sie uns oder lassen Sie sich zurückrufen." },
  "sections": [
    {
      "type": "contact",
      "id": "rueckruf",
      "title": "Rückruf anfordern",
      "intro": "Nennen Sie uns Ihre Nummer und eine Zeit, die Ihnen passt.",
      "form": "callback",
      "formTitle": "Wir rufen Sie zurück",
      "submitLabel": "Rückruf anfordern",
      "availability": "Montag bis Freitag von 8 bis 18 Uhr",
      "privacyNote": "Wir nutzen Ihre Angaben nur für den Rückruf. Mehr dazu in der [Datenschutzerklärung](/datenschutz)."
    },
    {
      "type": "cta",
      "title": "Sie wollen zuerst den Preis wissen?",
      "text": "Der Rechner nennt in einer Minute einen Richtpreis.",
      "primary": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" }
    }
  ]
}
```

<!-- anchor:ex-legal -->
### 12.15 Beispiel legal (Rechtstext)

Vorlage: `site/content/examples/legal.json`. Slug der Seite: `/impressum`. Verwendete Blöcke: `legalText`.

```json
{
  "_placeholder": true,
  "_note": "Beispielseite für den Seitentyp legal. Keine Rechtsberatung. Anschrift und Pflichtangaben stehen im Impressum von mindwebmedia.de und müssen vor dem Livegang bestätigt und hier eingetragen werden (site/FAKTEN_OFFEN.md).",
  "type": "legal",
  "label": "Impressum",
  "seo": {
    "title": "Impressum | {marke}",
    "description": "Impressum von {kurzmarke}, einer Marke der {firma} aus {ort} im Saarland. Angaben zu Anbieter, Kontakt und Verantwortung für die Inhalte.",
    "primaryKeyword": "impressum",
    "secondaryKeywords": []
  },
  "hero": { "h1": "Impressum" },
  "sections": [
    {
      "type": "legalText",
      "sections": [
        {
          "title": "Anbieter",
          "content": [
            { "type": "p", "text": "{marke} ist eine Marke der {firma}." },
            { "type": "p", "text": "Vertreten durch die Gesellschafter Joel Westenburger und Luca Weigerding." },
            {
              "type": "callout",
              "variant": "warning",
              "title": "Vor dem Livegang ergänzen",
              "text": "Anschrift und weitere Pflichtangaben werden aus dem Impressum der {firma} übernommen und von Joel bestätigt."
            }
          ]
        },
        {
          "title": "Kontakt",
          "content": [
            {
              "type": "ul",
              "items": ["Telefon: [{telefon}](tel:{telefon})", "E-Mail: [{email}](mailto:{email})"]
            }
          ]
        }
      ]
    }
  ]
}
```

<!-- anchor:ex-notFound -->
### 12.16 Beispiel notFound (Fehlerseite)

Vorlage: `site/content/examples/notFound.json`. Slug der Seite: `(Fehlerseite)`. Verwendete Blöcke: `links`.

```json
{
  "_placeholder": true,
  "_note": "Fehlerseite. Wird in der Next Hülle von not-found.tsx gezeigt, in der Vorschau bei unbekanntem Hash. Immer noindex.",
  "type": "notFound",
  "label": "Seite nicht gefunden",
  "seo": {
    "title": "Seite nicht gefunden | {marke}",
    "description": "Diese Seite gibt es nicht oder nicht mehr. Hier finden Sie die wichtigsten Einstiege: Leistungen, Preise und den Kontakt zu {kurzmarke} in {ort}.",
    "primaryKeyword": "seite nicht gefunden",
    "secondaryKeywords": []
  },
  "hero": {
    "eyebrow": "Fehler 404",
    "h1": "Diese Seite gibt es nicht",
    "sub": "Vielleicht ist der Link veraltet oder es hat sich ein Tippfehler eingeschlichen.",
    "primaryCta": { "label": "Preis berechnen", "href": "/anfrage", "intent": "calculator" },
    "secondaryCta": { "label": "Zur Startseite", "href": "/", "intent": "link" }
  },
  "sections": [
    {
      "type": "links",
      "title": "Hier geht es weiter",
      "items": [
        { "label": "Leistungen", "href": "/leistungen", "text": "Alle zehn Leistungen im Überblick." },
        { "label": "Preise", "href": "/preise", "text": "Festpreise und Rechner." },
        { "label": "Kontakt", "href": "/kontakt", "text": "Telefon, E-Mail und Rückruf." }
      ]
    }
  ]
}
```
