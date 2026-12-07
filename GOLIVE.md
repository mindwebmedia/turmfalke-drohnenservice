# Go Live Checkliste: Turmfalke Drohnenservice

Stand: 07.12.2026. Ziel: Livegang über GitHub auf Vercel (Team MINDWEBMEDIA), Root Directory `site/`.

Status: **erledigt** (fertig und geprüft), **Joel** (Entscheidung oder Handgriff von Joel), **offen** (noch zu tun, nicht allein bei Joel).

## 1. Kurz: Was Joel tun muss, in dieser Reihenfolge

1. Name, Marke, Domain freigeben und die Domain registrieren (Abschnitt 9, Punkte 1.1 und 1.2).
2. GitHub Repository anlegen, Code pushen, Vercel Projekt mit Root Directory `site` anlegen (Abschnitte 2 und 3).
3. Versandweg wählen (n8n Webhook, E-Mail per Resend oder beides) und die Variablen bei Vercel setzen (Abschnitt 4).
4. Domain bei Vercel verbinden, DNS setzen, Search Console und Bing per DNS bestätigen (Abschnitte 5 und 7).
5. Rechtsseiten und Nachweise abschließen (Abschnitte 8 und 9).
6. Formular auf der Vorschau testen (Abschnitt 6), dann den Schalter LAUNCH umlegen, Sitemap einreichen (Abschnitte 6 und 7).

## 2. Code und Repository

| Schritt | Status | Hinweis |
|---|---|---|
| Technik für den Livegang (Route `/api/anfrage`, `site/vercel.json`, Vorschaubilder, Prüfungen) | erledigt | in `main`, lokal committet, nicht gepusht |
| Branches `golive-seo`, `golive-design` und `golive-fakten` zusammenführen, danach in `site/`: `npm run check` und `npm run qa` | erledigt | am 07.12.2026 in `main` zusammengeführt, ohne Konflikte. `validate`, `check` (88 Tests), `qa` (155, 81 und 37 Prüfungen), `qa:interaktiv` (122) und `seo:launch` ohne Fehler |
| GitHub Repository anlegen (privat, Organisation oder Konto von MindWebMedia) | erledigt (07.12.2026, `mindwebmedia/turmfalke-drohnenservice`) | Wurzel des Repositorys ist dieser Ordner, die Website liegt in `site/` |
| `main` pushen | erledigt (07.12.2026) | `.env*`, `node_modules`, `.next`, `public/og` sind ausgeschlossen (`.gitignore`) |

## 3. Vercel Projekt

| Einstellung | Wert | Status |
|---|---|---|
| Team | MINDWEBMEDIA | erledigt |
| Projekt anlegen | Projekt `turmfalke-drohnenservice`, mit dem GitHub Repository verbunden. Erster Build am 07.12.2026 ohne Fehler (rund 50 Sekunden) | erledigt |
| Root Directory | `site` | erledigt |
| Framework Preset | Next.js (steht auch in `site/vercel.json`) | erledigt |
| Install Command | `npm ci` (aus `vercel.json`) | erledigt |
| Build Command | `npm run build` (aus `vercel.json`: erzeugt Bildlisten, `llms.txt`, Vorschaubilder, dann `next build`) | erledigt |
| Output Directory | Standard von Next.js, nicht ändern | erledigt |
| Node.js Version | 22.x (aus `engines` in `site/package.json`, Vercel nimmt diesen Wert vor der Einstellung im Dashboard) | erledigt |
| Region der Funktion | `fra1` Frankfurt (aus `vercel.json`, nur die Route `/api/anfrage` läuft als Funktion) | erledigt |
| Dateien außerhalb von `site/` | werden beim Build nicht gelesen (sauberer Build einer Kopie nur von `site/` mit `npm ci` geprüft am 07.12.2026) | erledigt |
| Production Branch | `main` | erledigt |
| Deployment Protection | Standard lassen: Vorschauen nur nach Anmeldung bei Vercel | Joel |

Gut zu wissen:

* Alle 55 Seiten sind statisch erzeugt. Dynamisch ist nur `/api/anfrage`.
* Vorschauen (`*.vercel.app`) bekommen von Vercel automatisch `X-Robots-Tag: noindex`. Die Content Security Policy erlaubt dort die Vercel Toolbar, auf der eigenen Domain nicht.
* Node 22 wird bis April 2027 gepflegt. Wechsel auf 24.x: `engines` ändern, lokal `npm run check` und `npm run qa`, dann deployen.

## 4. Umgebungsvariablen (Vercel, Settings, Environment Variables)

Für **Production** und **Preview** setzen. Ohne Variablen nimmt die Route nichts an: Das Formular sagt dann „Der Versand ist noch nicht eingerichtet. Bitte rufen Sie an oder schreiben Sie eine E-Mail.“ und zeigt Telefonnummer und E-Mail. Es geht nie eine Anfrage still verloren.

| Variable | Pflicht | Beispiel | Wirkung |
|---|---|---|---|
| `LEAD_WEBHOOK_URL` | Variante A | `https://n8n.mindwebmedia.de/webhook/turmfalke-anfrage` | Jede Anfrage geht als JSON per POST dorthin. Nur `https` |
| `LEAD_WEBHOOK_SECRET` | empfohlen zu A | lange Zufallszeichenfolge | wird als `Authorization: Bearer …` mitgesendet. In n8n im Webhook Knoten „Header Auth“ mit Name `Authorization` und Wert `Bearer …` |
| `RESEND_API_KEY` | Variante B | `re_…` | E-Mail über Resend. Die Absender Domain muss bei Resend bestätigt sein (DNS Einträge, siehe Abschnitt 5) |
| `LEAD_TO_EMAIL` | zu B | `anfragen@mindwebmedia.de, joel@…` | Empfänger, mehrere mit Komma |
| `LEAD_FROM_EMAIL` | zu B | `Turmfalke Anfrage <anfrage@turmfalke-drohnenservice.de>` | Absender. Antworten gehen an die E-Mail aus dem Formular (`reply_to`) |
| `LEAD_RATE_LIMIT` | nein | `5` | Anfragen je IP Adresse im Zeitfenster (Standard 5) |
| `LEAD_RATE_WINDOW_SECONDS` | nein | `600` | Zeitfenster in Sekunden (Standard 600) |
| `SITE_LAUNCH` | nein | `1` | Alternative zum Schalter im Code (Abschnitt 6), wirkt beim Build. Empfehlung: den Schalter im Code nutzen |

A und B lassen sich kombinieren. Dann gilt eine Anfrage als angekommen, sobald einer der beiden Wege sie annimmt. Scheitern beide, sieht der Nutzer die Fehlermeldung mit Telefonnummer.

So arbeitet die Route (`site/src/server/lead.ts`): nur POST mit JSON bis 32 KB, nur von der eigenen Seite (Origin), Prüfung aller Felder (Name, dazu E-Mail oder Telefon je nach Formular), Honeypot und Mindestzeit beim Ausfüllen, einfache Begrenzung je IP Adresse (je laufender Instanz). Im Protokoll von Vercel stehen nur Status und Kennung, keine Inhalte.

Beispiel für den Webhook (Felder je nach Formular):

```json
{
  "type": "lead",
  "version": 1,
  "id": "3b506154-4702-4ca0-ae29-a5c6e940e3f2",
  "receivedAt": "2026-12-07T09:12:55.703Z",
  "site": "https://www.turmfalke-drohnenservice.de",
  "kind": "funnel",
  "kindLabel": "Anfrage",
  "service": "pv-thermografie",
  "serviceLabel": "PV Thermografie",
  "estimateNet": 690,
  "path": "/anfrage",
  "fields": { "aktion": "Festpreis", "name": "Erika Muster", "email": "erika@example.com", "telefon": "0151 2345678" }
}
```

`kind`: `funnel` (Anfragestrecke), `callback` (Rückruf), `message` (Nachricht). Der Webhook sollte innerhalb von 8 Sekunden mit Status 200 antworten.

## 5. Domain und DNS

| Schritt | Status | Hinweis |
|---|---|---|
| `turmfalke-drohnenservice.de` registrieren | Joel | erst nach der Markenrecherche (Punkt 1.1). Am 03.12.2026 frei |
| In Vercel unter Settings, Domains: `www.turmfalke-drohnenservice.de` als Hauptdomain, `turmfalke-drohnenservice.de` mit Weiterleitung 308 auf www | Joel | Die Website nennt sich überall mit www (canonical, Sitemap, Daten). `vercel.json` leitet zusätzlich ohne www auf www um |
| DNS beim Registrar: die Werte, die Vercel anzeigt (typisch A Eintrag `76.76.21.21` für die Domain ohne www, CNAME `cname.vercel-dns.com` für www) | Joel | Alternativ die Nameserver auf Vercel umstellen, dann aber auch die MX Einträge für E-Mail dort anlegen |
| HTTPS | erledigt | Zertifikat stellt Vercel selbst aus. `vercel.json` sendet HSTS für zwei Jahre mit Subdomains: Jede Subdomain muss dann HTTPS können |
| Postfach `kontakt@turmfalke-drohnenservice.de` einrichten (MX, SPF, DKIM, DMARC) | Joel | Die Adresse steht auf der Website und im Formularhinweis |
| Für Resend: Domain bei Resend anlegen und die angezeigten DNS Einträge setzen | Joel | nur bei Variante B |

## 6. Schalter LAUNCH

| Schritt | Status | Hinweis |
|---|---|---|
| Vorher prüfen: `cd site && npm run seo:launch` | erledigt | 07.12.2026: 0 Fehler. Index frei, `robots.txt` erlaubt alles und nennt die Sitemap, keine Kopfzeile `X-Robots-Tag` |
| Formular auf der Vercel Vorschau testen: Rückruf auf `/kontakt` und Anfragestrecke bis zur Danke Seite, Eingang in n8n oder im Postfach prüfen | Joel | nach Abschnitt 4. Lokal Ende zu Ende geprüft (`npm run qa:golive`) |
| Schalter umlegen: in `site/site.config.ts` `const LAUNCH_DEFAULT = true;`, committen, pushen | Joel | erst wenn Abschnitte 8 und 9 erledigt sind |
| Nach dem Deploy prüfen: Seitenquelltext ohne `noindex`, `https://www.turmfalke-drohnenservice.de/robots.txt` mit Zeile `Sitemap:`, Antwort ohne `X-Robots-Tag` | Joel | |

## 7. Search Console und Bing Webmaster Tools

| Schritt | Status | Hinweis |
|---|---|---|
| Google Search Console: Property vom Typ **Domain** (`turmfalke-drohnenservice.de`) anlegen, per DNS bestätigen (TXT Eintrag `google-site-verification=…` beim DNS Anbieter) | Joel | deckt www und ohne www ab. Kein Meta Tag nötig |
| Sitemap einreichen: `https://www.turmfalke-drohnenservice.de/sitemap.xml` | Joel | nach dem Schalter LAUNCH. 53 Seiten mit lastmod und Bildern |
| URL Prüfung für Startseite und zwei Leistungsseiten, Indexierung beantragen | Joel | |
| Einstellung für KI Funktionen in der Search Console prüfen (an lassen) | Joel | siehe `03_content/research-seo-2026.md`, Abschnitt 12 |
| Bing Webmaster Tools: Website aus der Search Console importieren, sonst per DNS bestätigen (CNAME Eintrag, den Bing anzeigt), Sitemap einreichen | Joel | Bing liefert auch Antworten für ChatGPT und Copilot |
| Google Unternehmensprofil als Servicegebiet (Saarland, Rheinland-Pfalz) anlegen, danach die Adresse des Profils in `site.config.ts` unter `profiles` eintragen | Joel | stärkster lokaler Hebel laut Recherche |

## 8. Rechtsseiten

| Schritt | Status | Hinweis |
|---|---|---|
| Impressum vervollständigen (Rechtsträger, Anschrift, USt IdNr., Verantwortlicher nach § 18 Abs. 2 MStV), anwaltlich prüfen, danach den Hinweiskasten entfernen | Joel | OFFENE_PUNKTE 1.3 |
| Datenschutzerklärung ergänzen: Hosting bei Vercel (Vertrag zur Auftragsverarbeitung, Übermittlung in die USA), Formularversand über die eigene Route an n8n (Standort des Servers) oder Resend (Anbieter in den USA, Vertrag zur Auftragsverarbeitung), je nach Wahl, Speicherdauer der Anfragen, lokaler Speicher im Browser (Entwurf der Anfrage 7 Tage, Preisanzeige netto oder brutto), keine Cookies und kein Tracking | Joel | OFFENE_PUNKTE 1.4. Technisch: Die Seite lädt nichts von fremden Servern (geprüft) |
| Preisangaben für Privatkunden klären (netto mit Umschalter oder brutto). Erledigt am 07.12.2026: Title und Description der PV Seite zeigen „ab 399 €“ (brutto) über den neuen Platzhalter `{brutto:<Preis ID>}`. Offen bleibt die rechtliche Frage für die übrigen Seiten | Joel | OFFENE_PUNKTE 1.7 |

## 9. Nachweise und Entscheidungen vor dem Livegang (OFFENE_PUNKTE Abschnitt 1)

| Nr | Punkt | Status |
|---|---|---|
| 1.1 | Name und Marke: Markenrecherche, Freigabe „Turmfalke Drohnenservice“ | Joel |
| 1.2 | Domain registrieren, E-Mail Adresse bestätigen | Joel |
| 1.3 | Rechtsträger und Impressum | Joel |
| 1.4 | Formularversand und Datenschutzerklärung: Technik fertig (Route, Webhook, Resend), Dienst wählen und Datenschutzerklärung ergänzen | Joel |
| 1.5 | EU Fernpilotenzeugnis A2, Haftpflichtversicherung (§ 43 LuftVG), Registrierung beim Luftfahrt Bundesamt schriftlich | Joel |
| 1.6 | DJI Matrice 5T einsatzbereit, Klasse C2 am Gerät prüfen | Joel |
| 1.7 | Preise für Privatkunden (§ 3 PAngV) | Joel |
| 1.8 | Datenschutz und Zustimmung beim Flug anwaltlich gegenlesen | Joel |
| 1.9 | Erreichbarkeit und Antwortzeit festlegen | Joel |
| 1.10 | Bericht in 3 Werktagen: Geltungsbereich bestätigen | Joel |
| 1.11 | Bilder freigeben (Nutzungsrechte KI Bilder, Kennzeichnung, Motive) | Joel |

## 10. Technischer Stand (geprüft am 07.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm run validate`, `npm run check`, `npm run seo`, `npm run seo:launch` | 0 Fehler |
| `npm run qa` (Vorschau, Next, Livegang mit CSP und Versand Ende zu Ende) | 0 Fehler |
| Lighthouse (fünf Seiten, Build mit Schalter LAUNCH) | Handy 97 bis 100, Handy streng 90 bis 99, Desktop 100. SEO, Barrierefreiheit und Best Practices je 100, CLS 0 (Details: `03_content/SEO_AUDIT.md`, Abschnitt 7) |
| Vorschaubilder beim Teilen | 53 Karten 1200 × 630 PNG, beim Build erzeugt |
| Strukturierte Daten | Organization, ProfessionalService (ohne Straße, ohne Bewertungen), WebSite, WebPage, Service mit Angeboten, Article, FAQPage nur bei sichtbaren Fragen, BreadcrumbList. Gegen schema.org 29.4 geprüft |

Nicht hier prüfbar: ein echter Build auf Vercel (Zugang fehlt in dieser Umgebung). Deshalb nach dem ersten Deploy die Vorschau Adresse öffnen, `/api/anfrage` per Formular testen und im Browser (Entwicklerwerkzeuge, Konsole) auf Meldungen zur Content Security Policy achten.

## 11. Nach dem Livegang

* Nach 28 Tagen echte Werte (Core Web Vitals) in der Search Console ansehen.
* PageSpeed Insights für Startseite und eine Leistungsseite auf der echten Domain.
* Optional: In Vercel unter Firewall eine Begrenzung für `/api/anfrage` anlegen (zusätzlich zur Begrenzung in der Route).
* Wer eine Seite inhaltlich ändert, setzt `meta.updatedAt`. Daraus entstehen lastmod in der Sitemap und dateModified in den Daten.
