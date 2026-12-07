# Faktencheck vor dem Go Live

Stand: 07.12.2026. Branch `golive-fakten`. Geprüft: alle 55 Seiten unter `site/content/pages`, `site/site.config.ts`, das erzeugte `site/public/llms.txt` und die strukturierten Daten (`src/seo/jsonld.ts`, nur gelesen).

Vorgehen: Alle Textfelder per Skript gezogen und quer verglichen (Preise, Fristen, Strecken, Telefon, Zusagen, Paragrafen, Zahlen). Rechtsfragen, Technik, Förderung, Gerichtsentscheidungen und Statistik mit aktueller Webrecherche gegen Primärquellen geprüft (gesetze-im-internet.de, LBA, LBM, DFS, DJI, BLE, Destatis, Gerichte). Preise und Pakete wurden nicht verändert.

Ergebnis der Prüfungen nach den Änderungen: `npm run validate` 0 Fehler, 0 Warnungen. `npm run check` fehlerfrei (74 Tests bestanden, Build, Next Prüfung, SEO Audit 0 Fehler mit der bekannten Warnung zu /anfrage, Vorschau 60 von 60 Dateien).

## (a) Korrigiert

| Nr | Seite und Feld | Alt | Neu | Quelle |
|---|---|---|---|---|
| K1 | /leistungen/wild-und-landwirtschaft, FAQ „Gibt es eine Förderung …“ | „… 3.000 Euro je Drohne, eine Drohne je Team … war am 06.12.2026 nicht belegt.“ | „… eine Drohne je Antragsteller … war am 07.12.2026 nicht belegt.“ | BLE, Fragen und Antworten zum Förderprogramm 2026 (Stand 25.02.2026): „eine einzige Drohne pro Antragsteller“, https://www.lksh.de/fileadmin/PDF_Downloadcenter/Flyer_Broschueren/Umwelt/Drohnen_Kitzrettung_2026_FAQ_2026.pdf. Kein Programm 2027 gefunden (Suche 07.12.2026). |
| K2 | /ratgeber/kitzrettung-drohne-ablauf, Abschnitt Förderung, Absatz 1 | „… mit einer Drohne je Team.“ | „… mit einer Drohne je Antragsteller.“ | wie K1 |
| K3 | /ratgeber/kitzrettung-drohne-ablauf, Abschnitt Förderung, Absatz 2 | „… war am 03.12.2026 nicht belegt. Einzelne Landwirte und Unternehmen nennt die Meldung nicht als Antragsteller.“ | „… war am 07.12.2026 nicht belegt. Einzelne Landwirte, Unternehmen und Jagdgenossenschaften waren nicht antragsberechtigt.“ Dazu die BLE Fragen und Antworten als Quelle ergänzt, Stand im ersten Bildschirm und `updatedAt` auf 07.12.2026. | wie K1: nicht antragsberechtigt sind Jagdgenossenschaften, Hegegemeinschaften als GbR, Einzelunternehmen und Privatpersonen |
| K4 | /leistungen/wild-und-landwirtschaft, Block problem, Karte „Kitze bleiben liegen“ | „Kitze kommen im Mai und Juni zur Welt.“ | „Die meisten Kitze kommen zwischen Ende April und Mitte Juni zur Welt.“ | Projekt WiOPro (top agrar, 30.04.2025), so schon im Ratgeber Kitzrettung zitiert. Der Leitfaden verbietet Setzzeiten ohne Quelle. |
| K5 | /branchen/hausverwaltung, FAQ „Müssen alle Bewohner zustimmen?“ | „… einen angekündigten Flug für ein Dachaufmaß an einem Mietshaus gebilligt.“ | „… an einem Mehrfamilienhaus gebilligt.“ | AG München, Beschluss vom 05.01.2026, 222 C 2/26 (Pressemitteilung vom 02.02.2026, https://www.justiz.bayern.de/gerichte-und-behoerden/amtsgerichte/muenchen/presse/2026/4.php; Handwerksblatt): Antragsteller war Eigentümer einer Dachgeschosswohnung, Verwaltung einer Eigentümergemeinschaft, kein Mietshaus. |
| K6 | /ratgeber/drohnenflug-regeln-saarland-rheinland-pfalz, Tabelle „Geografische Gebiete“ | eine Zeile „Flugplätze und Flughäfen: 1,5 km um Flugplätze, sonst mit Zustimmung der Flugleitung. 1 km um Flughäfen und Anflugsektoren“ | zwei Zeilen: „Flugplätze: 1,5 km Abstand, sonst nur mit Zustimmung der Flugleitung“ und „Flughäfen: 1 km Abstand und Sektoren für Anflug und Abflug: nur in der Kategorie speziell“. Stand im ersten Bildschirm und `updatedAt` auf 07.12.2026. | § 21h Abs. 3 Nr. 1 und 2 LuftVO (https://www.gesetze-im-internet.de/luftvo_2015/__21h.html): An Flughäfen ist der Betrieb im Abstand von 1.000 m und in den um 5 km verlängerten An und Abflugkorridoren nur in der Kategorie speziell zulässig. Die alte Zeile nannte keine Regel. |
| K7 | /drohnenservice-saarbruecken, Block luftraum, Punkt Flughafen | „Nahe am Platz braucht jeder Flug eine Einzelfreigabe.“ | „Nahe am Platz: nur mit Einzelfreigabe und in der Kategorie speziell.“ | § 21h Abs. 3 Nr. 2 LuftVO; DFS NfL 2026-1-3960: Zone 1 entspricht dem Gebiet nach § 21h Abs. 3 Nr. 2 (https://www.haefen.bremen.de/sixcms/media.php/13/2026-1-3960.pdf). Mit Fernpilotenzeugnis A2 in der offenen Kategorie ist dort kein Flug möglich. |
| K8 | /drohnenservice-saarbruecken, FAQ „Darf in Saarbrücken trotz Flughafen geflogen werden?“ | endete mit „… etwa 14 Tage Bearbeitungszeit.“ | Satz ergänzt: „Im Abstand von 1 km zum Flughafen und in den Sektoren für Anflug und Abflug ist ein Flug außerdem nur in der Kategorie speziell zulässig.“ | wie K7 |
| K9 | /drohnenservice-saarland, Block luftraum, Punkt Flughafen Saarbrücken | „Nahe am Flughafen braucht jeder Flug eine Einzelfreigabe.“ | „Nahe am Flughafen: nur mit Einzelfreigabe und in der Kategorie speziell.“ | wie K7 |
| K10 | /leistungen/pv-thermografie, Block links, Karte „Dachinspektion im selben Einsatz“ | „Zoomaufnahmen vom Dach unter der Anlage.“ | „Zoomaufnahmen vom Dach rund um die Anlage.“ | Unter den Modulen ist das Dach von oben nicht sichtbar (Seite Dachinspektion: „Was die Drohne nicht sieht“). |
| K11 | Startseite, Wärmebild Schieber, Befund „Modulreihe gleichmäßig wärmer“ | Text „Stufe im Bericht: Zuerst prüfen“, Marke `severity: notice` (im Viewer die Farbe von „Beobachten“) | `severity: critical`, passend zum Text | `src/features/viewer/scenes.ts` (notice = Beobachten). Interner Widerspruch zwischen Text und Markierung. |
| K12 | /leistungen/pv-thermografie, Wärmebild Schieber, derselbe Befund | wie K11 | wie K11 | wie K11 |
| K13 | /drohnenservice-neunkirchen, Block richText | „rund 47.500 Einwohnern“ | „rund 47.000 Einwohnern“ | Zensus 2022: 46.906, Fortschreibung 31.12.2025: 46.896 (Statistisches Bundesamt, über https://www.citypopulation.de/en/germany/cities/saarland/) |
| K14 | /drohnenservice-saarlouis, Block richText | „rund 35.000 Einwohner“ | „rund 37.500 Einwohner“ | Zensus 2022: 37.592, Fortschreibung 31.12.2025: 37.675 (wie K13; https://en.wikipedia.org/wiki/List_of_cities_in_the_Saarland_by_population) |
| K15 | /drohnenservice-st-wendel, Block richText | „rund 27.000 Einwohner“ | „rund 25.000 Einwohner“ | Zensus 2022: 25.440, Fortschreibung 31.12.2025: 25.365 (wie K13) |
| K16 | /drohnenservice-trier, Block richText | „rund 113.000 Einwohner“ | „rund 105.000 Einwohner“ | Zensus 2022: 102.727, Fortschreibung 31.12.2025: 105.054 (Statistisches Landesamt Rheinland-Pfalz, über https://www.citypopulation.de/en/germany/cities/rheinlandpfalz/) |

16 Korrekturen in 12 Dateien, dazu eine neue Quelle und drei Datumsangaben. `llms.txt` ist unverändert, weil keine Description betroffen war.

### Geprüft und bestätigt (Auswahl, keine Änderung nötig)

* **DJI Matrice 5T:** Das Gerät gibt es unter diesem Namen, vorgestellt am 05.11.2026 (DroneDJ 04.12.2026, uavcoach 11.11.2026). Alle Werte auf der Website stimmen mit https://enterprise.dji.com/matrice-5t/specs überein: 2.239 g (höchstens 2.639 g), Wärmebild 1280 × 1024 Pixel (UHR Modus 2560 × 2048), ≤ 50 mK, ±2 °C oder ±2 % (High Gain), Fokus ab 10 m, drei Kameras mit 50 Megapixeln (23,5 mm, 70 mm, 252 mm äquivalent), 176 fach Hybridzoom, Laser Entfernungsmesser 3.000 m, IP55, 59 Minuten ohne Wind, 12 m/s Wind bei Start und Landung, RTK 1 cm + 1 ppm und 1,5 cm + 1 ppm, 4K mit 30 Bildern, rotierendes LiDAR und Millimeterwellenradar. Klasse laut DJI FAQ: C2 und C6 (https://enterprise.dji.com/matrice-5t/faq). Manifold und Zenmuse kommen auf der Website nicht vor.
* **DJI Terra:** verarbeitet die Daten der 5T und bietet 3D Gaussian Splatting (DJI Blog vom 31.07.2026).
* **Durchführungsverordnung (EU) 2019/947:** Kategorien, A1/A2/A3, 120 m, 30 m und 5 m in A2, 150 m in A3, C0 unter 250 g, C1 unter 900 g, C2 unter 4 kg, Online Prüfung mit 40 Fragen, Gültigkeit 5 Jahre: stimmt.
* **LBA und LuftVG:** Registrierung ab 250 g oder mit Kamera, Nummer auf jeder Drohne, Abfrage von Versicherer und Police bei der Registrierung (LBA), Haftpflicht nach § 43 LuftVG, Nachweis mitführen, sonst Ordnungswidrigkeit (dipul): stimmt.
* **§ 21h LuftVO:** Wohngrundstücke (Nr. 7 mit enger Ausnahme ab 100 m, nicht 22 bis 6 Uhr), Industrieanlagen und militärische Anlagen (Nr. 3), Behörden nur Verfassungsorgane, oberste und obere Behörden, Polizei (Nr. 4), Bundesfernstraßen, Wasserstraßen, Bahn mit 10 m Ausnahme (Nr. 5), Naturschutz (Nr. 6), Kontrollzonen (Nr. 9), Krankenhäuser (Nr. 10), Einsatzorte (Nr. 11): stimmt.
* **Zuständigkeit:** Aufsicht in der offenen Kategorie bei der Landesluftfahrtbehörde (§ 21a Abs. 3 LuftVO). Betriebsgenehmigungen für Antragsteller aus Saarland und Rheinland-Pfalz beim LBA, Wartezeit „deutlich mehr als sechs Monate“ (LBA). Der LBM hat die Zuständigkeit für die Kategorie speziell zum 01.04.2026 an das LBA abgegeben (https://lbm.rlp.de/themen/luftverkehr/drohnen-uas-/-modellflug). Saarland: Ministerium für Umwelt, Klima, Mobilität, Agrar und Verbraucherschutz, Referat F/2 Luftfahrt (LBA). Rheinland-Pfalz: LBM, Fachgruppe Luftverkehr, Hahn Flughafen.
* **Kontrollzonen:** Neue DFS Verfahren seit 06.08.2026 mit vier Zonen, Saarbrücken und Frankfurt gehören dazu, Einzelfreigabe meist in 14 Kalendertagen (NfL 2026-1-3960, drohnen.de).
* **Kitzrettung:** Förderung 2026 mit 3.000 Euro Festbetrag, 2,1 Millionen Euro, Frist 30.06.2026 (BLE). Allgemeinverfügung des Bundesverkehrsministeriums zur Wildtierrettung gültig ab 20.11.2024 (dipul).
* **Gerichte:** AG München 05.01.2026, 222 C 2/26 (rechtskräftig). BGH 27.03.2026, V ZR 7/25 (keine Pflicht zu Vergleichsangeboten). BGH 23.10.2024, I ZR 67/23 aus der Recherche übernommen.
* **Datenschutz:** Orientierungshilfe Videoüberwachung der DSK, Stand 17.07.2020, Abschnitte 5.4, 5.1.1, 5.1.4 tragen die Sätze zur Baustelle. Aufsichtsbehörde Saarland mit Anschrift Fritz-Dobisch-Straße 12 stimmt. § 5 DDG und § 25 TDDDG sind die aktuellen Bezeichnungen.
* **Weitere:** Landesjagdgesetz Rheinland-Pfalz vom 09.07.2025 gilt ab 01.04.2027. Eigentumsquote Saarland 59,7 %, Rheinland-Pfalz 50,9 % (Destatis 2022). BG BAU fördert C1 und C2 Drohnen seit 01.07.2026. VdS 3145 Ausgabe 2025-06 existiert. DGUV Vorschrift 38: Absturzsicherung ab mehr als 2 m. Normen: Die Website nennt richtig IEC TS 62446-3 (eine DIN EN 62446-3 gibt es nicht) und DIN EN ISO 6781-1:2023-11.
* **Referenzen:** Keine Kundennamen, Testimonials, Bewertungen oder Projektzahlen gefunden. Gesucht nach i4e, TSB, Stadt Ottweiler, DEVK, Sonalis und weiteren Agenturkunden: 0 Treffer. Alle Regionsseiten sagen „Referenzen folgen“. Entfernt werden musste nichts.

## (b) Von Joel zu bestätigen

### B1 Rechtsträger und Kontakt (Widerspruch auf der Website)

* `site.config.ts`: `legalName: 'MindWebMedia GbR'`, `legalNote: 'Eine Marke der MindWebMedia GbR'`. Erscheint in der Fußzeile, auf /ueber-uns („{kurzmarke} ist eine Marke der {firma}“), in `llms.txt` („Anbieter: Eine Marke der MindWebMedia GbR“) und als `parentOrganization` in den strukturierten Daten.
* /impressum und /datenschutz: „Westenburger & Weigerding GbR, handelnd unter MINDWEBMEDIA, Ottweilerstraße 18, 66564 Ottweiler“. Eine der beiden Bezeichnungen ist falsch. In `site.config.ts` fehlen Straße und Postleitzahl.
* Telefon 0151 44915708 (überall über `{telefon}`), E-Mail kontakt@turmfalke-drohnenservice.de (Domain nicht registriert).
* /kontakt: „Montag bis Freitag von 8 bis 18 Uhr“, „Rückruf zur Wunschzeit“ (Description, erster Bildschirm, Überschrift des Formulars).

### B2 Nachweise

* „EU Fernpilotenzeugnis A2“ (24 Stellen auf 22 Seiten: Startseite „Geflogen wird mit Zeugnis und Haftpflichtversicherung.“, /technik, alle zehn Regionsseiten, acht Leistungsseiten, /partner, Ratgeber Regeln „Bei {marke} gilt: Geflogen wird mit der DJI Matrice 5T (Klasse C2) und mit EU Fernpilotenzeugnis A2.“).
* „Jeder Flug ist haftpflichtversichert, wie es das Luftverkehrsgesetz vorschreibt.“ (/technik, ähnlich Startseite, /leistungen/pv-thermografie, /leistungen/dachinspektion, /leistungen/drohnenvermessung).
* „Wir sind als Betreiber beim Luftfahrt Bundesamt registriert.“ (/technik).

### B3 Drohne und Technik

* „Geflogen wird mit der DJI Matrice 5T.“ (14 Stellen auf 13 Seiten) und „Die Maschine ist geleast und noch nicht im Einsatz.“ (Startseite, /technik). Beim Livegang anpassen.
* Klasse C2 am gelieferten Gerät prüfen (EU Version mit Klassenkennzeichen C2).
* Die 5T hat keinen mechanischen Verschluss. DJI Terra gleicht das mit einer Korrektur aus, DJIs eigenes Vermessungsmodell ist die Matrice 4E (heliguy, https://www.heliguy.com/blogs/knowledge-base/can-the-dji-matrice-5t-be-used-for-surveying-and-mapping). Die Aussagen „im Bereich weniger Zentimeter“ (/leistungen/3d-modell FAQ, /branchen/dachdecker, /branchen/architekten) erst nach einem Testflug mit Kontrollpunkten bestätigen. Die zitierten Hochschulstudien beziehen sich auf eine Phantom 4 RTK.
* Lizenz DJI Terra, Dienst für RTK Korrekturdaten, Werkzeug des Online Viewers.
* /technik: „Wärmebilder entstehen aus mindestens 10 m Entfernung zum Objekt.“ (abgeleitet aus „Fokus ab 10 m“).

### B4 Serviceversprechen und ein Widerspruch

* „Auf Anfragen, die an einem Werktag bis 15 Uhr eingehen, antworten wir am selben Tag mit Festpreis oder einer Rückfrage.“ (26 Stellen auf 23 Seiten).
* Widerspruch dazu: Ablaufschritt „Sie erhalten den Festpreis: Schriftlich, mit Terminvorschlag.“ mit Dauer „am selben Werktag“ auf /anfrage, /anfrage/danke, Startseite („Wir prüfen Standort und Luftraum und melden uns mit Festpreis und Terminvorschlag.“) und allen Leistungsseiten. Entweder Zusage bestätigen oder überall „oder Rückfrage“ ergänzen.
* „Bericht in 3 Werktagen“ und ähnliche Formulierungen (55 Stellen auf 36 Seiten), „Fotos in 3 Werktagen“ (/leistungen/luftaufnahmen), „innerhalb von 3 Werktagen nach jedem Flug“ (/branchen/bauunternehmen).
* „Sie erhalten den Festpreis schriftlich, bevor wir fliegen.“ (viele Seiten).

### B5 Leistungsinhalte und Arbeitsweise

* /preise „Das ist in jedem Festpreis enthalten: … Zugang zum Online Viewer“. Widerspricht PV Check Privat (Paket nennt keinen Viewer), Wildschaden Doku (Bildbericht als PDF) sowie Fotopaket und Film.
* /leistungen/dachinspektion: „Ja, Sie bekommen alle Bilder des Flugs, nicht nur eine Auswahl.“
* /leistungen/drohnenvermessung: „Die Abweichungen an den Kontrollpunkten stehen in unserem Bericht.“ und Ablauf „Kontrollpunkte am Boden zeigen, wie genau das Ergebnis ist.“
* /leistungen/baudokumentation, /branchen/bauunternehmen: „Die Drohne trifft bei jedem Termin dieselbe Route.“, „10, jedes Mal mit derselben Route“.
* /leistungen/pv-thermografie: „Jedes Haus bekommt seinen eigenen Kurzbericht und seine eigene Rechnung.“, „Wir fliegen alle Dächer an einem sonnigen Vormittag nacheinander.“ Offen: Umkreis „selber Ort“.
* /partner, /branchen/solar: Inbetriebnahme Check „Umfang je Anlage steht im Angebot“, Mindestzahl der Anlagen.
* /leistungen/industrieinspektion: „Wir holen sie vor dem Flug schriftlich ein.“, „Start und Landeplatz sperren wir ab.“, „In explosionsgefährdeten Bereichen … fliegen wir nicht“.
* /branchen/kommunen: „An Schulen und Kitas fliegen wir außerhalb der Betriebszeiten.“
* /leistungen/3d-visualisierung: „In den fertigen Ansichten zeigen wir deshalb keine erkennbaren Personen und keine Kennzeichen.“, „In Befunden und Messwerten setzen wir keine KI ein.“, fünf Ansichten.
* Kitzrettung: „kostenlos, im Ehrenamt, nach Verfügbarkeit“ (mehrere Seiten). In der Anfragestrecke (`src/features/funnel/Funnel.tsx`): „Wir fliegen nach Verfügbarkeit und melden uns zum Mähtermin.“
* Startseite FAQ: „Wir planen Flugweg und Blickwinkel so, dass möglichst nur Ihr Objekt im Bild ist.“ Fester Satz überall: „Nachbargrundstücke überfliegen wir nur mit Zustimmung.“

### B6 Personen und Agentur

* /ueber-uns: Joel „Fliegt, wertet aus und schreibt den Flugbefund. In der Agentur dreht und fotografiert er selbst. Privat ist er Jäger …“, Luca „Klärt mit Ihnen Umfang, Termin und Festpreis und ist Ihr Ansprechpartner für das Partner Abo.“
* „Geflogen wird von Joel Westenburger, der selbst Jäger ist.“ (/leistungen/wild-und-landwirtschaft, /branchen/landwirtschaft-jagd).
* „Film, Foto und 3D Visualisierung entstehen bei uns im eigenen Haus.“ (/ueber-uns), „Aufnahmen vom Boden dreht die Agentur auf Wunsch mit eigenen Kameras dazu.“ (/leistungen/luftaufnahmen).

### B7 Fachlich offen, nicht geändert

* **Ramstein:** /drohnenservice-kaiserslautern nennt nach deutschem Recht nur 100 m um militärische Anlagen. Ob zusätzlich 1,5 km nach § 21h Abs. 3 Nr. 1 gelten (Militärflugplatz als Flugplatz), auf der Karte der dipul prüfen.
* **Betriebsrat:** /leistungen/baudokumentation „Einen Betriebsrat sollten Sie vorab einbinden.“ Die Orientierungshilfe sagt, er ist vor Einführung zu beteiligen (§ 87 Abs. 1 Nr. 6 BetrVG). Anwaltlich klären, ob „müssen“ richtig ist.
* **Wärmebild Grenzwert:** /ratgeber/waermebildkamera-leihen-oder-beauftragen „mindestens 15 Kelvin“, alle anderen Seiten „mindestens 10 Kelvin, besser 15 Kelvin“. Beides hat eine Quelle, für Leser wirkt es widersprüchlich.
* **Kitzrettung Linktext:** Im Ratgeber Kitzrettung steht im Kasten „Fläche und Mahdtermin melden“ der Link „[Preis berechnen]“, daneben der Button „Kitzrettung anfragen“ (OFFENE_PUNKTE 2.11).
* **Wald Rheinland-Pfalz:** „Rund 41 % der Landesfläche sind Wald“ passt zur Flächenstatistik, Landesforsten nennt nach der Bundeswaldinventur 2022 43 %. Quelle nennen.
* **Nicht erneut geprüft (Recherche der Copy Agenten mit Quelle):** Wildschadenfrist Saarland zwei Wochen (§ 66 DV-SJG), Marktpreise (reduco.ai, photovoltaik.info, drohnen.de, Wienerberger, Verbraucherzentrale), DGUV Unfallzahlen, Homburg 43 % Wald, 19 Naturschutzgebiete im Landkreis St. Wendel, Baumholder 11.600 Hektar, acht Naturschutzgebiete in Mainz, Gebäudeeinmessung „spätestens 1 Monat nach Fertigstellung des Rohbaus“. Einwohnerzahlen Saarbrücken, Homburg, Kaiserslautern und Mainz passen zur Fortschreibung 2025.
* **Zonen:** Saarlouis 41 bis 49 km fest als erste Zone, Karte nach Luftlinie gegen Texte nach Straße (OFFENE_PUNKTE 2.4).
* **Wiedervorlagen:** Meldefrist Rheinland-Pfalz zum 01.04.2027 auf zwei Wochen umstellen. Förderung Kitzrettung 2027 im März 2027 prüfen.

## (c) Rechtsseiten: was fehlt

### Impressum (/impressum)

* Rechtsträger klären (B1). Ist die GbR im Gesellschaftsregister eingetragen (eGbR), gehören Zusatz, Registergericht und Registernummer dazu (§ 5 Abs. 1 Nr. 4 DDG).
* Platzhalter „[Umsatzsteuer Identifikationsnummer nach § 27a Umsatzsteuergesetz eintragen, falls vorhanden.]“, gegebenenfalls Wirtschafts Identifikationsnummer.
* Platzhalter „[Name und Anschrift der verantwortlichen Person nach § 18 Abs. 2 MStV eintragen …]“.
* Platzhalter „[Angaben zur Haftpflichtversicherung eintragen, falls rechtlich erforderlich …]“. Nach der Dienstleistungs Informationspflichten Verordnung klären.
* Platzhalter „[Bildnachweise vor dem Livegang eintragen.]“ (KI Bilder, Renderings).
* Hinweiskasten „Entwurf, vor Livegang rechtlich prüfen“ erst nach der Prüfung entfernen.
* Der Satz zur Verbraucherstreitbeilegung ist vorhanden. Ein Link zur EU Plattform für Online Streitbeilegung ist nach unserem Stand nicht mehr nötig (Plattform seit 20.07.2025 eingestellt), anwaltlich bestätigen lassen.

### Datenschutz (/datenschutz)

* Platzhalter: Hosting Anbieter mit Anschrift, Vertrag zur Auftragsverarbeitung, Speicherdauer der Serverprotokolle, Übermittlung in Drittländer (falls der Anbieter außerhalb der EU verarbeitet).
* Platzhalter: Dienst für den Formularversand. `forms.endpoint` ist `null`, die Seite /anfrage/danke sagt trotzdem „Ihre Anfrage ist angekommen“.
* Platzhalter: Speicherdauer für Anfrage und Rückruf, Abgleich mit den Feldern des fertigen Formulars.
* Platzhalter: Pflicht zur Benennung eines Datenschutzbeauftragten, Einordnung des Eintrags „preisanzeige“ nach § 25 TDDDG, Satz „Cookies setzt die Website nicht“ mit Hosting abgleichen.
* Es fehlen außerdem: Hinweis, ob die Angaben für die Anfrage erforderlich sind (Art. 13 Abs. 2 Buchst. e DSGVO), Empfänger der Daten. Außerhalb der Website: Informationen für Personen, die bei Flügen erfasst werden (Art. 13 und 14 DSGVO, zum Beispiel als Aushang oder Infoblatt).
* Hinweiskasten „Entwurf“ erst nach der Prüfung entfernen.

### AGB und Verträge

* Es gibt keine AGB. Die Seiten verweisen für Laufzeit, Kündigung, Wetterverschiebung, Nutzungsrechte und Abo Regeln auf „das Angebot“. Musterangebot oder AGB anwaltlich erstellen lassen.
* Für Privatkunden, die per E-Mail oder Telefon beauftragen, ist eine Widerrufsbelehrung im Angebot zu prüfen (Fernabsatz).
* Preisangabe für Privatkunden: Seiten starten netto mit Umschalter (§ 3 PAngV, OFFENE_PUNKTE 1.7).
