# Offene Fakten (Website Architekt)

Annahmen, die Joel vor dem Livegang bestätigen muss. Eine Zeile je Punkt, mit Fundstelle. Stand: 03.12.2026.

Alle Seitentexte sind zurzeit Platzhalter (`"_placeholder": true`). Die Copy Agenten ersetzen sie. Diese Liste nennt, was in Konfiguration und Beispieltexten als Annahme steckt.

## Konfiguration (site/site.config.ts)

| Nr. | Punkt | Fundstelle | Quelle |
| --- | --- | --- | --- |
| 1 | Markenname „Turmfalke Drohnenservice“, Kurzform „Turmfalke“. Laut Orchestrator festgelegt. Markenrecherche und Zustimmung von Joel stehen laut Naming Agent noch aus | `BRAND_NAME`, `BRAND_SHORT` | `01_naming/decision.json` (nameFull, name, risks) |
| 2 | Domain `turmfalke-drohnenservice.de`, daraus entstehen Adresse der Website (`https://www.` plus Domain) und E-Mail `kontakt@turmfalke-drohnenservice.de`. Nichts ist registriert. Ob mit oder ohne www, ist offen | `DOMAIN`, `url`, `contact.email` | `01_naming/decision.json` (domainPrimary) |
| 3 | Telefon 0151 44915708 | `contact.phone`, `contact.phoneE164` | Briefing 11 |
| 4 | Anschrift: Straße und Postleitzahl fehlen (`null`), Ort Ottweiler. Der Lead Copy nennt „Ottweilerstraße 18, 66564 Ottweiler“ und als Rechtsträger „Westenburger & Weigerding GbR, handelnd unter MINDWEBMEDIA“. Beides ist nicht übernommen, weil unbestätigt. `brand.legalName` steht weiter auf „MindWebMedia GbR“ (Briefing 11) | `address`, `brand.legalName`, `brand.legalNote` | `03_content/SCHEMA_WUENSCHE.md`, Impressum mindwebmedia.de |
| 5 | Preise mit Stern sind Vorschläge: `pv-kwp-zuschlag`, `dach-m2-zuschlag`, `dach-waermebild`, `aufmass-hektar-zuschlag`, `baustellen-abo-14-taegig`, `baustellen-abo-woechentlich`, `visualisierung`, `luftaufnahmen-foto`, `luftaufnahmen-film`, `industrie-einsatz`, `industrie-einsatztag`, `anfahrt-zone-2`, `anfahrt-zone-3` | `prices` mit `proposed: true` | Briefing 4 |
| 6 | Anfahrt: bis 50 km inklusive, 50 bis 100 km plus 60 €, 100 bis 150 km plus 120 €. Über 150 km gibt es keine Regel | `area.travel` | Briefing 4 (Vorschlag) |
| 7 | Rechenweg PV: bis 100 kWp 690 €, darüber 1,50 € je kWp, ab 1.000 kWp Tagessatz 2.500 €. Zwischen 100 kWp und 1 MWp ist das die Auslegung des Briefings | `services['pv-thermografie'].calc`, `src/lib/pricing.ts` | Briefing 4 |
| 8 | Rechenweg Dach: Zuschlag je m² über 500 m² Dachfläche, Wärmebild als Zusatz | `services['dachinspektion'].calc` | Briefing 4 (Vorschlag) |
| 9 | 3D Modell nutzt denselben Preis wie Aufmaß (790 €), Online Viewer inklusive. Die Volumenberechnung ist im Paket enthalten, es gibt keinen Zuschlag (Korrektur vom 03.12.2026) | `services['3d-modell']`, `services['drohnenvermessung']`, `prices['aufmass-3d']` | Briefing 4 |
| 10 | Umsatzsteuer 19 % für die Bruttoanzeige | `vatRate` | Briefing 4 |
| 11 | Zuordnung Branche zu Leistungen für die automatischen Querverweise | `industries[...].services` | eigene Einschätzung nach Briefing 4 und 6 |
| 12 | Formulare senden an `/api/anfrage`. Die Route leitet weiter, sobald bei Vercel `LEAD_WEBHOOK_URL` (zum Beispiel n8n) oder die Resend Variablen gesetzt sind. Ohne Variablen sagt das Formular ehrlich, dass der Versand fehlt | `forms.endpoint = '/api/anfrage'`, `GOLIVE.md` | Entscheidung offen: Webhook (n8n), E-Mail (Resend) oder beides |
| 13 | Schalter `launch` steht auf false: noindex überall, robots.txt sperrt alles | `LAUNCH` | Auftrag |

## Beispieltexte (site/content/pages, alle als Platzhalter markiert)

| Nr. | Punkt | Fundstelle | Quelle |
| --- | --- | --- | --- |
| 14 | Serviceversprechen: Rückmeldung am selben Werktag, Bericht in 3 Werktagen, Festpreis vor dem Flug | `index.json` (Blöcke promise, process, cta), `ueber-uns.json`, `leistungen/pv-thermografie.json`, weitere | Briefing 2 (noch zu bestätigen) |
| 15 | Bedingung „Gilt für Anfragen bis 15 Uhr“ | `index.json`, Block promise | eigener Vorschlag |
| 16 | „Versichert geflogen“, „Mit EU Fernpilotenzeugnis und Haftpflicht“ | `index.json`, Block trust | Briefing 10 nennt beides als Vertrauenselement, Nachweis offen |
| 17 | Leistungsumfang der Pakete (Befliegung, Befundbericht, Online Viewer, Anfahrt bis 50 km) | Blöcke pricing in `index.json`, `leistungen/pv-thermografie.json`, Platzhalter der Leistungsseiten | abgeleitet aus Briefing 5 |
| 18 | Dauer vor Ort „1 bis 3 Stunden“ | Blöcke process | eigener Vorschlag |
| 19 | Partner Abos: Kontingente, bevorzugte Termine, Berichte in neutraler Form, Mindestlaufzeit | `partner.json`, `branchen/solar.json` (Frage zum Logo) | eigener Vorschlag, Briefing nennt nur die Preise |
| 20 | Erreichbarkeit Montag bis Freitag von 8 bis 18 Uhr | `kontakt.json`, Block contact | eigener Vorschlag |
| 21 | Aufgaben der Ansprechpartner: Joel Westenburger (Pilot, Auswertung, Technik), Luca Weigerding (Beratung, Projektleitung) | `ueber-uns.json`, Block team | eigener Vorschlag |
| 22 | Saarbrücken liegt unter 50 km ab Ottweiler, Anfahrt also inklusive | `drohnenservice-saarbruecken.json` | ungeprüft |
| 23 | Technische Daten der DJI Matrice 5T | `technik.json`, `leistungen/pv-thermografie.json` | Briefing 3, Herstellerangaben ohne Link (Validator warnt) |
| 24 | Quelle IEC TS 62446-3: nur Titel und Kurzbeschreibung geprüft | `ratgeber/pv-thermografie-kosten.json` | https://webstore.iec.ch/publication/28628, abgerufen am 03.12.2026 |
| 25 | Autor des Beispielartikels: Joel Westenburger | `ratgeber/pv-thermografie-kosten.json`, `meta.author` | eigener Vorschlag |
| 26 | Kitzrettung kostenlos, Ehrenamt, nach Verfügbarkeit | `site.config.ts`, `preise.json` | Briefing 4 |
| 27 | Impressum und Datenschutz enthalten nur Platzhalter. Keine Rechtsberatung, Texte vor dem Livegang prüfen lassen | `impressum.json`, `datenschutz.json` | Briefing 2 und 11 |
| 28 | Persönliche Note „Joel ist Jäger“ wird noch nirgends verwendet | keine | Briefing 6 |

## Rechtliches und Anzeige

| Nr. | Punkt | Fundstelle | Quelle |
| --- | --- | --- | --- |
| 31 | Preise im Fließtext zeigen beim ersten Preis je Textfeld automatisch „zzgl. USt.“ oder „inkl. USt.“. Title und Description nennen immer Nettopreise. Ob Seiten für Privatkunden mit Bruttopreisen starten müssen (Preisangabenverordnung), ist rechtlich zu prüfen | `src/components/ui/Inline.tsx`, `src/components/ui/Price.tsx` | `03_content/SCHEMA_WUENSCHE.md` (Wunsch des Lead Copy, nicht umgesetzt: Start mit brutto, Platzhalter für Bruttopreise) |
| 32 | Vorschaubild beim Teilen nutzt die WebP Datei des ersten Bildes. Einzelne Netzwerke zeigen WebP nicht. Bei Bedarf `og-standard.jpg` liefern | `src/seo/metadata.ts` | eigene Einschätzung |

## Bilder

| Nr. | Punkt | Fundstelle | Quelle |
| --- | --- | --- | --- |
| 29 | Motivideen und Alternativtexte der 71 Bildplätze sind Vorschläge. Alternativtext anpassen, wenn das Motiv abweicht. Mit KI erzeugte Bilder brauchen die Kennzeichnung im Feld `label` | `content/visuals.json`, `04_images/SLOTS.md` | eigener Vorschlag |
| 30 | Regionen und Team: nur echte Aufnahmen, sonst bleibt das Marken Visual | `content/visuals.json` (Hinweis je Bildplatz) | Briefing 2 |

## SEO (06.12.2026, SEO Lead)

| Nr. | Punkt | Fundstelle | Quelle |
| --- | --- | --- | --- |
| 33 | „Stand“ der Leistungsseiten ist ein Platzhalter (06.12.2026). Vor dem Livegang auf den Tag der Prüfung durch Joel setzen, danach bei echten Änderungen pflegen (oder `meta.updatedAt` je Seite) | `site.config.ts` `editorial.stand` | `03_content/research-seo-2026.md` Abschnitt 3 |
| 34 | Autor der Ratgeber und Leistungsseiten: heute steht die Marke („Von Turmfalke Drohnenservice“). Eine Person (zum Beispiel Joel Westenburger, Fernpilot) erst nach Zustimmung eintragen | `site.config.ts` `editorial.author` | Leitfaden 10.1 Nr. 12 |
| 35 | Anschrift in den strukturierten Daten nur Ort, Bundesland, Land. Straße, Postleitzahl und `geo` (mindestens 5 Nachkommastellen) erst nach Bestätigung eintragen, dann erscheinen sie automatisch | `site.config.ts` `address`, `src/seo/jsonld.ts` | Google LocalBusiness Doku |
| 36 | Google Unternehmensprofil anlegen (Kategorie, Leistungen, Servicegebiet Saarland und Rheinland-Pfalz oder Anschrift in Ottweiler), danach Profil Adresse in `profiles` eintragen (sameAs) | `site.config.ts` `profiles` | Whitespark 2026 |
| 37 | Search Console: Domain bestätigen, Sitemap einreichen, Schalter für KI Funktionen der Suche prüfen (soll an sein) | außerhalb der Website | Google Blog 03.06.2026 |
| 38 | Zuordnung Leistung zu Ratgeber für die interne Verlinkung (zum Beispiel Industrieinspektion zu PV Thermografie Kosten) ist ein Vorschlag | `site.config.ts` `services[...].articles` | eigene Einschätzung |
