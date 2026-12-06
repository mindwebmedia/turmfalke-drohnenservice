# FAKTEN_OFFEN Branchen (Copy Agent „Branchen“, Stand 03.12.2026)

Annahmen in `site/content/pages/branchen.json` und den zehn Seiten unter `site/content/pages/branchen/`, die Joel vor dem Livegang bestätigen muss. Ergänzt `FAKTEN_OFFEN.md`. Zentrale Punkte (Z01 bis Z25: Name, Preise mit Stern, Serviceversprechen, Wetter, fester Satz zum Datenschutz, Inhalt der Pakete, Drohne und Zeugnis) stehen dort und werden hier nicht wiederholt. Nichts davon ist geprüft oder zugesagt. Quellen: `research-branchen.md`.

Format wie in der Hauptdatei: `| Seite | Feld | Annahme | Wer bestätigt |`.

## A. Korrekturen an zentralen Fakten (bitte zuerst lesen)

| Seite | Feld | Annahme | Wer bestätigt |
|---|---|---|---|
| alle, Leitfaden F50 | /branchen/landwirtschaft-jagd: problem Punkt 1, richText „rechenbeispiel“, faq Frage 1 | Die Meldefrist für Wildschaden ist nicht überall 1 Woche. Saarland: 2 Wochen ab Kenntnis (§ 66 Abs. 1 DV-SJG). Rheinland-Pfalz: 1 Woche, ab 01.04.2027 2 Wochen (Landesjagdgesetz vom 09.07.2025). Die Seite nennt beide Fristen mit „Stand der Fristen: Dezember 2026“. F50 im Leitfaden, die Leistungsseite Wild und Landwirtschaft und der Ratgeber zur Kitzrettung sollten dagegen geprüft werden. Zum 01.04.2027 muss der Text angepasst werden. | Lead Copy, Joel |
| alle, Leitfaden F38 | /branchen/kommunen: process „ablauf“ Schritt 2 | F38 nennt 100 m Abstand zu „Behörden“. § 21h Abs. 3 Nr. 4 Luftverkehrs Ordnung meint nur Verfassungsorgane, oberste und obere Behörden von Bund und Ländern, diplomatische Vertretungen sowie Polizei und Sicherheitsbehörden. Rathäuser und Schulen fallen nicht darunter. Die Seite nennt deshalb nur Polizei und Krankenhäuser (Nr. 10). F38 und andere Seiten mit dem Wort „Behörden“ prüfen. | Lead Copy |
| alle, Leitfaden Abschnitt 3 | /branchen/versicherungen: hero.sub, seo.description, teaser, faq Frage 1 | Der Nutzensatz im Leitfaden lautet „Bilddaten mit Datum, Lage und Maßstab“. Einen Maßstab haben nur Orthofoto und 3D Modell (Paket Aufmaß und 3D Modell), nicht die Zoomaufnahmen des Dach und Fassaden Checks. Die Seite schreibt „mit Datum und Lage“ und führt das Aufmaß als eigenen Posten. Falls jeder Flugbefund maßstäbliche Bilder enthalten soll, Text wieder angleichen. | Joel, Lead Copy |
| /branchen/hausverwaltung | seo.title, seo.description, richText „rechenbeispiel“ Absatz | Eine Gemeinschaft der Wohnungseigentümer kann rechtlich wie ein Verbraucher zu behandeln sein. Dann wäre der Gesamtpreis inklusive USt zu nennen (siehe Z15). Deshalb steht kein Preis in Title und Description, und unter dem Rechenbeispiel steht ein Hinweis auf den Umschalter. Rechtlich nicht geprüft. | Joel, Anwalt |

## B. Alle Branchenseiten

| Seite | Feld | Annahme | Wer bestätigt |
|---|---|---|---|
| /branchen/* | hero.priceFrom | Einstiegspreis im ersten Bildschirm: Solar `pv-check-gewerbe`, Dachdecker `dach-check`, Bauunternehmen `baustellen-abo-monatlich`, Architekten `aufmass-3d`, Hausverwaltung `dach-check`, Industrie `industrie-einsatz` (Vorschlagspreis), Landwirtschaft und Jagd `wildschaden-doku`, Kommunen `dach-check`, Versicherungen `dach-check`, Energieberater `waerme-check`. | Joel |
| /branchen/* | richText „rechenbeispiel“ | Objekte und Größen sind als Beispiel gekennzeichnet. Es gibt keine Summe, weil Preise dem Umschalter folgen. Der Rechenweg folgt `site.config.ts` (100 kWp, 500 m² und 1 Hektar im Paket). Die Mengen darüber stehen fest im Text: 150 kWp (Solar), 300 m² (Hausverwaltung), 2.500 m² (Industrie), 700 m² (Kommunen). Ändern sich die Mengen im Paket, müssen diese Zahlen von Hand angepasst werden. | Joel, Architekt |
| /branchen/* | richText „rechenbeispiel“, Zeilen „Festpreis“ und „Flugbefund“ | Die Versprechen aus Leitfaden 5.3 (Z07, Z08) werden auf diese Fälle angewandt: jeder Flug im Baustellen Abo, Bildbericht der Wildschaden Doku, Dach und Fassaden Check mit Zuschlag bis 3.000 m² Dachfläche, zwei Gebäude an einem Tag (Kommunen). | Joel |
| /branchen/* | process „ablauf“ | Folgeflüge sind eigene Einsätze zum Preis des Pakets: Flug zur Abnahme und jährlicher Flug für Wartungsverträge (Dachdecker), jährlicher Flug (Hausverwaltung, Kommunen), Flug vor Wartung, Übergabe oder Reklamation (Solar), zweiter Flug nach der Sanierung (Energieberater), Flug vor Baubeginn (Bauunternehmen). Die Seiten nennen dafür keinen Sonderpreis. | Joel |
| /branchen/dachdecker, /branchen/versicherungen | faq Frage 5 (Dachdecker), richText Zeile „Flug“ (Versicherungen) | „Bei starkem Wind fliegen wir nicht.“ Eine Windgrenze ist nicht festgelegt. Kein Flugtermin wird zugesagt. | Joel |
| /branchen/architekten, /branchen/industrie | faq Frage 5 (Architekten), faq Frage 1 (Industrie) | Abstände zu Unbeteiligten (mindestens 30 m, im Langsamflug mindestens 5 m) gelten für Klasse C2 in der Unterkategorie A2. Setzt Z10 und Z13 voraus. | Joel |
| /branchen | richText „wegweiser“ | Die Spalte „Passendes Paket“ ist eine redaktionelle Zuordnung je Branche. Sie sagt nichts über Nachfrage. | Joel |
| /branchen | cta Abschlussblock | „Ihre Branche steht nicht in der Liste?“: Anfragen aus anderen Branchen werden angenommen und beantwortet. | Joel |

## C. Je Seite

| Seite | Feld | Annahme | Wer bestätigt |
|---|---|---|---|
| /branchen/solar | useCases Karte 2 „Sichtkontrolle nach Sturm“ | Zoomaufnahmen von Modulen, Halterungen und Dach laufen als Dachinspektion (Dach und Fassaden Check). Ob das Paket PV Flächen einschließt, ist nicht festgelegt. | Joel |
| /branchen/solar, /branchen/dachdecker, /branchen/hausverwaltung | cta „partner“ | Der Hinweis nennt nur Inhalte der Seite /partner (2 oder 4 Einsätze, Flugbefund und kurzer Film je Einsatz). Zusatz bei der Hausverwaltung: Die Verwaltung verteilt die Einsätze frei auf ihre Objekte („jedes Objekt Ihres Bestands kommt planbar an die Reihe“). | Joel, Luca |
| /branchen/dachdecker | richText Zeile „Ihr Aufwand“, faq Frage 3 | Der Betrieb nennt die Adresse und holt die Zustimmung des Eigentümers ein. Wer die Zustimmung einholt und in welcher Form, ist nicht festgelegt. | Joel |
| /branchen/dachdecker | useCases Karte 4 | Der Betrieb darf den Link zum Online Viewer an seinen Kunden weitergeben. | Joel |
| /branchen/bauunternehmen | hero.bullets, process Schritt 2, richText Zeile „Flüge“ | Jeden Monat wird dieselbe Flugroute geflogen (gespeicherte Route), damit die Bilder vergleichbar sind. | Joel |
| /branchen/bauunternehmen | richText Zeile „Laufzeit“ | „Nach Ihrer Bauzeit, sie steht im Angebot.“ Mindestlaufzeit und Kündigung des Baustellen Abos sind nicht festgelegt. | Joel |
| /branchen/bauunternehmen | faq Frage 4 | Der Flugtermin wird mit der Bauleitung so gelegt, dass möglichst wenige Personen im Bild sind. Geht über den festen Satz Z21 hinaus. | Joel |
| /branchen/bauunternehmen | process Schritt 4, useCases Karte 5 | Bilder und Film aus dem Abo dürfen an Käufer und Bank weitergegeben werden (Nutzungsrechte nicht festgelegt). | Joel |
| /branchen/architekten | faq Frage 3 | Das Dateiformat wird vor dem Flug geklärt und im Festpreis genannt. Exportformate sind nicht festgelegt (Leitfaden F25 erlaubt nur Punktwolke, Orthofoto, Mesh). | Joel |
| /branchen/architekten | faq Frage 1 | „Kontrollpunkte zeigen, welche Genauigkeit erreicht wurde“ ist eine allgemeine Aussage (F22). Ob bei jedem Auftrag Kontrollpunkte gemessen werden, ist offen. | Joel |
| /branchen/hausverwaltung | faq Frage 4 | Für Anlagen mit mehreren Gebäuden gibt es einen Festpreis für die ganze Anlage. Eine Preisregel dafür fehlt (das Paket gilt je Gebäude). | Joel |
| /branchen/hausverwaltung | richText Zeile „Ihr Aufwand“, faq Frage 3 | Die Verwaltung informiert die Bewohner vorab, zum Beispiel per Aushang. Ob jeder Bewohner einzeln zustimmen muss, ist rechtlich offen (so steht es auch auf der Seite). | Joel, Anwalt |
| /branchen/hausverwaltung | faq Frage 1 | „Bericht, der nicht von dem Betrieb stammt, der später das Angebot schreibt.“ Gilt nur, solange wir selbst keine Dacharbeiten ausführen oder vermitteln. | Joel |
| /branchen/industrie | faq Frage 2 | In explosionsgefährdeten Bereichen wird nicht geflogen. Ob die Drohne dafür zugelassen ist, wurde nicht geprüft. | Joel |
| /branchen/industrie | faq Frage 3 | Vor dem Flug wird schriftlich festgelegt, was im Bild sein darf, wer die Daten erhält und wie lange sie gespeichert werden. Der Kunde kann eine Vereinbarung zur Vertraulichkeit vorgeben. Geht über den festen Satz Z21 hinaus. | Joel |
| /branchen/industrie | process Schritte 2 und 3, faq Fragen 1 und 5 | Die Regeln des Werks für Fremdfirmen werden eingehalten (Unterweisung, Erlaubnisschein, Schutzausrüstung, Werkschutz). Die Zeit dafür ist im Festpreis. Beschäftigte im Flugbereich werden eingewiesen, oder der Bereich bleibt frei. | Joel |
| /branchen/industrie | richText Zeilen „Dach“ und „Anlagen“ | Hallendächer laufen als Dach und Fassaden Check mit Zuschlag je m², Anlagen als Industrieinspektion. Die Grenze zwischen beiden Paketen ist nicht festgelegt. | Joel |
| /branchen/landwirtschaft-jagd | faq Frage 5 | „Geflogen wird von Joel Westenburger, der selbst Jäger ist.“ Persönliche Angabe (Z19), laut Briefing erlaubt. | Joel |
| /branchen/landwirtschaft-jagd | faq Frage 5 | Wild aufspüren, um es zu bejagen, wird nicht angeboten. | Joel |
| /branchen/landwirtschaft-jagd | cta Abschlussblock, process Schritt 4 | Kitzrettung wird per Telefon oder Rückruf angefragt, nicht über den Rechner. Ohne Zustimmung des Jagdpächters wird nicht geflogen. | Joel |
| /branchen/landwirtschaft-jagd | faq Frage 3 | „Rechnen Sie damit, dass Sie diese Kosten selbst tragen.“ Stützt sich auf den Leitfaden eines Landkreises (Auflage 2015): Eigene Kosten sind im Vorverfahren nicht erstattungsfähig. | Joel |
| /branchen/kommunen | process Schritt 2, faq Frage 2 | An Schulen und Kitas wird außerhalb der Betriebszeiten geflogen. | Joel |
| /branchen/kommunen | process Schritt 1, faq Frage 1 | Kommunen erhalten ein schriftliches Angebot mit Festpreis und Beschreibung der Leistung. Die Seite macht keine Aussage zum Vergaberecht. | Joel |
| /branchen/kommunen | faq Frage 4, richText Zeilen „Anfahrt“ und „Flugbefund“ | Mehrere nahe Objekte werden an einem Tag geflogen, mit einem Festpreis für alle und einer Anfahrt. Jedes Gebäude bekommt einen eigenen Flugbefund. | Joel |
| /branchen/kommunen | faq Frage 5 | Überwachung wird zurzeit nicht angeboten (Briefing: Seite für Sicherheit und Überwachung kommt später). Luftaufnahmen für die Öffentlichkeitsarbeit nur ohne Überflug von Menschenansammlungen. | Joel |
| /branchen/versicherungen | useCases Karte 1, hero.bullets | Jede Aufnahme trägt Datum und Position. | Joel |
| /branchen/versicherungen | process Schritt 2 | Es wird das ganze Dach aufgenommen, nicht nur die Schadenstelle. | Joel |
| /branchen/versicherungen | faq Frage 4 | Die Originalbilder mit Aufnahmezeit und Position werden auf Wunsch mitgeliefert. Als Ergebnis des Pakets sind sie nicht festgelegt. | Joel |
| /branchen/versicherungen | process Schritt 1, faq Frage 2 | Auftraggeber ist, wer den Festpreis bestätigt, und er erhält die Daten. Die Zustimmung zum Flug gibt der Eigentümer, am einfachsten der Versicherungsnehmer. | Joel |
| /branchen/versicherungen | faq Frage 3 | „Sinnvoll sind Einsätze bis etwa 2 Stunden Fahrt“ (Briefing). Die Preisliste nennt die Anfahrt nur bis 150 km. | Joel |
| /branchen/energieberater | faq Frage 3 | Der Flugbefund zum Wärme Check nennt Außentemperatur, Wetter und Uhrzeit und zeigt zu jedem Wärmebild ein Foto derselben Stelle. | Joel |
| /branchen/energieberater | faq Frage 3 | „Wir sind keine zertifizierten Thermografen.“ Folgt aus dem Briefing (keine Zertifikate). Kommt eine Zertifizierung dazu, Antwort neu schreiben. | Joel |
| /branchen/energieberater | useCases Karte 2, richText Zeile „Dachflächen“ | Dachflächen und Gebäudehöhen lassen sich im Online Viewer nachmessen. Fassadenflächen nennt die Seite bewusst nicht, weil Wände aus der Luft schlechter abgebildet werden. | Joel |
| /branchen/energieberater | process Schritt 2, faq Frage 5 | Geflogen wird früh morgens vor Sonnenaufgang (F13). Ob Flüge bei Dunkelheit mit der Drohne und den Regeln möglich sind, wurde nicht geprüft. Der Kunde hält mehrere Morgen frei. | Joel |
