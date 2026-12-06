# Recherche Leistungen A (Stand 03.12.2026)

Copy Agent „Leistungen A“. Grundlage für die Seiten PV Thermografie, Dachinspektion, Gebäudethermografie, Drohnenvermessung und 3D Modell. Ergänzt `research-lead.md` (dort Teil D) und die Faktenliste in `voice-guide.md` Abschnitt 13. Alle Quellen wurden am 03.12.2026 gelesen. Aussagen stehen in eigenen Worten.

Kennzeichnung: **[B]** belegt (Norm, Gesetz, Behörde, Unfallversicherung, Studie). **[F]** Fachmedium oder Verband. **[H]** Herstellerangabe. **[A]** Angabe eines Anbieters oder Portals, nicht unabhängig geprüft. **[E]** eigene Folgerung.

Grenze der Recherche: Das gemeinsame Suchkontingent war am Ende aufgebraucht. Für Gerüstkosten und Kosten einer Begehung durch den Dachdecker liegen deshalb nur Portalangaben vor (Abschnitt 2.4). Sie stehen nicht auf den Seiten.

Grundsatz für die Seiten (Leitfaden Abschnitt 7 und 12): Fremde Preise und Euro Vergleiche mit Gerüst oder Hubsteiger stehen nicht auf Leistungsseiten. Sie sind hier für die Ratgeber gesammelt. Die Vergleichstabellen der Seiten enthalten nur Zeilen, die sich belegen lassen.

---

## 1. PV Thermografie

### 1.1 Ablauf und Voraussetzungen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| P1 | Gemessen wird an der laufenden Anlage im Freien. Der Bericht der Internationalen Energieagentur nennt als gute Bedingungen: Einstrahlung über 600 W/m², keine Wolken, wenig Wind, stabile Umgebungstemperatur. Nach einer Änderung braucht ein Modul 5 bis 15 Minuten, bis sich seine Temperatur eingestellt hat. | B | https://iea-pvps.org/wp-content/uploads/2020/01/Review_on_IR_and_EL_Imaging_for_PV_Field_Applications_by_Task_13.pdf (Seiten 8, 9, 28, 32, 34) |
| P2 | Dieselbe Quelle empfiehlt etwa 5 × 5 Bildpunkte je Zelle. Bei Zellen mit 160 mm Kantenlänge sind das rund 3 cm je Bildpunkt. | B | wie P1 (Seite 33) |
| P3 | Fachquellen nennen ähnliche Schwellen. Testo: über 500 W/m², ideal über 700 W/m², klarer Himmel, möglichst windstill, Blickwinkel zwischen 5 und 60 Grad, nicht senkrecht auf das Modul (Eigenreflexion). Bei zu wenig Einstrahlung können Auffälligkeiten unentdeckt bleiben. | F, H | https://static.testo.com/image/upload/v1710332740/HQ/pv-inspection-2024-checklist-de.pdf |
| P4 | Weitere Bedingungen, die Fachseiten aus IEC TS 62446-3 ableiten: Bewölkung höchstens 2 Achtel, keine ziehenden Wolken, Betrieb im Arbeitspunkt ohne Abregelung. Abgeregelte Anlagen zeigen Auffälligkeiten schwächer. | A | https://www.oekovolt.com/ratgeber/pv-thermografie-drohne und https://mapperx.com/de/iec-62446-3/ |
| P5 | Zur Windgrenze gibt es zwei Lesarten: 28 km/h (Vortrag der IEA, im Leitfaden als F02 gesetzt) und 4 m/s (mehrere Anbieterseiten). 28 km/h entspricht der Obergrenze von Windstärke 4. Die Seite nutzt den Wert des Leitfadens. | E | Leitfaden F02, https://www.solarthermografie.de/thermografie-inspektion/ |
| P6 | Ein Standardflug über eine Dachanlage dauert laut einem Anbieter im Interview etwa 20 Minuten. Ein anderer Betrieb überflog eine Dachanlage mit 100 kW in wenigen Minuten. Beides sind Einzelangaben, keine Zusage für uns. | F | https://www.topagrar.com/energie/news/mit-der-drohne-erkennen-wir-frueh-viele-fehler-bei-photovoltaikanlagen-20001824.html und https://www.topagrar.com/energie/news/pv-anlage-warten-thermografie-erkennt-brandrisiken-und-ertragsverluste-20028180.html |

### 1.2 Fehlerbilder

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| P7 | Fehlerbilder nach Testo: Teil einer Zelle wärmer (Zellbruch). Zufällig verteilte, deutlich wärmere Zellen (ganzes Modul im Kurzschluss, zum Beispiel falsch verschaltet). Zeilenweise Erwärmung eines Zellstrangs (kurzgeschlossener Strang, oft Bypassdiode). Gleichmäßig wärmeres Modul (Leerlauf, nicht angeschlossen). Einzelne warme Zelle (Abschattung oder defekte Zelle, muss kein Fehler sein). Deckt sich mit F05 im Leitfaden. | F, H | wie P3 |
| P8 | Der IEA Bericht nennt zusätzlich: überhitzte Bypassdioden, warme Verbindungen in Anschlusskästen, Sicherungen und Steckern, wärmere Zellen am unteren Rahmen bei PID. | B | wie P1 (Seiten 36 bis 44) |
| P9 | Im Praxisbericht nennt ein Installateur als häufige Ursachen: fehlerhafte Anschlussdosen, Schmutz, Haarrisse, Stringausfälle, Diodenfehler. | F | https://www.topagrar.com/energie/news/pv-anlage-warten-thermografie-erkennt-brandrisiken-und-ertragsverluste-20028180.html (13.08.2026) |

### 1.3 Grenzen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| P10 | Nicht jeder Fehler erhöht die Temperatur. Thermografie allein findet deshalb nicht alle Fehlerarten. Die Auswertung aus der Luft gilt als qualitativ. Wie viel Ertrag ein Befund kostet, lässt sich aus dem Wärmebild nicht allgemein ableiten. Spiegelungen, Kühlung durch Wind und natürliche Temperaturverläufe am Modul können zu Fehldeutungen führen. | B | wie P1 (Seiten 10, 19, 22, 31, 49) |
| P11 | Haarrisse ohne Einfluss auf den Stromfluss bleiben im Wärmebild unsichtbar (dafür gibt es die Elektrolumineszenz). Gleichmäßige Alterung aller Module erzeugt keine Unterschiede. Isolationsfehler findet nur die elektrische Messung. Verteiler, Wechselrichter und Stecker prüft man mit der Handkamera. | A | https://www.oekovolt.com/ratgeber/pv-thermografie-drohne |
| P12 | Thermografie ist kein Allheilmittel. Sie ergänzt die Sichtkontrolle des Betreibers und die Messungen des Fachbetriebs. Empfohlen wird die Prüfung durch den Fachbetrieb alle 2 bis 4 Jahre, außerdem nach der Inbetriebnahme, vor Ablauf der Gewährleistung und zum Ende der Vergütung. | F | wie P9 |
| P13 | Die Versicherer (GDV) haben mit VdS 3145 einen eigenen Leitfaden zu PV Anlagen. Ein Fachbeitrag aus der Versicherungswirtschaft nennt als Maßnahmen eine jährliche Thermografie und mindestens alle vier Jahre eine messtechnische Prüfung. Nur Fundstelle im Suchergebnis, Volltext nicht gelesen. Nicht auf der Seite verwendet. | ungeprüft | https://shop.vds.de/download/vds-3145 und https://www.schadenprisma.de/wp-content/uploads/pdf/1/sp_1_2024_art1.pdf |

### 1.4 Herkömmlicher Weg und Kosten

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| P14 | Zeitvergleich für 4 MWp unter idealen Bedingungen: 15 bis 20 Stunden mit der Handkamera, 5 bis 10 Stunden mit der Drohne. Netto fliegt eine Drohne 2 bis 3 MWp je Stunde. | B | wie P1 (Seiten 12 und 32) |
| P15 | Die Handkamera braucht Zugang zum Dach samt Absturzsicherung. Die Drohne braucht ihn nicht. | A, B | https://www.oekovolt.com/ratgeber/pv-thermografie-drohne, DGUV Vorschrift 38 (siehe D1 in Abschnitt 2) |
| P16 | Preise am Markt für die Prüfung per Drohne: etwa 700 Euro je Analyse (Interview mit einem Anbieter). 250 bis 500 Euro für eine Anlage auf einem Einfamilienhaus (Portal). Ab 179 Euro netto für Dachanlagen bis 30 kWp und 1.500 bis 2.000 Euro netto für 500 kWp Freifläche (Anbieter in Hamburg). 119 Euro je Auswertung bis 100 kWp, wenn der Kunde selbst fliegt und nur die Software auswertet (Anbieter in Dresden). | A | https://www.topagrar.com/energie/news/mit-der-drohne-erkennen-wir-frueh-viele-fehler-bei-photovoltaikanlagen-20001824.html, https://www.photovoltaik.info/thermografie-pv-anlagen-fehler-erkennen/, https://www.solarthermografie.de/thermografie-inspektion/, https://skymodel.de/pv-thermografie/ |
| P17 | Für die Prüfung mit Handkamera und Hubsteiger wurde kein belastbarer Preis gefunden. | offen | |

### 1.5 Wettbewerb: Aufbau der Seiten

| Anbieter | Aufbau | Stärke | Schwäche |
|---|---|---|---|
| solarthermografie.de (Hamburg) | Leistung, drei Pakete, Messbedingungen und Ablauf, Defekttypen, wann sinnvoll, Normen, Kosten, Fragen | Preisrechner, Bericht in 5 Werktagen, Fehlerbilder erklärt | Verspricht Anerkennung durch Versicherer und Gerichte, widersprüchliche Angaben zur Anlagengröße |
| skymodel.de (Dresden) | Warum, Wirtschaftlichkeit, Ablauf, Bericht mit vier Schweregraden, Fehlerbilder, Preise, Fragen | Beispielbericht mit Zahlen, Schweregrade, Preis auf der Seite | Kunde fliegt selbst, Ertragsverlust in Euro aus Fremdstudien hochgerechnet |
| oekovolt.com (Ratgeber, Österreich) | Kurzfassung, was findet Thermografie, Anforderungen, Drohne gegen Handkamera, Regeln, Ablauf, guter Bericht, Grenzen, Fragen, Quellen | Ehrliche Grenzen, Vergleichstabelle, Quellenliste | Kein Preis, österreichisches Recht |
| TÜV Rheinland | Leistungsübersicht mit Nutzen | Vertrauen durch Marke | Keine Preise, kein Ablauf, viel Werbesprache |

Was wir klarer machen: Preis und Umfang im ersten Bildschirm. Drei feste Stufen statt Schweregraden nach Temperatur. Bedingungen mit Zahl und Herkunft. Eine Vergleichstabelle, die auch zeigt, was die Handkamera besser kann. Kein Versprechen zu Ertrag, Gewährleistung oder Anerkennung.

---

## 2. Dachinspektion

### 2.1 Was geprüft wird

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| D1 | Die Unfallverhütungsvorschrift Bauarbeiten (DGUV Vorschrift 38, § 9) verlangt Schutzvorrichtungen gegen Absturz an Arbeitsplätzen ab mehr als 2,00 m Absturzhöhe. Ausnahme: Dächer bis 22,5 Grad Neigung und höchstens 50 m² Grundfläche bis 3,00 m, wenn besonders unterwiesene Fachkräfte arbeiten. Gehen Schutzvorrichtungen nicht, folgen Auffangeinrichtungen und zuletzt persönliche Schutzausrüstung. Die DGUV Information 201-056 behandelt den Schutz bei Begehungen von Dächern. | B | https://vorschriften.bgn-branchenwissen.de/daten/dguv/101_038/9.htm und https://www.baunetzwissen.de/flachdach/tipps/planungshilfen/schutzmassnahmen-gegen-absturz-auf-daechern-10170238 |
| D2 | Prüfpunkte einer Steildachinspektion (Checkliste einer Fachzeitschrift): Eindeckung (beschädigte Deckbaustoffe, Formziegel, Frostschäden, gelöste Teile), Entwässerung (Rinnen, Fallrohre, Pfützen), An und Abschlüsse (Anschlussprofile, Fugenkitt, Vermörtelung), Dachbauteile (First, Ortgang, Kehle, Grat, Dachfenster, Gauben, Solaranlagen), Sicherheit (Blitzschutz, Tritte, Schneefang), Verkehrssicherheit. | F | https://www.dach-holzbau.de/download/599587/Checkliste_Steildachinspektion.pdf |
| D3 | Der DachCheck ist vom Zentralverband des Deutschen Dachdeckerhandwerks autorisiert und wird von Innungsbetrieben angeboten. Er umfasst Begehung und Sichtprüfung der Dachfläche, Funktionsteile, Entwässerung, Anschlüsse und Fugen, Befestigung der Ziegel und Klammern auf Sturmsicherheit, Kaminköpfe, Durchdringungen. Am Ende steht ein Protokoll. Beim DachCheck Plus sind bestimmte Sofortreparaturen enthalten, als Beispiel wird einmal im Jahr genannt. Die Broschüre verweist darauf, dass Versicherungsschutz bei fehlender Wartung ganz oder teilweise entfallen kann. | F | https://www.dachdeckerinsachsen.de/media/modelfield_files/dokumente/dokument/datei/12_DachCheck_Wartung.pdf |
| D4 | Für das Aufmaß per Drohne gibt es eine eigene DIN SPEC (5452-5:2021-11, „Digitales Dachaufmaß per Drohne“). Nur das Inhaltsverzeichnis ist frei lesbar. Auf den Seiten nicht genannt. | B | https://www.din.de/en/wdc-beuth:din21:345202478 |

### 2.2 Voraussetzungen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| D5 | Geflogen wird bei trockenem Wetter und wenig Wind. Wettbewerber verschieben bei ungeeignetem Wetter ohne Kosten. Ob das bei uns so ist, ist offen (Z20). | A | https://drohnenflug-sued.de/drohnen-dienstleistungen/dachinspektion-drohne/ und https://bildflug.de/dachinspektion |
| D6 | Über Wohngrundstücken braucht es die ausdrückliche Zustimmung des Eigentümers oder Nutzungsberechtigten. Abstand zu Unbeteiligten in der Unterkategorie A2: 30 m, im Langsamflug 5 m. | B | Leitfaden F32 und F36 |

### 2.3 Grenzen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| D7 | Die Drohne sieht nur, was von außen sichtbar ist. Unterdeckung, Lattung, Dachstuhl, Holzfeuchte, Dämmung und die Befestigung der Deckung bleiben verborgen. Sie ersetzt weder die Begehung durch den Dachdecker noch ein Gutachten. So sagen es auch die sorgfältigeren Wettbewerber. | A, E | https://bildflug.de/dachinspektion und https://drohnenflug-sued.de/drohnen-dienstleistungen/dachinspektion-drohne/ |
| D8 | Ein Wärmebild am Dach braucht eigene Bedingungen und oft einen eigenen Termin. Ein Wettbewerber nimmt es deshalb ausdrücklich aus dem Grundpreis. Passt zu F12 und F13 im Leitfaden. | A | https://bildflug.de/dachinspektion |

### 2.4 Sturm und Versicherung

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| D9 | Versicherer zahlen bei Sturm erst ab Windstärke 8, also bei mehr als etwa 62 km/h. Die Wohngebäudeversicherung deckt Schäden am Haus, wenn Sturm mitversichert ist. Die Verbraucherzentrale rät: so schnell wie möglich melden, vor dem Aufräumen fotografieren, nur Gefahrenstellen beseitigen. Stand 23.10.2025. | B | https://www.vzhh.de/themen/versicherungen/sturmschaden-wer-zahlt |
| D10 | Haus und Grund nennt dieselbe Schwelle und rät zur Dokumentation beschädigter Dachbereiche mit Fotos. | F | https://www.hausundgrund.de/verein/bremen/aktuelles/topthemen/sturmschaden-am-dach |

### 2.5 Herkömmlicher Weg und Kosten (nur für Ratgeber)

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| D11 | Gerüst: laut einem Preisportal im Schnitt rund 7 Euro je m² Gerüstfläche mit Aufbau, Abbau und vier Wochen Standzeit. Ein Wettbewerber nennt 6 bis 12 Euro je m² und beruft sich auf ein Sanierungsportal. Für ein Einfamilienhaus werden 2.000 bis 3.500 Euro genannt, ohne Quelle. Nicht belastbar. | A | https://expert-zoom.com/de/nachrichten/gerüst-aufstellen-genehmigung-kosten-2026 und https://www.airteam.ai/blog/dachinspektion-und-dachwartung-2025 |
| D12 | Hubsteiger zur Miete, Richtpreise eines Vermieters, netto je Tag: Anhängerbühne 13 m etwa 155 Euro, Arbeitsbühne auf Lkw bis 3,5 t und 20 m etwa 280 Euro, dazu Transport und Maschinenversicherung. | A | https://biberger.de/en/pages/mietkosten |
| D13 | Begehung durch den Dachdecker: ein Wettbewerber nennt 119 bis 313 Euro („Marktdaten“ ohne Quelle) und im Schnitt 216 Euro laut einem Handwerkerportal. Nicht belastbar. | A | https://www.airteam.ai/blog/dachinspektion-und-dachwartung-2025 |
| D14 | Preise für Dachinspektionen per Drohne am Markt: ab etwa 150 bis 300 Euro für ein Einfamilienhaus (mehrere Anbieter), 290 Euro netto je Objekt (Göppingen), 490 Euro für ein Einfamilienhaus (Oberschwaben), 249 Euro inklusive Umsatzsteuer (Zimmerei). Unser Paket kostet 590 Euro netto bis 500 m² Dachfläche und liegt damit für Einfamilienhäuser über dem Markt. Hinweis für Joel, steht in FAKTEN_OFFEN-leistungen-a.md. | A | https://bildflug.de/dachinspektion, https://drohnenflug-sued.de/drohnen-dienstleistungen/dachinspektion-drohne/, https://www.digitalroof.de/leistungen/dachinspektion-drohne, https://erle-drones.de/dach-gebaeudeinspektion, https://ihre-zimmerei.com/iz-check-dachinspektionen/ |

### 2.6 Wettbewerb: Aufbau der Seiten

| Anbieter | Aufbau | Stärke | Schwäche |
|---|---|---|---|
| drohnenflug-sued.de | Überblick, wann es sich lohnt und wann nicht, was geprüft wird, Ablauf, Demo in 3D, Preis, Jahrescheck, Fragen | Preis mit Anfahrtszonen, Musterbericht als PDF, klare Grenzen | Keine Fristen für Bericht |
| bildflug.de | Was passiert, was im Preis ist, was den Preis treibt, wofür die Bilder reichen, was die Drohne nicht ersetzt, Fragen | Sehr ehrlich bei Grenzen und Wetter, netto und brutto genannt | Kein Bericht mit Prioritäten, nur Bilder mit Hinweis |
| digitalroof.de | Drei Schritte, Kosten und Treiber, typische Befunde, Referenzen, Fragen | Befunde nach Bauteil gegliedert, Auswertung durch Dachdeckermeister | Nichts zu Wetter, Regeln, Datenschutz, Grenzen |
| airteam.ai (Ratgeber) | Kostenvergleich, Intervalle, Technik | Viele Zahlen | Zahlen meist ohne Quelle („bis zu 90 % schneller“) |

Was wir klarer machen: Liste der Bauteile, die wir aufnehmen. Bericht mit drei Stufen statt Bildersammlung. Vergleichstabelle, die offen sagt, was nur die Begehung kann (Hand anlegen, unter die Deckung sehen, sofort reparieren). Sturmschaden mit Schwelle der Versicherer und Rat der Verbraucherzentrale. Regeln und Datenschutz als eigene Fragen.

---

## 3. Gebäudethermografie

### 3.1 Ablauf und Voraussetzungen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| G1 | Außenthermografie: Unterschied der Lufttemperatur innen zu außen über 15 Grad, möglichst wenig Schwankung in den 24 Stunden davor, keine Sonne, auch nicht am Vortag, deshalb exakte Messung nur nachts. Wind und Niederschlag beeinflussen das Ergebnis. Thermografie per Drohne liefert keine grundsätzlich anderen Ergebnisse als von Hand, Wettereinflüsse sind aber besonders zu beachten. | B | https://land-oberoesterreich.gv.at/files/publikationen/US_Bauthermografie.pdf (Land Oberösterreich, 09.2022) |
| G2 | Verbraucherzentrale Rheinland-Pfalz: Aufnahme nachts, niedrige Außentemperatur, Haus vorher konstant beheizt, kein Regen. Der Berater sollte das Haus auch von innen ansehen. | B | https://www.vg-asbach.de/klima-umweltschutz/energieberatung-und-energietipps/2024/asbach-240227-ent-experte-oder-buntes-bild-vzrlp.pdf?cid=yg1 (27.02.2024) |
| G3 | Zukunft Altbau über ein Fachportal: nur im Winter, meist November bis Februar. Außentemperatur einstellig oder darunter, über 5 Grad wird es eng. Dunkelheit, typisch 18 bis 22 Uhr oder 5 bis 7 Uhr. 24 Stunden vorher durchgehend auf 20 bis 22 Grad heizen, Nachtabsenkung am Vorabend aus, Fenster und Außentüren geschlossen, Rollläden weder tags noch nachts herunterlassen. Nasse Flächen machen die Bilder unbrauchbar. | F | https://www.energie-fachberater.de/news/roentgenblick-fuers-haus-wann-sich-eine-thermografie-lohnt.php (24.01.2019) |
| G4 | Praxis eines Thermografen: rund 15 Grad Unterschied, mindestens zwölf Stunden nach Sonneneinstrahlung, relative Windstille. | F | https://www.deutsche-handwerks-zeitung.de/?p=87199 |
| G5 | Regionaler Anbieter in Rheinland-Pfalz (Tochter der Pfalzwerke Netz): früh morgens fliegen, weil später die Sonne Gebäude und Umgebung erwärmt. Rund fünf Grad außen gelten dort als ideal. Die Befliegung dient einer ersten Abschätzung, zum Beispiel für kommunale Wärmepläne. | A | https://www.pfalzwerke-netz.de/unternehmen/blog/thermografie-drohne-waermebild-aus-der-Luft_a573661 |

### 3.2 Was die Aufnahme aus der Luft kann und was nicht

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| G6 | Studie des Karlsruher Instituts für Technologie (968 Wärmebilder von vier Wohngebäuden, 18 m hoch, Nacht, klarer Himmel, minus 1 bis 5 Grad außen): Für die qualitative Beurteilung von Dach und Fassade eignen sich Flüge in 22 m über dem Gebäude mit 45 Grad Kamerawinkel. In 42 m Höhe taugt das Bild nur als Überblick, Auffälligkeiten an Fensterrahmen, Fensterbänken und Balkonen sind dann nicht mehr zu unterscheiden. Die meisten Details zeigen Aufnahmen aus 4 bis 15 m Abstand, vom Boden oder mit von Hand gesteuerter Drohne. Kameras am Boden erreichen die Dächer hoher Gebäude nicht und verlieren Detail, wenn sie steil nach oben blicken. In klaren Nächten spiegelt sich der Himmel auf Dachflächen, das senkt den Kontrast in senkrechten Aufnahmen. Fenster spiegeln vor allem bei Aufnahmen von unten. | B | https://publikationen.bibliothek.kit.edu/1000154253/150038188 (Mayer und andere, Remote Sensing 2023) |
| G7 | Außenthermografie allein reicht nicht, um den Wärmeschutz zu beurteilen. Die meisten Dachflächen, hinterlüftete Fassaden und Schimmel in Außenecken lassen sich so nicht untersuchen. Empfohlen wird die Verbindung von innen und außen. | F | https://www.deutsche-handwerks-zeitung.de/?p=87199 (Sprecher des Bundesverbands für Angewandte Thermografie) |
| G8 | Thermografie ist qualitativ. Wärmeströme, Energieverluste und Dämmwerte lassen sich damit nicht bestimmen. Glatte Flächen können thermisch spiegeln. Die Auswertung braucht bauphysikalisches Wissen. | B | wie G1 |

### 3.3 Herkömmlicher Weg und Kosten (nur für Ratgeber)

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| G9 | Verbraucherzentrale Rheinland-Pfalz: fachgerechte Wärmebilder kosten mindestens 300 Euro. | B | wie G2 |
| G10 | Deutsche Handwerks Zeitung: gut ausgebildete Anbieter verlangen im Schnitt 400 bis 600 Euro für ein Einfamilienhaus, mit Bildern von innen und außen. Vor Angeboten für 60 bis 100 Euro mit vier Außenbildern wird gewarnt. | F | https://www.deutsche-handwerks-zeitung.de/?p=134927 und https://www.deutsche-handwerks-zeitung.de/?p=87199 |
| G11 | Stadtwerke München: Außenthermografie 359 Euro, innen und außen 599 Euro, jeweils inklusive Umsatzsteuer, mit vier oder acht Thermogrammen und Bericht. | A | https://www.swm.de/energieloesungen/gebaeudethermografie |
| G12 | Verbraucherzentrale Südtirol: rund 500 Euro für ein Einfamilienhaus mit schriftlichem Bericht. Portalangaben: außen 200 bis 500 Euro, innen und außen 400 bis 800 Euro brutto. | B, A | https://consumer.bz.it/de/print/pdf/node/314 und https://www.sanier.de/service/energieberater-thermografie |

Einordnung für Joel: Unser Wärme Check Gebäude kostet 590 Euro netto (702,10 Euro brutto) und enthält nur Aufnahmen von außen. Am Markt gibt es für diesen Preis Aufnahmen von innen und außen. Der Vorteil der Drohne liegt bei Dächern, hohen und großen Gebäuden und mehreren Gebäuden an einem Standort. Steht in FAKTEN_OFFEN-leistungen-a.md.

### 3.4 Wettbewerb: Aufbau der Seiten

| Anbieter | Aufbau | Stärke | Schwäche |
|---|---|---|---|
| swm.de | Was ist Thermografie, Vorteile, drei Pakete mit Preis, Fragen | Pakete mit Preis und Zahl der Bilder, innen und außen getrennt | Nichts zu Bedingungen und Grenzen |
| pfalzwerke-netz.de (Blog) | Wärmeverluste erfassen, Wärmepläne, Vorteile der Drohne | Regional, sagt offen „erste Abschätzung“ | Kein Angebot, kein Preis |
| sanier.de (Portal) | Was zeigt Thermografie, Kosten, wann lohnt es sich | Kostentabelle | Verspricht Sparpotenziale ohne Quelle |

Was wir klarer machen: Bedingungen mit Zahlen vor dem Preis. Offen sagen, dass der Blick von außen und oben Hinweise liefert und die Energieberatung nicht ersetzt. Was der Kunde vorbereiten muss. Vergleich mit der Handkamera, der auch die Schwäche der Drohne bei Details zeigt.

---

## 4. Drohnenvermessung

### 4.1 Ablauf, Ergebnisse, Genauigkeit

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| V1 | Relative Genauigkeit: wie gut Maße im Modell zueinander stimmen. Absolute Genauigkeit: wie gut die Lage im Bezugssystem stimmt. Faustregel für ein sauber berechnetes, genau verortetes Projekt: Lage 1 bis 2 mal Bodenauflösung, Höhe 1 bis 3 mal. Die absolute Genauigkeit kann nicht besser sein als die Verortung der Bilder oder der Passpunkte. Kontrollpunkte dienen der Prüfung. Scharfe Kanten, Bäume und spiegelnde Flächen können örtlich ungenauer sein. | H | https://support.pix4d.com/hc/en-us/articles/202558889 |
| V2 | Untersuchung der Montanuniversität Leoben im Tagebau: Bei sorgfältiger Planung liegt die absolute Genauigkeit der Modelle unter 10 cm, in der Messreihe (4,5 Hektar, Flughöhen 60 bis 150 m) im einstelligen Zentimeterbereich. Passpunkte sollten auf die halbe Bodenauflösung genau sein. Die Drohne erfasst die ganze Fläche, klassische Verfahren nur ausgewählte Punkte. Abstecken im Gelände geht mit der Drohne nicht. Die Auswertung kann länger als 24 Stunden rechnen. Es braucht Oberflächen mit Struktur. Fazit: starke Ergänzung, kein vollständiger Ersatz. | B | https://link.springer.com/content/pdf/10.1007/s00501-016-0527-x.pdf (Tscharf und andere, 2016) |
| V3 | Hochschule Bochum: Mit den RTK Positionen der Bilder wurde die geforderte Lagegenauigkeit von 2 cm für Gebäudegrundrisse erreicht, ohne Passpunkte am Boden. Gebäudeecken ließen sich in den Bildern teils schlecht messen. | B | https://www.hochschule-bochum.de/fileadmin/public/Die-BO_Fachbereiche/fb_g/labore/photogrammetrie/Poster/2203_Terstegge.pdf |
| V4 | HafenCity Universität Hamburg mit dem Landesamt in Schleswig-Holstein: Vermessung von Gebäuden per Drohne für das Kataster ist technisch und wirtschaftlich machbar, der Rechtsrahmen fehlt in mehreren Bundesländern. | B | https://isprs-archives.copernicus.org/articles/XLVIII-M-6-2025/169/2025/ |
| V5 | Umfrage unter Vermessungsbehörden in Baden-Württemberg (2023): etwa zwei Drittel nutzen schon Drohnen. Art der Verortung, Zahl der Passpunkte, Software und Fluggeschwindigkeit wirken am stärksten auf die Genauigkeit. Genauigkeit und Detailtiefe sind zwei verschiedene Dinge. | B | https://www.fhnw.ch/de/studium/architektur-bau-geomatik/bachelor-studiengang-geomatik/bachelor-thesis-2023/bth2023_07.pdf |
| V6 | Wo Bewuchs den Boden verdeckt, braucht es LiDAR statt Kamera. Für kleine, gut zugängliche Flächen ist die Messung mit Tachymeter und GNSS oft schneller und günstiger. | A | https://www.passpunkt.de/wie-viel-kostet-eine-drohnenvermessung-im-vergleich-zur-traditionellen-vermessung |
| V7 | DJI Terra gibt laut Hersteller Orthofoto und Höhenmodell als TIFF aus, Punktwolken als LAS, 3D Modelle in sechs gängigen Formaten (darunter B3DM, OSGB, OBJ) sowie Höhenlinien als DXF und SHP. Seit Version 5.0 kommen FBX und LAZ dazu. Auf den Seiten nennen wir keine Formate (Leitfaden F25), sondern stimmen sie ab. | H | https://dji.com/ca/dji-terra und https://dronexl.co/2025/07/17/dji-terra-update-photorealistic-3d-gaussian-splatting |
| V13 | Prinzip der Photogrammetrie (Abschnitt „Structure from Motion“, Seite 482): Voraussetzung sind ausreichend überlappende Bilder mit genug Struktur. Die Software findet gleiche Merkmale in mehreren Bildern, schätzt die Lage der Bilder zueinander und berechnet daraus die 3D Punkte. Die Punkte werden verdichtet und zu einem Oberflächenmodell vermascht. Ohne Passpunkte oder Positionsdaten fehlt der Maßstab (Seite 483). Grundlage für die Sätze zur Photogrammetrie auf den Seiten Drohnenvermessung und 3D Modell. Am 03.12.2026 erneut abgerufen. | B | wie V2 |

### 4.2 Grenzen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| V8 | Keine amtliche Vermessung (Leitfaden F24). Saarland: Der Lageplan zum Bauantrag beruht auf der Flurkarte. Bei unübersichtlichem Grenzverlauf muss ihn eine Vermessungsstelle fertigen (amtlicher Lageplan). Gelesen wurde eine ältere Fassung der Verordnung, deshalb auf der Seite nur allgemein formuliert. Rheinland-Pfalz: Der Lageplan beruht auf der amtlichen Liegenschaftskarte, wer ihn fertigt, sagt die Vorschrift nicht. | B mit Einschränkung | https://umwelt-online.de/recht/bau/laender/saarland/bvorlz2004.htm und https://umwelt-online.de/recht/bau/laender/rp/bpr.htm |
| V9 | Wetter und Sicht: Wind, Niederschlag und Sicht beeinflussen Flug und Daten. Ein Wettbewerber fliegt bei trockenem Wetter und unter Windstärke 5. | A | https://www.aerosurvey.at/drohnenvermessung-oesterreich/ und https://hexbee.de/drohnenvermessung/ |

### 4.3 Herkömmlicher Weg und Kosten (nur für Ratgeber)

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| V10 | Praxispreise eines Vermittlungsportals: Neubaugebiet 8 Hektar etwa 3.000 Euro, Baugebiet 9,5 Hektar mit Volumenmodell etwa 3.000 Euro, Deponie 60 Hektar etwa 4.000 Euro. Bausteine: Passpunkte einmessen 300 bis 700 Euro, Flugtag 2.000 bis 3.000 Euro. Die Schwelle, ab der sich die Drohne lohnt, wird dort mit etwa fünf Hektar angegeben, ohne Quelle. | A | wie V6 |
| V11 | Ein Vermessungsbüro bietet ein Aufmaß für PV Planung für 399 Euro netto plus 1 Euro je Kilometer an. | A | https://www.vermessung-klose.de/ |
| V12 | Für die klassische Vermessung derselben Flächen wurde kein belastbarer Preis gefunden. | offen | |

### 4.4 Wettbewerb: Aufbau der Seiten

| Anbieter | Aufbau | Stärke | Schwäche |
|---|---|---|---|
| hexbee.de | Warum, Methoden, Ablauf, Ergebnisse mit Formaten, Tabelle zur Genauigkeit, Fragen | Formate und Fristen konkret (Dachmodell in 48 Stunden) | Feste Zentimeterwerte ohne Bedingung im Einzelfall, kein Hinweis auf amtliche Vermessung, kein Preis |
| aerosurvey.at | Daten, Praxisbeispiele, Nutzen, Fragen | Sagt offen, dass Genauigkeit von Aufnahme, Verortung und Kontrolle abhängt | Kein Preis, Abschnitt doppelt |
| passpunkt.de (Portal) | Kostentreiber, Praxisbeispiele, Vergleich | Echte Preisbeispiele | Verkauft Vermittlung |

Was wir klarer machen: ein Preis für ein Gebäude oder 1 Hektar. Genauigkeit als Faustregel mit Rechenbeispiel statt fester Zahl. Tabelle Drohne gegen Messung am Boden mit den Fällen, in denen der Boden gewinnt (Bewuchs, Abstecken, Grenzen). Der Satz zur amtlichen Vermessung steht dreimal: Vertrauensleiste, Ergebnisblock, Fragen.

---

## 5. 3D Modell

### 5.1 Begriffe

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| M1 | Digitaler Zwilling: virtuelles Abbild eines Bauwerks, das sich über alle Phasen mitentwickeln kann. Anders als ein reines 3D Modell verknüpft er die Geometrie mit weiteren Daten, etwa zu Material, Abläufen und Zustand, oft in Echtzeit. Die Erstellung ist in der Praxis mit erheblichem Mehraufwand verbunden. | F | https://www.baunetzwissen.de/glossar/d/digitaler-zwilling-9950211 |
| M2 | Das Bundesverkehrsministerium beschreibt den digitalen Zwilling als Erweiterung der BIM Methode, die Modelldaten um Zustandsdaten aus dem Betrieb ergänzt. | B | https://www.bmv.de/SharedDocs/DE/Artikel/StB/digitaler-zwilling-bundesfernstrassen.html |
| M3 | 3D Gaussian Splatting in DJI Terra: Verfahren, das aus Fotos sehr realistische 3D Szenen berechnet. Laut Hersteller werden feine Details, glänzende und durchsichtige Flächen und dichter Bewuchs besser dargestellt als im klassischen Modell aus Schrägbildern. Die Photogrammetrie bleibt das Werkzeug für Karten und Maße. In der Anwendung lässt sich am Splat bisher nicht messen und nichts beschriften. | H | https://www.heliguy.com/blogs/posts/dji-terra-update-gaussian-splatting/ und https://dronexl.co/2025/07/17/dji-terra-update-photorealistic-3d-gaussian-splatting |

### 5.2 Verfahren und Grenzen

| Nr. | Aussage | Art | Quelle |
|---|---|---|---|
| M4 | Leitfaden der Deutschen Energie Agentur zum 3D Scannen für serielles Sanieren: Beschrieben wird vor allem der Laserscan am Boden. Genauigkeit der Erfassung höchstens 1 bis 4 mm, in Bereichen mit hoher Anforderung 1 bis 2 mm. Für größere Höhen kann ein Kran nötig sein. Erfassung eines Wohngebäudes in einigen Stunden, Flächenmodell in etwa einer Woche. Die Drohne taucht nur bei der Vorerkundung auf. Nachprüfung am 03.12.2026: Der Leitfaden spricht von Punktwolkendaten aus der Laservermessung und von der Fertigung der Bauteile in der Fabrik. Innenräume nennt er nicht ausdrücklich, die Zeile „Innenräume“ im Vergleich der Seite 3D Modell stützt sich deshalb auf M5. | B | https://dena.de/fileadmin/dena/Publikationen/PDFs/2024/Anforderungen_an_das_3D-Scannen_bei_seriellen_Sanierungsprojekten.pdf |
| M5 | Ein Wettbewerber erfasst außen mit der Drohne und innen mit dem Laserscanner (rund ±10 mm laut eigener Angabe) und unterscheidet 3D Modell, BIM Modell und digitalen Zwilling in einer Tabelle. | A | https://greenox-group.de/digitaler-zwilling/ |
| M6 | Für das Modell eines Gebäudes werden Dach und Fassaden aus vielen Blickwinkeln aufgenommen, senkrecht und schräg. Folgerung aus G6 (senkrechte Aufnahmen erfassen keine Fassaden) und den Herstellerseiten. | E | https://enterprise-insights.dji.com/de/blog/creating-digital-twins-with-dji-enterprise-drones |
| M7 | Genauigkeit wie bei der Vermessung (V1 bis V3). Spiegelnde Flächen, scharfe Kanten und Bäume sind örtlich ungenauer. | H | wie V1 |

### 5.3 Herkömmlicher Weg

Laserscan am Boden mit Millimetergenauigkeit (M4), Aufmaß von Hand mit Gerüst oder Hubsteiger. Belastbare Preise wurden nicht gefunden.

### 5.4 Wettbewerb: Aufbau der Seiten

| Anbieter | Aufbau | Stärke | Schwäche |
|---|---|---|---|
| greenox-group.de | Was ist ein digitaler Zwilling, wie entsteht er, Unterschied zu 3D Modell und BIM, Anwendungen, Genauigkeit, Fragen | Begriffe sauber getrennt | „Millimetergenau“ im Vorspann, kein Preis |
| hexbee.de | Digitaler Zwilling als ein Ergebnis unter sechs | Formate | Begriff ohne Erklärung |
| Herstellerblog DJI | Projektbeispiel | Zeigt das Verfahren | Kein Angebot |

Was wir klarer machen: sagen, was unser Modell ist (Form der Außenhülle am Tag des Fluges) und was nicht (Innenräume, Zustandsdaten, Millimeter). Preis und Online Viewer im ersten Bildschirm. Vergleich mit dem Laserscan, der zeigt, wann der Kunde den Scanner braucht.

---

## 6. Was nicht belegt werden konnte und deshalb nicht auf den Seiten steht

* Kosten für Gerüst, Hubsteiger und Begehung aus einer neutralen Quelle (nur Portale und Vermieter, D11 bis D13).
* Zeit vor Ort für unsere Flüge. Es gibt keine eigenen Einsätze. Die Seiten nennen deshalb beim Schritt „Flug vor Ort“ keine Dauer.
* Zahl der Hektar oder Megawatt, die ein Einsatztag schafft. Die IEA nennt 2 bis 3 MWp je Stunde netto (P14), das ist kein Wert für uns.
* Ertragsverlust durch einzelne Fehlerbilder in Prozent oder Euro.
* Erkennbare Mindestgröße von Schäden am Dach mit unserer Kamera.
* Feste Genauigkeit unserer Modelle. Hängt von Flughöhe, Verortung und Kontrolle ab und davon, ob RTK Korrekturdaten und Passpunkte verfügbar sind.
* Ob Versicherer, Hersteller oder Behörden unsere Berichte anerkennen.
* Windgrenze der Drohne für Bildflüge. Im Leitfaden steht kein Wert.
