# SEO Recherche Dezember 2026: Was Google heute bewertet und was daraus für Turmfalke folgt

Stand: 06.12.2026, technischer SEO Lead. Quellen sind am Ende jedes Abschnitts verlinkt, abgerufen am 05. und 06.12.2026 (WebSearch und WebFetch). Was nicht neu abgerufen wurde, ist als „nicht neu abgerufen“ gekennzeichnet. Zitate höchstens kurz, sonst eigene Worte.

## 1. Kurzfassung: Rangfolge der Hebel für diese Website

Gewichtet für eine neue, lokale B2B Website mit kleiner Nachfrage (keywords.md: einige Hundert kaufnahe Suchen im Monat in beiden Ländern) und ohne Bewertungen und Links.

| Rang | Hebel | Warum (Beleg) | Stand auf der Website |
|---|---|---|---|
| 1 | Eine starke, eigene Seite je Leistung mit Leistung plus Region im Text | Whitespark 2026: „Dedicated Page for Each Service“ ist Faktor Nr. 1 für lokale organische Treffer und Nr. 2 für KI Suche. Stadt und Ortsbezug im Inhalt ist Nr. 2 (organisch) | 10 Leistungsseiten mit Hauptkeyword in Title, H1, erstem Absatz und H2 |
| 2 | Google Unternehmensprofil (Kategorie, Leistungen, Öffnungszeiten, sichtbare Anschrift, Bewertungen) | Whitespark 2026: Profilsignale dominieren das Local Pack. Google: Unternehmensprofil ist der Weg, lokale Angaben in KI Antworten zu bringen | fehlt, liegt außerhalb der Website (Joel, vor Livegang) |
| 3 | Hilfreiche, eigene Inhalte mit Erfahrung (E-E-A-T): Wer, Wie, Warum, Kurzantwort, Zahlen mit Quelle | Google Helpful Content und KI Leitfaden vom 02.12.2026: „non-commodity“ Inhalte, klare Abschnitte, aktuelle Fakten | Ratgeber mit Kurzantwort und Quellen, Stand und Herausgeber sichtbar, Preise früh |
| 4 | Interne Verlinkung mit sprechenden Ankertexten (Hub und Spoke) | Google Link Best Practices. Whitespark 2026: interne Verlinkung Nr. 6 (organisch) | Leistung, Branche, Region, Ratgeber gegenseitig verlinkt, jede Seite mit mindestens 3 Links aus dem Inhalt |
| 5 | Technische Sauberkeit: alles im ersten HTML, eine H1, Gliederung, canonical, Sitemap, mobil gleich | Google JavaScript SEO, Mobile first, Title Links | statisch erzeugt (Next SSG), npm run seo prüft 52 Seiten |
| 6 | Erwähnungen und Links von Fachseiten der Region (Verbände, Innungen, Kammern, Presse) | Whitespark 2026: Erwähnungen auf Bestenlisten und Fachseiten sind Nr. 1 und Nr. 3 für KI Suche, Links Nr. 3 und Nr. 5 organisch | fehlt, Aufgabe nach Livegang (keine gekauften Links) |
| 7 | Seitenerlebnis: Core Web Vitals (LCP bis 2,5 s, INP bis 200 ms, CLS bis 0,1) | Google: Kernsysteme belohnen gute Seitenerfahrung, aber Relevanz geht vor. Kein eigenes Rankingsystem mehr in der Liste vom 01.12.2026 | Lighthouse Handy siehe SEO_AUDIT.md |
| 8 | Strukturierte Daten (Organization, ProfessionalService, Service, BreadcrumbList, Article) | hilft beim Verstehen und bei Rich Results (Brotkrumen, Logo). Kein Abkürzungsweg für KI Antworten | vollständig, gegen schema.org geprüft |
| 9 | Bilder: img Element, Alt Text, Bildunterschrift, srcset, Bild Sitemap | Google Bilder Leitfaden | erledigt, Bild Sitemap aktiv |
| 10 | FAQ Markup | FAQ Rich Results seit 07.05.2026 abgeschaltet, Markup schadet nicht | bleibt, nur wo sichtbare Fragen stehen |

Was nicht hilft und deshalb nicht gemacht wird: Brückenseiten je Ort oder je Ort mal Leistung, Ortslisten im Fließtext, Texte in Masse, gekaufte oder getauschte Links, erfundene Bewertungen, Keyword Stuffing in Alt Texten, spezielle „KI Optimierung“ (Google: es gibt keine).

## 2. Wie Google rankt (Rankingsysteme, Stand 01.12.2026)

* Kernsysteme bewerten Seiten einzeln, mit vielen Signalen. Aktive Systeme laut Leitfaden: BERT, Deduplizierung, Exact Match Domain (begrenzt den Vorteil von Keyword Domains), Aktualität, Linkanalyse und PageRank, Neural Matching, Originalinhalte, Passage Ranking (einzelne Abschnitte einer Seite werden bewertet), RankBrain, verlässliche Informationen, Seitenvielfalt (meist höchstens zwei Treffer je Website), Spam Erkennung (SpamBrain).
* Das frühere Helpful Content System ist seit März 2024 Teil der Kernsysteme.
* Folge für uns: Passage Ranking belohnt Abschnitte, die eine Frage für sich beantworten. Deshalb Kurzantwort am Anfang jedes Abschnitts (Preisblöcke, FAQ, Ratgeber „Kurz gesagt“). Die Domain mit Keyword bringt kaum Vorteil, der Markenname bleibt richtig.

Quelle: [A guide to Google Search ranking systems](https://developers.google.com/search/help/helpful-content-faq) (Seite zuletzt geändert 01.12.2026).

## 3. Hilfreiche, verlässliche Inhalte und E-E-A-T

* Google fragt, ob Inhalte für Menschen gemacht sind: eigene Erfahrung, ausreichend Tiefe, keine Zusammenfassung anderer Seiten ohne Mehrwert, klarer Zweck.
* E-E-A-T (Erfahrung, Fachwissen, Autorität, Vertrauen): mehr Gewicht bei Themen mit Geld und Sicherheit. Wer hat es geschrieben (Autor, Seite über uns), wie ist es entstanden (Quellen, Messwerte), warum (für Leser, nicht für Ranking).
* Umgesetzt: Stand mit Datum (time datetime) und Herausgeber mit Link auf „Über uns“ auf allen Leistungsseiten und Ratgebern, Ratgeber mit Quellenliste, Kurzantwort zuerst, ehrliche Kennzeichnung („Symbolbild, 3D Rendering“, „Referenzen folgen“). Autor als Person erst nach Joels Zustimmung (site.config.ts `editorial.author`).

Quelle: [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

## 4. Title, Description, Überschriften

* Google erzeugt den Titellink automatisch aus title, sichtbarem Haupttitel, H1, og:title und weiteren Quellen. Ein eindeutiger, beschreibender title je Seite ohne Keyword Liste wird am ehesten übernommen.
* Snippets entstehen meist aus dem Seitentext. Die meta description wird genutzt, wenn sie die Seite besser beschreibt. Sie soll je Seite eigen sein und die wichtigsten Angaben bündeln (zum Beispiel Preis und Region).
* Starter Guide: lange Inhalte in Absätze und Abschnitte mit Überschriften teilen.
* Umgesetzt (Validator und npm run seo): Title 30 bis 60 Zeichen, eindeutig, Hauptkeyword vorn. Description 120 bis 155 Zeichen, eindeutig. Genau eine H1 mit Hauptkeyword, keine Sprünge in der Gliederung, keine allgemeinen H2 wie „Passend dazu“, Kartentitel als H3 unter der passenden H2.

Quellen: [Influencing your title links](https://developers.google.com/search/docs/appearance/title-link), [Control your snippets](https://developers.google.com/search/docs/advanced/appearance/snippet), [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) (Suchergebnis, Seite nicht neu abgerufen).

## 5. Bilder

* Bilder als img Element mit src (auch in picture), keine CSS Hintergründe für wichtige Bilder.
* Alt Text ist das wichtigste Attribut: beschreibend, passend zur Seite, ohne Keyword Stuffing (kann als Spam gelten). Jedes Bild mit Alt Text.
* Bildunterschriften und Titel nutzt Google zum Verstehen. Bilder nahe am passenden Text platzieren.
* Kurze, beschreibende Dateinamen. Responsive Bilder mit srcset oder picture. Formate: WebP und AVIF werden unterstützt.
* Bild Sitemap hilft beim Finden. Bevorzugtes Bild über primaryImageOfPage oder og:image, kein Logo und kein Text als Hauptbild.
* Umgesetzt: next/image mit sizes und srcset, AVIF und WebP, nur das Bild im ersten Bildschirm mit Vorrang (fetchpriority high, vorgeladen), alle anderen lazy. Bildunterschrift als figure mit figcaption, Kennzeichnung „Symbolbild, 3D Rendering“ steht dort und nicht im Alt Text. Bild Sitemap mit image:image je Seite. primaryImageOfPage in WebPage.

Quelle: [Google image SEO best practices](https://developers.google.com/search/docs/appearance/google-images) (zuletzt geändert 02.03.2026).

## 6. Strukturierte Daten

* LocalBusiness: Pflicht sind name und address. Empfohlen: geo (mindestens 5 Nachkommastellen), Öffnungszeiten, telephone mit Ländervorwahl, url. Möglichst genauer Untertyp (bei uns ProfessionalService). Bewertungen nur für Seiten, die Bewertungen anderer Unternehmen sammeln. Seite zuletzt geändert 04.12.2026.
* Organization: keine Pflichtfelder, möglichst viele passende Angaben (logo, url, sameAs, contactPoint). Hilft, die Marke eindeutig zu erkennen.
* Article: author mit Typ und url oder sameAs, datePublished und dateModified im ISO Format, image.
* FAQPage: Seit 07.05.2026 zeigt Google keine FAQ Rich Results mehr, Search Console Bericht und Test entfallen im Juni 2026. Das Markup bleibt gültig und schadet nicht (Search Engine Land, Search Engine Roundtable mit Aussage von John Mueller).
* Strukturierte Daten sind für KI Antworten nicht nötig und keine Abkürzung (Google KI Leitfaden 02.12.2026).
* Umgesetzt: @graph je Seite mit Organization (Marke, Logo, Kontakt, Rechtsträger), ProfessionalService (Ort Ottweiler, Bundesland, Land, areaServed: 2 Länder und 8 Städte, keine Straße und kein geo, weil nicht bestätigt, keine Bewertungen), WebSite, WebPage (Typ je Seite, Brotkrumen, Bild, Stand), Service mit offers (Preis, EUR, valueAddedTaxIncluded false), BreadcrumbList, Article, FAQPage (Antworttext gleich dem sichtbaren Text). Geprüft gegen das Vokabular von schema.org Version 29.4 (scripts/data/schemaorg-vocab.json).

Quellen: [LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business?hl=es) (Inhalt englisch zusammengefasst), [Organization structured data](https://developers.google.com/search/docs/data-types/logo), [Article structured data](https://developers.google.com/search/docs/data-types/article), [Search Engine Land: FAQ rich results](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957), [Search Engine Roundtable](https://www.seroundtable.com/google-drops-faq-rich-results-41298.html), [schema.org Daten auf GitHub](https://github.com/schemaorg/schemaorg). BreadcrumbList: [Doku](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) nicht neu abgerufen.

## 7. Seitenerlebnis und Core Web Vitals

* Grenzwerte „gut“ am 75. Perzentil echter Nutzer: LCP bis 2,5 s, INP bis 200 ms, CLS bis 0,1.
* Google: Kernsysteme belohnen gute Seitenerfahrung, es gibt aber kein einzelnes Signal, und Relevanz geht vor. Gute Werte garantieren keinen Platz 1.
* Lighthouse misst im Labor (TBT statt INP). Echte Werte kommen erst nach dem Livegang aus CrUX und Search Console.

Quellen: [How the Core Web Vitals thresholds were defined](https://web.dev/articles/defining-core-web-vitals-thresholds), [Understanding page experience](https://developers.google.com/search/docs/guides/page-experience) (Suchergebnis), [Core Web Vitals und Google](https://developers.google.com/search/docs/appearance/core-web-vitals) (Suchergebnis).

## 8. Mobile first und JavaScript

* Google indexiert und rankt mit der mobilen Fassung. Inhalte, Überschriften, Bilder mit Alt Text, strukturierte Daten und robots Angaben müssen mobil gleich sein. Hauptinhalt nicht erst nach Nutzeraktion laden.
* JavaScript: Google rendert, aber Server Rendering oder Vorab Rendering bleibt die beste Wahl, weil schneller und weil nicht jeder Bot JavaScript ausführt. canonical im HTML setzen.
* Umgesetzt: alle 52 Seiten statisch erzeugt, ein HTML für alle Geräte, Inhalt und Daten im ersten HTML. Ausnahme: die Anfragestrecke entsteht im Browser (Formular, kein Suchinhalt), der Rechner wird nachgeladen, sein Text steht aber im HTML.

Quellen: [Mobile site and mobile first indexing best practices](https://developers.google.com/webmasters/smartphone-sites/), [JavaScript SEO basics](https://developers.google.com/webmasters/ajax-crawling).

## 9. Interne Verlinkung und Ankertexte

* Google folgt nur a Elementen mit href. Der Ankertext soll beschreiben, wohin der Link führt, kurz und ohne Keyword Häufung, nicht „hier klicken“. Interne Links helfen Menschen und Google beim Verstehen der Website.
* Umgesetzt: Hub und Spoke. Übersichten (Leistungen, Branchen, Einsatzgebiet, Ratgeber) verlinken alle Unterseiten. Leistung verlinkt Branchen, Regionen, weitere Leistungen und Ratgeber. Branche verlinkt Leistungen, Ratgeber, Regionen. Region verlinkt Leistungen, Ratgeber, Nachbarorte. Ratgeber verlinkt Leistungen und weitere Ratgeber. Ankertext ist der Kurzname oder die Frage der Zielseite, dadurch variiert er. Stand und Herausgeber verlinken „Über uns“. Prüfung: jede indexierbare Seite hat mindestens 3 eingehende Links aus dem Inhalt anderer Seiten.

Quelle: [Link best practices for Google](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).

## 10. Spam Richtlinien: Grenzen für Regionsseiten

* Brückenseiten (doorway abuse): Seiten, die für ähnliche Suchen gebaut sind und auf eine Zwischenseite führen. Ausdrückliches Beispiel: mehrere Domains oder Seiten für bestimmte Regionen oder Städte, die alle auf eine Seite leiten.
* Skalierte Inhalte: viele Seiten vor allem zum Ranking erzeugt, egal ob von Hand oder automatisch.
* Keyword Stuffing: Blöcke mit Städte und Regionslisten, für die eine Seite ranken soll.
* Folge: Nur zwei Länderseiten und acht Stadtseiten mit eigenem Inhalt (Luftraum, Anfahrt, typische Objekte, eigene Fragen). Keine Seiten je Ort mal Leistung. Ortsnamen nicht als Liste im Fließtext, nur im Block Einsatzgebiet und in Links.

Quelle: [Spam policies for Google web search](https://developers.google.com/search/docs/essentials/spam-policies) (zuletzt geändert 23.11.2026).

## 11. Lokale Suche (Whitespark Local Search Ranking Factors 2026)

* Umfrage unter 47 Fachleuten, 187 Faktoren, erstmals mit Gewichten für KI Suche.
* Lokale organische Treffer, Top 10: eigene Seite je Leistung, Orts und Stadtbezug im Inhalt, Qualität der eingehenden Links, Keywords im Title der Profilzielseite, Links von Fachseiten der Branche, interne Verlinkung, thematische Relevanz der ganzen Website, Keywords in Überschriften der Profilzielseite, klarer Fokus auf eine Nische, Ankertext eingehender Links.
* KI Suche, Top 10: Nennung auf kuratierten Bestenlisten, eigene Seite je Leistung, Präsenz auf Fachseiten, Qualität und Menge unstrukturierter Erwähnungen, Bewertungen auf Drittseiten, Ortsbezug im Inhalt, hohe Google Bewertung, Nischenfokus, gut überfliegbare Gliederung der ganzen Website.
* Schema im Markup liegt bei KI Suche auf Platz 44, Ladezeit bei lokalen Treffern auf Platz 44. Beides hilft, ist aber nicht der Haupthebel.
* Servicegebiet: Wer ohne Ladenlokal arbeitet, blendet die Anschrift im Profil aus. Eine sichtbare Anschrift steht für das Local Pack auf Platz 7, Darren Shaw vermutet dahinter aber eher einen Fehler bei Google. Entscheidung für Joel: Profil als Servicegebiet (Saarland, Rheinland-Pfalz) oder mit Anschrift in Ottweiler, wenn dort Kunden empfangen werden.

Quellen: [Whitespark Local Search Ranking Factors](https://whitespark.ca/local-search-ranking-factors/) (Bericht vom 06.11.2025, „2026“), Zusammenfassung [7 Local Search Ranking Factors](https://whitespark.ca/blog/7-local-search-ranking-factors/).

## 12. KI Übersichten und KI Modus

* Zitiert werden Seiten, die indexiert sind und mit Snippet gezeigt werden dürfen. Es gibt keine zusätzlichen technischen Anforderungen. Die Antworten nutzen „query fan out“ (mehrere Teilsuchen) und die normalen Rankingsysteme.
* Seit Juni 2026 gibt es in Search Console einen Schalter, ob eine Website in den KI Funktionen erscheint, und Berichte zu Impressionen in KI Antworten (weltweit seit 31.08.2026). Der Schalter muss für Turmfalke an sein (Standard prüfen).
* Google sagt ausdrücklich: llms.txt und besonderes Markup nutzt die Google Suche nicht, Inhalte müssen nicht in kleine Stücke zerlegt werden, keine besonderen Formulierungen nötig, gekaufte Erwähnungen helfen nicht, „AEO“ und „GEO“ sind SEO.
* Was hilft: eigene Inhalte, die über Allgemeinwissen hinausgehen, aktuelle Fakten, klare Absätze und Überschriften, gute Bilder, Seitenerlebnis, wenig doppelte Inhalte, Unternehmensprofil für lokale Angaben.
* Umgesetzt: Kurzantwort am Anfang der Abschnitte, Preise als Text, llms.txt als knappe Übersicht (schadet nicht, andere Systeme lesen sie), keine Sperre für KI Crawler in robots.txt.

Quellen: [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features) (02.12.2026), [Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) (02.12.2026), [Google Blog vom 03.06.2026](https://blog.google/products-and-platforms/products/search/new-opportunities-control-and-insights-for-website-owners/).

## 13. Validator (npm run seo): Regeln aus dieser Recherche

`scripts/seo-audit.py` prüft das erzeugte HTML jeder Seite. Die Regeln stehen im Kopf der Datei. Kurz: Kopf (lang, Title, Description, canonical, Open Graph, Twitter, robots passend zu launch), Gliederung (eine H1 mit Hauptkeyword, keine Sprünge, keine allgemeinen H2, Kartentitel unter passender H2), Bereiche (header, nav, main, footer, section mit aria-labelledby), Bilder (alt, Maße, srcset, ein Bild mit Vorrang, figure und figcaption, SVG mit Namen), Links (sprechender Ankertext, keine kaputten Links und Anker, mindestens 3 eingehende Links aus dem Inhalt), JSON-LD (gegen schema.org, Pflichtangaben, keine Bewertungen, FAQ und Brotkrumen gleich dem sichtbaren Text, Preise sichtbar), Inhalt (Text im ersten HTML, FAQ als details, Tabellen mit caption und th, Preis im ersten Bildschirm und Kostenfrage früh auf Leistungsseiten, Stand und Herausgeber, keine Gedankenstriche, höchstens drei gelbe Buttons), Sitemap mit Bildern und robots.txt.

`npm run seo:launch` baut eine Kopie mit dem Schalter für den Livegang und prüft, dass dann alles offen ist.
