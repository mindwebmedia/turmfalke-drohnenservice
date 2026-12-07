# Architektur der Website (Turmfalke Drohnenservice)

Stand: 07.12.2026 (Fassung Flugmodus, kein dauerhaft sichtbarer CTA). Ordner: `/home/claude/company/site`. Dieses Dokument beschreibt Aufbau, Regeln, Befehle und Schnittstellen. Inhalte beschreibt `/home/claude/company/03_content/SCHEMA.md`, Bildplätze `/home/claude/company/04_images/SLOTS.md`, offene Annahmen `FAKTEN_OFFEN.md`.

## 1. Überblick

Ein Projekt, eine Komponenten und Inhaltsbasis, zwei Ausgaben:

| | A) Produktion | B) Vorschau |
| --- | --- | --- |
| Werkzeug | Next.js 15.5 (App Router), React 19, TypeScript strict, Tailwind CSS 4 | Vite 8 (Rolldown), dieselben Komponenten |
| Ergebnis | alle Seiten statisch erzeugt (`.next`) | Single Page App in `preview-dist/` für eine claude.ai Artefakt Vorschau |
| Einstieg | `src/app/` | `preview/index.html`, `preview/main.tsx` |
| Hülle | `src/shell/next/` | `src/shell/preview/` |
| Navigation | echte Pfade, Parameter als Query | Hash Namen, Parameter als App State |
| Inhalte laden | Dateisystem zur Buildzeit, mit Schemaprüfung | `import.meta.glob`, gebündelt |
| Bilder | `<img>` mit Attributen aus `getImageProps` (Bildoptimierer von Next, ohne Client Komponente) | `<img>` mit Dateien aus `preview-dist/images` |
| Formulare | POST an die eigene Route `/api/anfrage` (Webhook und optional E-Mail per Resend), ohne Umgebungsvariablen ehrlicher Hinweis mit Telefon | nie Versand, Satz „Vorschau: Die Anfrage wird hier nicht versendet.“ |

```
content/pages/**/*.json ──┐
site.config.ts ───────────┼─► src/content (Schema, Regeln) ─► src/components, src/features ─┬─► src/shell/next + src/app      ─► next build
content/visuals.json ─────┘                                   (ohne next/*, nur @shell/*)   └─► src/shell/preview + preview/ ─► vite build
```

Passt zum Stack der Agentur: Next.js 15 heute, Payload CMS 3 später (Abschnitt 13). Jeder Block der Inhalte entspricht 1:1 einem Payload Block.

## 2. Befehle

Alle Befehle im Ordner `site`. Node 22.12 oder neuer.

| Befehl | Zweck |
| --- | --- |
| `npm run validate` | prüft alle Inhaltsdateien (Schema, Links, Längen, H1, Satzzeichen). Schalter: `-- --json`, `-- --no-warn`, `-- --placeholders`, `-- --strict` |
| `npm run build` | Next Build, alle Seiten statisch. Telemetrie ist abgeschaltet (`scripts/next.mjs`) |
| `npm run build:preview` | Vite Build nach `preview-dist/`, danach Prüfung der Regeln der Vorschau |
| `npm run dev` / `npm run dev:preview` | Entwicklung Next / Vorschau |
| `npm run start` | gebaute Next Seite starten |
| `npm run typecheck` | TypeScript für beide Hüllen (`tsconfig.json`, `tsconfig.preview.json`) |
| `npm test` | Unit Tests: Preislogik, Pfade und Hash Namen, Auszeichnung in Texten |
| `npm run test:validator` | 42 Fälle prüfen, dass der Validator Fehler wirklich findet. Arbeitet auf einem eigenen festen Seitensatz in einem temporären Ordner (Beispielseiten plus Platzhalter), nie auf `content/pages` |
| `npm run check:boundaries` | gemeinsamer Code ohne `next/*`, ohne feste Farben und Schriften, ohne verbotene Aufrufe |
| `npm run check:next` | prüft das Next Ergebnis: jede Seite statisch, eine H1, canonical, noindex, JSON-LD |
| `npm run check:preview` | prüft `preview-dist`: Dateizahl, Größe, relative Pfade, keine fremden Hosts |
| `npm run qa:preview` / `npm run qa:next` | Prüfung im echten Browser (Playwright, Chrome), mit axe-core. Screenshots in `.qa/` |
| `npm run qa:interaktiv` | Rechner, Anfragestrecke und Viewer im Browser (nach `npm run build:preview`), Screenshots in `.qa/interaktiv/` |
| `npm run seo` | Next Build und SEO Prüfung des erzeugten HTML aller 52 Seiten (`scripts/seo-audit.py`, Regeln im Kopf der Datei und in `03_content/research-seo-2026.md`) |
| `npm run seo:audit` | nur die SEO Prüfung auf dem vorhandenen Build (läuft in `npm run check`) |
| `npm run seo:launch` | baut eine Kopie mit dem Schalter für den Livegang (`SITE_LAUNCH=1`) und prüft, dass dann Index, robots.txt und Kopfzeilen offen sind |
| `npm run lighthouse` | wie `seo:launch`, danach Lighthouse für fünf Seiten in drei Modi: Handy (Standard), Handy streng (CPU Drosselung nach Rechenleistung) und Desktop (`scripts/lighthouse.mjs`, Berichte in `.qa/lighthouse`, Port `LIGHTHOUSE_PORT`) |
| `npm run check` | alles außer Browser: validate, docs:check, boundaries, typecheck, Tests, beide Builds, SEO Prüfung |
| `npm run qa:golive` | Kopfzeilen aus `vercel.json` im Browser (CSP mit 3D Viewer, Strecke, Kontakt) und Versand Ende zu Ende über einen lokalen Webhook |
| `npm run qa` | alle drei Browserprüfungen (vorher bauen). Ports: `QA_PORT_RANGE=9000-9099` |
| `npm run gen` | Bildlisten aus `content/visuals.json` und `public/images` erzeugen, dazu `public/llms.txt` aus den Inhalten (läuft vor dev, build, typecheck automatisch) |
| `npm run gen:icons` | Icon Pfade aus `src/content/icon-map.ts` erzeugen |
| `npm run docs` / `npm run docs:check` | `SCHEMA.md` und `SLOTS.md` erzeugen oder auf Aktualität prüfen |
| `npm run seed` | fehlende Inhaltsdateien anlegen (Beispielseite des Seitentyps aus `content/examples`, sonst kurzer Platzhalter). Überschreibt nie eine vorhandene Datei |

Abnahme: `npm run check && npm run qa && npm run qa:interaktiv`.

## 3. Dateistruktur

```
site/
├── site.config.ts            EINE Stelle: Marke, Domain, Kontakt, Navigation, Preise, Preislogik, Einsatzgebiet, Zuordnungen, launch
├── content/
│   ├── pages/**/*.json       eine Datei je Seite, Dateipfad = Slug (index.json = Startseite, 404.json = Fehlerseite)
│   ├── examples/<typ>.json   eingefrorene Beispielseite je Seitentyp (Quelle für SCHEMA.md)
│   └── visuals.json          Bildplätze: Name, Verhältnis, Motividee, Alternativtext, Kennzeichnung
├── public/
│   ├── images/               Bilder: <Name des Bildplatzes>.webp (Fotos über scripts/pull-images.mjs), og-standard.png
│   └── favicon.*, apple-touch-icon.png, icon-*.png   aus 05_logo/final
├── preview/                  Einstieg der Vorschau (index.html, main.tsx)
├── src/
│   ├── app/                  Next Hülle: layout (next/font/local, Icons), [[...slug]]/page, not-found, robots, sitemap, manifest
│   ├── shell/
│   │   ├── contract.ts       Vertrag zwischen gemeinsamer Basis und Hüllen
│   │   ├── next/             link, navigation, assets, image, visuals, lead, env, content
│   │   └── preview/          dieselben Module, dazu router.ts und App.tsx
│   ├── components/
│   │   ├── layout/           SiteLayout, Header, Footer, Breadcrumbs, Section (keine feste Leiste, siehe Abschnitt 5 Regel 9)
│   │   ├── page/             PageView, Hero, BlockRenderer
│   │   ├── blocks/           eine Komponente je Block (26), Bento.tsx (Kacheln mit großen Zahlen für tech und stats)
│   │   ├── forms/            ContactForm, Felder, Rückmeldung nach dem Absenden
│   │   ├── ui/               Icon, Visual, Inline, Price, CtaLink, PhoneLink, ContentNodes (Tabellen), button.ts
│   │   │   ├── VisualPlaceholder.tsx   Marken Visual je Bildplatz als SVG, ohne Bilddatei
│   │   │   ├── brand-visuals.ts        Grafiken aus 02_design/visuals/brand-visuals.js (TypeScript, Farben als Tokens)
│   │   │   ├── visual-slots.ts         Bildplatz zu Grafik und Plankopf (aus slot-map.json und 04_images/manifest.json)
│   │   │   ├── svg-tree.ts             SVG Text zu React Elementen, ohne innerHTML
│   │   │   └── hyphenate.ts, units.ts  weiche Trennstellen (design-system.md 4.4), Zahl und Einheit zusammen (4.5)
│   │   └── brand/Logo.tsx    Logo „quer kompakt“ aus 05_logo/final, Farben aus Tokens
│   ├── features/
│   │   ├── calculator/       Rechner (Interaktiv Agent, Aussehen UI Agent)
│   │   ├── funnel/           Anfragestrecke (Interaktiv Agent, Aussehen UI Agent)
│   │   ├── shared/           Kacheln, Mengenfeld, Richtpreis Anzeige, Preislogik der Strecke
│   │   └── viewer/           Wärmebild Schieber und Punktwolke (Interaktiv Agent, Aussehen UI Agent)
│   ├── content/              schema.ts (zod), types, page-types, routes, inline, page-index, visuals, fs-loader, icon-map
│   ├── lib/                  pricing, price-mode, track, lead, storage, use-in-view, cn
│   ├── seo/                  metadata.ts, jsonld.ts (ohne Framework)
│   ├── styles/               tokens.css (aus 02_design), theme.css (Tailwind), fonts.css (Sofia Sans), base.css, components.css (tf-*), globals.css
│   └── generated/            Bildlisten (erzeugt, nicht ändern)
├── scripts/                  validate, gen-visuals, gen-icons, gen-docs, check-*, qa-*, test-validator, seed, next.mjs
├── tests/                    Unit Tests
├── ARCHITECTURE.md, FAKTEN_OFFEN.md
└── next.config.ts, vite.config.ts, postcss.config.mjs, tsconfig.json, tsconfig.preview.json
```

## 4. Aliase

| Alias | Ziel | Gesetzt in |
| --- | --- | --- |
| `@/*` | `src/*` | `tsconfig.json`, `tsconfig.preview.json`, `vite.config.ts` |
| `@config` | `site.config.ts` | wie oben |
| `@shell/*` | Next: `src/shell/next/*`. Vorschau: `src/shell/preview/*` | `tsconfig.json` (Next), `tsconfig.preview.json` und `vite.config.ts` (Vorschau) |

`@shell/*` ist der einzige Weg, auf dem gemeinsamer Code etwas nutzt, das je Hülle anders ist. Der Vertrag steht in `src/shell/contract.ts`:

| Modul | Liefert | Next | Vorschau |
| --- | --- | --- | --- |
| `@shell/link` | `AppLink` | `next/link` für interne Ziele | Hash Link, Anker auf derselben Seite als Button |
| `@shell/navigation` | `usePathname`, `useRouteParams`, `useNavigate`, `useSetRouteParams` | `next/navigation`, Parameter als Query | App State, kein pushState |
| `@shell/assets` | `assetUrl("images/x.webp")` | `/images/x.webp` | `./images/x.webp` |
| `@shell/image` | `ShellImage` | `<img>` aus `getImageProps` (srcset, sizes, lazy), Bild mit Vorrang mit `preload` | `<img>` |
| `@shell/visuals` | `visualManifest` | alle Bilder | Bilder innerhalb der Dateigrenze |
| `@shell/lead` | `submitLead(payload)` | POST an `forms.endpoint` (`/api/anfrage`), Ergebnis `sent`, `unconfigured` (503 der Route) oder `error` | immer Ergebnis `preview`, kein Netzwerk |
| `@shell/env` | `SHELL`, `IS_PREVIEW` | `next`, false | `preview`, true |

## 5. Regeln der gemeinsamen Basis

Gilt für `src/components`, `src/features`, `src/content`, `src/lib`, `src/seo`, `site.config.ts`. `npm run check:boundaries` und der Vite Build prüfen das.

1. Keine Importe aus `next/*` oder `vite`, kein `import.meta`, keine direkten Importe aus einer Hülle. Nur `@shell/*`.
2. Farben und Schriften nur über Tokens (Tailwind Klassen aus `theme.css` oder `var(--ds-...)`). Keine Hex Werte, kein `rgb()`, keine `font-family`.
3. Kein `alert`, `confirm`, `prompt`, `window.open`, `pushState`, `replaceState`, kein Download per Skript, kein `fetch` im gemeinsamen Code. `localStorage` nur über `src/lib/storage.ts`.
4. Kein HTML aus Inhalten. Texte laufen über `Inline` (`**fett**`, `[Text](/slug)`, Platzhalter).
5. Komponenten ohne `'use client'` laufen in Next auf dem Server. Wer State, Effekte oder Klicks braucht, setzt `'use client'` in genau diese Datei. Props von Server zu Client müssen serialisierbar sein (keine Funktionen).
6. Anzeige nie über `className` an Komponenten steuern, die ihr `display` selbst setzen (`CtaLink`, `PhoneLink`). Stattdessen ein umschließendes Element mit `hidden sm:block`.
7. Seitliche Slider sind native Scroller (`overflow-x: auto`, `scroll-snap`, Klasse `scroller` in `base.css`).
8. Interne Links immer über `AppLink` oder `CtaLink`, nie als `<a href="/...">`.
9. **Kein dauerhaft sichtbarer Call to Action** (Regel von Joel, 04.12.2026: ein dauerhaft sichtbarer Button drückt die Conversion). Keine feste Leiste, kein Button oder CTA Link in der Kopfzeile, nichts mit `position: fixed` oder `sticky`, das einen CTA trägt. Call to Action Buttons stehen nur im Inhalt, dort wo sie passen (erster Bildschirm, ein Block in der Seitenmitte, Abschluss). Die Kopfzeile darf oben stehen bleiben, trägt aber nur Logo, wenige Navigationspunkte und das Telefonsymbol. Das Feld `options.stickyBar` ist entfallen, der Validator meldet es als Fehler. `qa:preview` und `qa:next` prüfen die Regel an jeder Scrollposition.

## 6. Next Hülle

- **Routing:** eine Route `src/app/[[...slug]]/page.tsx`. `generateStaticParams` liefert alle Slugs aus `content/pages`, `dynamicParams = false`. Jede Seite wird statisch erzeugt, unbekannte Adressen liefern 404.
- **Fehlerseite:** `src/app/not-found.tsx` zeigt `content/pages/404.json`.
- **Metadata:** `generateMetadata` aus `seo` der Seite (`src/seo/metadata.ts`): Title (absolut), Description, canonical, OpenGraph, Twitter, robots.
- **launch:** Schalter `LAUNCH_DEFAULT` in `site.config.ts` (eine Stelle). Solange false: Meta robots `noindex, nofollow` auf jeder Seite, `robots.txt` sperrt alles, Kopfzeile `X-Robots-Tag` (`next.config.ts`). Mit true: Index frei, `robots.txt` erlaubt alles und nennt die Sitemap, keine Kopfzeile. Danke Seite, Fehlerseite und Seiten mit `seo.noindex` bleiben immer draußen. Zum Prüfen ohne Änderung der Datei: `SITE_LAUNCH=1` beim Build (nur Server, `npm run seo:launch`).
- **Sitemap:** `src/app/sitemap.ts`, alle indexierbaren Seiten mit `lastmod` (Stand) und ihren Bildern (`image:image`, auf Übersichten auch die Bilder der Karten).
- **JSON-LD:** `src/seo/jsonld.ts`, ein `@graph` je Seite, Knoten über `@id` verbunden: `Organization` (Marke, Logo, Kontakt, Rechtsträger), `ProfessionalService` (Ort, Bundesland, Land, `areaServed` mit Ländern und Städten, ohne Straße und `geo`, solange nicht bestätigt, ohne Bewertungen), `WebSite`, `WebPage` (AboutPage, ContactPage, CollectionPage je Seitentyp, mit Brotkrumen, Bild, Stand), `Service` (Leistungsseiten, `offers` je Paket mit `valueAddedTaxIncluded: false`), `Article` (Ratgeber), `FAQPage` (wo ein Block `faq` steht, Antworttext gleich dem sichtbaren Text), `BreadcrumbList`. Geprüft gegen schema.org (`scripts/data/schemaorg-vocab.json`, Version 29.4) in `npm run seo`.
- **Stand und Herausgeber:** `siteConfig.editorial` (Stand der Leistungsseiten, Autor als Person erst nach Zustimmung von Joel, sonst die Marke). Sichtbar über `components/page/PageStamp.tsx` (Leistungsseiten am Ende, Ratgeber im ersten Bildschirm) mit `time datetime` und Link auf `/ueber-uns`.
- **Gliederung für Suche und Vorleser:** Jede `section` im main hat `aria-labelledby` auf ihre Überschrift. `Section` bekommt `heading={block.title}`, `BlockHeader` setzt dieselbe id an die H2 (`src/lib/heading-id.ts`). Bilder mit Bildunterschrift sind `figure` mit `figcaption` (`Visual` mit `frame="plankopf"`, `PlanHeadRow`). Tabellen ohne eigene Unterschrift bekommen die Überschrift des Abschnitts als unsichtbare `caption`.
- **Links:** `@shell/link` rendert in der Next Hülle immer ein `a` Element, auch intern (kein `next/link`, kein Prefetch). Grund: rund 150 hydrierte Links und vorab geladene Ziele kosteten am Handy über eine Sekunde Hauptthread. Seitenwechsel laden das fertige statische HTML.
- **Vorschaubilder beim Teilen:** `scripts/gen-og.ts` (Teil von `npm run gen`) zeichnet je indexierbarer Seite ein PNG mit 1200 × 630 px nach `public/og/` (Marke, Zeile je Seitentyp, H1, Domain; Schriften als statische TTF in `assets/og/fonts`, erzeugt von `scripts/og-fonts.py`). Unveränderte Bilder werden übersprungen. `public/og/` liegt nicht im Repository und nicht in der Vorschau. Reihenfolge in `shareImage`: `seo.ogImage`, Karte, Bild des ersten Bildschirms, `og-standard`.
- **Formulare:** `src/app/api/anfrage/route.ts` ist die einzige dynamische Route (alle Seiten bleiben statisch). Logik in `src/server/lead.ts`: Begrenzung je IP, gleiche Herkunft, JSON bis 32 KB, Prüfung mit zod, Honeypot und Zeitprüfung, Weitergabe an `LEAD_WEBHOOK_URL` (optional `LEAD_WEBHOOK_SECRET` als Bearer) und per Resend (`RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`). Erfolg, sobald ein Weg annimmt. Ohne Variablen 503 `unconfigured`. Tests: `tests/lead-route.test.ts`, im Browser `scripts/qa-golive.py`.
- **Vercel:** Root Directory `site`, Framework Next.js, `vercel.json` mit Sicherheits Kopfzeilen (CSP ohne `unsafe-eval`, auf `*.vercel.app` mit Vercel Toolbar), Cache für Bilder und Schriften, Weiterleitung ohne www auf www, Region `fra1`. Node `22.x` (`engines`). Der Build liest nur Dateien in `site/`. Checkliste: `GOLIVE.md` im Wurzelordner.
- **llms.txt:** `public/llms.txt` entsteht in `npm run gen` aus den Inhalten (`scripts/gen-llms.ts`). Google nutzt die Datei nicht, sie schadet nicht.
- **Querverweise (Hub und Spoke):** Leistungs, Branchen und Regionsseiten bekommen automatisch einen Block mit Links, Ratgeber zeigen unter ihrer Linkliste passende Leistungen und weitere Ratgeber (`relatedGroups` und `relatedTitle` in `src/content/page-index.ts`, Zuordnung `industries[...].services` und `services[...].articles` in `site.config.ts`). Die Überschrift nennt das Thema der Seite, nie nur „Passend dazu“. `npm run seo` verlangt mindestens 3 eingehende Links aus dem Inhalt anderer Seiten.
- **Parameter:** `useRouteParams` nutzt `useSearchParams`. Komponenten, die es verwenden, stehen in `<Suspense>` (siehe `FunnelLazy.tsx`). Die Seite bleibt statisch, der Teil entsteht im Browser.
- **Schriften:** Sofia Sans und Sofia Sans Condensed (`@fontsource-variable/*`, nur latin und latin-ext). Next lädt sie über `next/font/local` in `src/app/layout.tsx` (vorgeladen, `font-display: swap`, Variablen `--ds-font-sans-next` und `--ds-font-display-next`). Die Vorschau nutzt die `@font-face` Regeln in `src/styles/fonts.css`. Kein `next/font/google`.
- **TypeScript 5.9:** bewusst festgelegt. Next 15.5 prüft Typen mit der klassischen Compiler Schnittstelle. TypeScript 7 ist dafür nicht getestet.

## 7. Vorschau (Vite)

Harte Regeln, geprüft von `scripts/check-preview.ts` und `scripts/qa-preview.py`:

| Regel | Umsetzung |
| --- | --- |
| eine `index.html` plus eigene Dateien, alle Pfade relativ | `base: './'`, `root: preview/` |
| höchstens rund 60 Dateien, keine über 5 MB | Chunks: `index`, `app`, `content`, `vendor`, dazu nachgeladen `Calculator`, `Funnel`, `PointCloudScene` (Rolldown `codeSplitting.groups`, Nachfolger von `manualChunks`). Bilder: `scripts/gen-visuals.ts` wählt höchstens 24 Bilder (`PREVIEW_MAX_IMAGES`) und nie mehr als 60 minus 16 (HTML, Skripte, Style, Schriften) minus übrige Dateien aus `public/`. Reihenfolge: Startseite und Technik zuerst (Bilder der Drohne), dann nach Nutzung in der Seitenstruktur. Alle anderen Bildplätze zeigen in der Vorschau das Marken Visual, Next bekommt alle Bilder |
| Navigation nur über Hash Namen | `src/shell/preview/router.ts`: `/leistungen/pv-thermografie` wird `#leistungen--pv-thermografie`, Startseite ohne Hash. Kein pushState, keine Query Strings. Parameter und Anker leben als App State |
| reservierte Namen | `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*` werden ignoriert (Seite bleibt stehen). Der Validator verbietet sie als Slug |
| nichts von fremden Hosts | Schriften und Bilder als eigene Dateien, kein Netzwerkcode. QA bricht jede fremde Anfrage ab und meldet sie |
| Formulare | per Skript abgefangen (`preventDefault`), `submitLead` der Vorschau sendet nie. Danke Seite zeigt zusätzlich den Hinweis der Vorschau |
| `tel:` und `mailto:` | Links bleiben, Nummer und Adresse stehen immer auch als Text da (`PhoneLink`, `MailLink`) |
| kein `viewport-fit=cover`, kein AVIF | `preview/index.html`, `gen-visuals.ts` |

Anker auf derselben Seite (`#faq`, Sprunglink) sind in der Vorschau Buttons, weil der Hash der Navigation gehört.

## 8. Inhalte

- **Dateien:** `content/pages/**/*.json`, Dateipfad = Slug. Alle 52 Slugs aus Briefing Abschnitt 9 stehen in `EXPECTED_PAGES` (`site.config.ts`).
- **Schema:** `src/content/schema.ts` (zod 4). Streng: unbekannte Felder sind Fehler. Keine Standardwerte und keine Umformungen, deshalb lädt die Vorschau die Dateien ohne zod.
- **Stabilität:** Copy Agenten schreiben gegen dieses Schema. Felder und Blocktypen nicht umbenennen oder entfernen, nur abwärtskompatibel ergänzen (neue optionale Felder, neue Blöcke).
- **Regeln je Seitentyp:** `src/content/page-types.ts` (Pflichtblöcke, empfohlene Blöcke, schmaler erster Bildschirm). Validator, Darstellung und Doku lesen dieselbe Stelle.
- **Texte:** reiner Text. Auszeichnung und Platzhalter in `src/content/inline.ts`: `{marke}`, `{kurzmarke}`, `{firma}`, `{telefon}`, `{email}`, `{domain}`, `{ort}`, `{gebiet}`, `{preis:<Preis ID>}`. Der erste Preis eines Textfelds bekommt automatisch „zzgl. USt.“ oder „inkl. USt.“, in Listen und Tabellen nur der erste Preis der ganzen Liste oder Tabelle.
- **Platzhalter Seiten:** `"_placeholder": true`. Der Validator zählt sie in der Zeile SUMMARY.
- **Doku:** `npm run docs` erzeugt `03_content/SCHEMA.md` aus Schema, Konfiguration und `content/examples`. Nie von Hand ändern.

### Eine Seite hinzufügen

1. Slug in `EXPECTED_PAGES` eintragen (bei Leistung, Branche, Region, Ratgeber reicht der Eintrag in der jeweiligen Liste in `site.config.ts`).
2. Datei `content/pages/<slug>.json` anlegen (`npm run seed` legt fehlende Platzhalter an).
3. Bei Bedarf Navigation in `site.config.ts` (`nav`) ergänzen.
4. `npm run validate`, `npm run docs`.

Beide Hüllen finden die Seite von selbst.

### Einen Block hinzufügen

1. `src/content/schema.ts`: Block als `z.strictObject` mit `type: z.literal('name')` anlegen, in `BlockSchema` und `BLOCK_TYPES` eintragen. Jedes Feld mit Beschreibung und Empfehlung (`text(...)`).
2. `src/components/blocks/NameBlock.tsx` schreiben (Rahmen `Section`, Kopf `BlockHeader`).
3. `src/components/page/BlockRenderer.tsx`: Fall ergänzen. TypeScript meldet einen Fehler, solange er fehlt.
4. Regeln für den Seitentyp in `src/content/page-types.ts`, Sonderregeln in `scripts/validate.ts` (`checkBlocks`).
5. Beispiel in eine Datei unter `content/examples` aufnehmen, `python3 scripts/format-examples.py`, `npm run docs`.

### Weitere Handgriffe

| Aufgabe | Stelle |
| --- | --- |
| Name, Kurzform, Domain ändern | `site.config.ts`: `BRAND_NAME`, `BRAND_SHORT`, `DOMAIN`. Danach `npm run validate` (Titles zählen den Namen mit) |
| Preis ändern | `site.config.ts`: `prices`. Wirkt in Texten (`{preis:...}`), Preistabelle, Paketen, Rechner, JSON-LD |
| Neue Leistung | `site.config.ts`: `services` (Label, Icon, Preise, `calc`), Zuordnung in `industries`, Inhaltsdatei, Bildplatz |
| Neues Icon | `src/content/icon-map.ts`, dann `npm run gen:icons` und `npm run docs` |
| Neuer Bildplatz | `content/visuals.json`, dann `npm run docs` |
| Livegang | Checkliste `GOLIVE.md` im Wurzelordner: `LAUNCH_DEFAULT = true` in `site.config.ts`, Umgebungsvariablen für den Versand bei Vercel, vorher `FAKTEN_OFFEN.md` abarbeiten |

## 9. Für den UI Agenten

**Tokens:** `src/styles/tokens.css` ist die einzige Stelle für Farben, Schrift, Radius, Schatten, Abstände. Die Werte kommen aus `02_design/tokens.css` (design-system.md), die Namen der Variablen sind geblieben. Neue Tokens zusätzlich in `src/styles/theme.css` abbilden. Farben der Marken Visuals stehen als `--ds-viz-*` (51 Stufen der Wärmebild Skala `--ds-viz-t00` bis `-t50`) fest in `:root` und wechseln in dunklen Blöcken nicht mit.

**Tailwind 4:** `theme.css` bildet Tokens mit `@theme inline` auf Klassen ab. Die Standardpaletten sind abgeschaltet, es gibt nur diese Klassen:

| Art | Klassen (Beispiele) | Token |
| --- | --- | --- |
| Flächen | `bg-bg`, `bg-surface`, `bg-muted`, `bg-strong`, `bg-contrast` | `--ds-color-bg`, `-surface`, `-surface-muted`, `-surface-strong`, `-contrast` |
| Text | `text-ink`, `text-ink-muted`, `text-ink-subtle`, `text-on-contrast` | `--ds-color-ink` ... |
| Linien | `border-line`, `border-line-strong` | `--ds-color-line` ... |
| Marke | `bg-brand`, `hover:bg-brand-hover`, `text-on-brand`, `bg-brand-soft`, `text-link` | `--ds-color-brand` ... |
| Akzent und Zustände | `bg-accent`, `text-success`, `bg-warning-soft`, `border-info`, `outline-focus` | `--ds-color-accent`, `-success`, `-warning`, `-danger`, `-info`, `-focus` |
| Signal und Glühen (Flugmodus) | `bg-signal`, `text-signal`, `text-on-signal`, `bg-ground`, `bg-ultra` | `--ds-color-signal`, `-on-signal`, `-ground`, `-ultra`, `-glow` |
| Wärmebild Verlauf | `from-thermal-1` ... `to-thermal-5` | `--ds-color-thermal-1` bis `-5` |
| Schrift | `font-sans`, `font-display`, `font-mono`, `font-heading`, `text-h1`, `text-h2`, `text-h3`, `text-lg` ... | `--ds-font-*`, `--ds-text-*` |
| Form | `rounded-sm` bis `rounded-xl`, `rounded-pill`, `shadow-sm` bis `shadow-lg` | `--ds-radius-*`, `--ds-shadow-*` |
| Maße | `px-gutter`, `py-section`, `py-section-sm`, `mb-head`, `h-header`, `min-h-tap`, `max-w-page`, `max-w-narrow` | `--ds-space-*`, `--ds-container*`, `--ds-header-h`, `--ds-tap` |

**Ton eines Blocks:** Jeder Block trägt `data-tone` (`default`, `muted`, `contrast`). In `tokens.css` wechseln dafür die Variablen. Komponenten brauchen keine eigenen Varianten für dunkle Flächen.

**Haken für Gestaltung und Tests** (bitte erhalten): `data-block="<Blocktyp>"`, `data-hero`, `data-tone`, `data-page-type`, `data-page-slug`, `data-site-header`, `data-intent`, `data-variant`, `data-feature`, `data-visual`, `data-price`, `data-reveal` (dezente Einblendung), `data-span`, `data-size`, `data-mobile` (Kacheln im Bento Raster). `data-sticky-bar` und `data-sticky-hide` sind mit der festen Leiste entfallen und dürfen nicht wiederkommen.

**Dateien des UI Agenten:** alles unter `src/styles/`, `src/components/**` (Aussehen, nicht die Props), besonders `src/components/ui/button.ts` (alle Buttons an einer Stelle), `src/components/brand/Logo.tsx` (Logo aus `05_logo/final`, der Name kommt weiter aus `site.config.ts`), `src/components/ui/VisualPlaceholder.tsx` mit `brand-visuals.ts` und `visual-slots.ts` (Marken Visual für fehlende Bilder), `src/styles/components.css` (Muster mit Präfix `tf-`), Icons und Favicons in `public/`.

**Schrift wechseln:** Paket `@fontsource-variable/<name>` installieren, in `src/styles/fonts.css` die `@font-face` Regeln anpassen (nur latin und latin-ext, damit die Vorschau wenige Dateien hat), die beiden `localFont` Aufrufe in `src/app/layout.tsx` umstellen, `--ds-font-sans` und `--ds-font-display` in `tokens.css` setzen.

**Fassung Flugmodus (07.12.2026, Joel: „mehr Animationen, geile Designs, große Schrift und moderner“). Geht den Fassungen Apple und Go Live vor, wo sie widersprechen.** Konzept auf einer Seite: `02_design/redesign-flugmodus.md`. Stile: `src/styles/flug.css`.

| Thema | Umsetzung |
| --- | --- |
| Töne | Die Seite ist dunkel. `data-tone`: `default` Nachtgrund `#0B0919`, `contrast` Bühne in Nachtviolett, `muted` heller Kontrast in Silbergrau (höchstens ein Drittel), `signal` vollflächig Signalgelb mit Schrift in Nachtviolett. `PageView` verteilt die Töne je Seite (`surfaces`): Abschluss und die drei Riesenwörter gelb, Preise, Ergebnis, Vergleich, Zusagen und Team hell, Technik, Demo, Kennzahlen, Fragen, Rechner, Strecke und Kontakt auf der Bühne, alles andere auf dem Grund. Der Ton der Inhalte (`tone`) ist nur noch ein Hinweis |
| Schrift | Überschriften Sofia Sans Condensed 800, Zeilenhöhe 0,92, Laufweite −0,028 em. `text-h1` (Startseite, bis 136 px), `text-h1-lg`, `-md`, `-sm` nach Länge der H1 (`Hero.tsx`), `text-h2` bis 88 px, `text-giant` für Riesenwörter |
| Erster Bildschirm | `page/Hero.tsx`: Text links (Etikett, H1, Satz, Preis, Pillen), Foto im Sucher mit Eckwinkeln und Anzeige (`page/Hud.tsx`, `aria-hidden`). Startseite als angeheftete Scroll Szene (`data-variant="scene"`): Bühne `position: sticky` in einem 260 svh hohen Bereich. **Text und Buttons liegen nicht in der angehefteten Ebene**, sie scrollen weg (Regel kein dauerhaft sichtbarer CTA, `qa:preview` prüft das). Das Wärmebild entsteht im Browser aus dem Foto (`ThermalLayer`, Canvas mit den Tokens `thermal-1` bis `-5`, kein zweites Bild) |
| Bewegung | `layout/Motion.tsx`, eine kleine Insel für alle Seiten: `data-reveal` (leer, `lines`, `img`, `stagger`) setzt beim Eintritt `data-rv`, `data-fx="view"` oder `"pin"` liefert den Scrollfortschritt `--p` (mit `animation-timeline` ohne Skript, sonst per Skript), `data-count` zählt Zahlen einmal hoch, dazu der Cursor Punkt. Mit `prefers-reduced-motion` und ohne Skript steht alles an seinem Platz. Animiert werden nur `transform`, `opacity` und `clip-path` |
| Buttons | Pillen, Hauptbutton in Signalgelb mit Pfeil im Kreis (`CtaLink`, `ArrowDisc`), auf Gelb umgekehrt. Zweite Aktion im ersten Bildschirm als Pille mit feiner Linie (`CtaRow pills`), sonst Link mit Pfeil und wachsender Linie (`tf-ul`) |
| Kopfzeile | `position: fixed`, über dem ersten Bildschirm durchsichtig, danach Nachtgrund mit Unschärfe, fährt beim Runterscrollen weg (`data-hidden`) und beim Hochscrollen zurück. Menü am Handy als Vollbild mit riesigen Punkten. Weiter ohne Button |
| Neue Bausteine | `ui/Carousel.tsx` (Karussell, `pageList` mit `layout: "carousel"`), `ui/Marquee.tsx` (Laufband), `trust` mit `layout: "words"` (drei Riesenwörter auf Gelb, Feld `word`), `Label` und `Surface` in `layout/Section.tsx`, Klassen `tf-glow`, `tf-callout`, `tf-finder`, `tf-price`, `tf-step` |
| Bilder | Marken Visuals stehen im Ton Nacht (Standard in `Visual`), Bildbänder mit Eckwinkeln und leiser Parallaxe |

**Apple Fassung (04.12.2026, Joels Rückmeldung „ein bisschen im Apple Style, weil es zur Drohne passt“):** sehr ruhig und präzise. Erster Bildschirm zentriert: kleine Zeile, große kurze H1 (`text-h1`, 38 bis 80 px, Laufweite `--ds-tracking-display`), ein Satz darunter (`text-lead`), Hauptbutton als gelbe Pille mit Link „Beispielbericht ansehen ›“ daneben, darunter das große Bild (`tf-stage`, am Handy randlos). Blöcke, die etwas zeigen (Technik, Kennzahlen, Preise, Ablauf, Demo, Karten, Abschluss), haben einen zentrierten Kopf (`BlockHeader center`). Lesetext (Fragen, Text, Formulare) bleibt linksbündig. Flächen: Weiß und Papierviolett im Wechsel, dazu einzelne tiefdunkle Abschnitte in Nachtviolett nur für Technik. Kacheln im Bento Raster (`blocks/Bento.tsx`, Klassen `tf-bento`, `tf-tile`) mit großen Zahlen, Radius 28 px, ohne Linien. Weiche große Radien (Tokens `--ds-radius-*`: 8, 12, 20, 28 px, Pille). Buttons sind Pillen, zweite Aktionen Links mit Pfeil („Mehr erfahren ›“, Icon `chevron-right`, ohne Unterstreichung, beim Zeigen unterstrichen). Links im Fließtext bleiben unterstrichen. Dezente Einblendung beim Scrollen über `data-reveal` und `tf-stage` (CSS `animation-timeline: view()`, nur Bewegung, keine Deckkraft, ohne Skript, aus bei `prefers-reduced-motion`).

**Go Live Fassung (07.12.2026):** Weiß und Silbergrau `#F5F5F7` im Wechsel, Hauptbutton als Pille in Ultraviolett statt Signalgelb, Übersichten und Querverweise als Fotokacheln (`ui/PhotoTile.tsx`, `photoGrid`, Klassen `tf-pgrid`, `tf-pstrip`, `tf-ptile`), Bühnenbilder und Bildbänder bis 1360 px (`Section width="wide"`, `--ds-container-wide`), Karten der Anwendungsfälle zeigen das Bild der verlinkten Seite (`summaryForHref`). Neue Bildplätze: `04_images/neue-slots-golive.json`. Einzelheiten: `02_design/design-system.md` Abschnitt 0.2.

**Hauptbutton:** Nur der Button mit dem Wortlaut aus `siteConfig.primaryCta` und Ziel Rechner trägt die Aktionsfarbe (Go Live: Ultraviolett, vorher Signalgelb) (`ctaVariant` in `CtaLink.tsx`, `data-variant="action"`). Höchstens drei gelbe Buttons je Seite, alle im Inhalt: erster Bildschirm, EIN Block in der Seitenmitte (zuerst ein Preisblock, sonst der Block mit Hauptaktion nahe der Mitte) und Abschlussblock. `PageView` vergibt das Gewicht je Block über `CtaEmphasisProvider` (`ui/cta-emphasis.tsx`), alle anderen „Preis berechnen“ Stellen erscheinen als Link mit Pfeil (`variant: link`, `data-intent` bleibt). Zweite Aktionen sind immer Links mit Pfeil. Preiskarten tragen nur einen dezenten Link, darunter steht ein gemeinsamer Hauptbutton. **Nie dauerhaft sichtbar** (Abschnitt 5, Regel 9): keine feste Leiste, kein CTA in der Kopfzeile oder im Menü.

**Telefon:** in der Kopfzeile nur als Symbol (`aria-label` „Anrufen: …“), im Menü am Handy als Nummer, einmal im Abschlussblock, in der Fußzeile und auf `/kontakt`. Rechner, Anfragestrecke, erster Bildschirm und Zwischenblöcke zeigen keine Nummer (Ausnahme: Rückmeldung bei Versandfehler in `LeadStatus`).

**Ruhige Regeln in `PageView`:** Töne (`toneFor`): Der Block `tech` steht immer dunkel (`contrast`), `stats` und `viewer` nur, wenn die Inhalte `contrast` setzen. Nie zwei dunkle Abschnitte hintereinander, jeder andere Block mit `contrast` wird `muted`. Der Abschlussblock ist hell und zentriert, die Fußzeile Papierviolett. Ein Rechner direkt nach einem Preisblock steht zugeklappt (`details`) und teilt dessen Fläche. Feld `band` (alle Blöcke, optional): breites Bild über dem Block (`ui/VisualBand.tsx`, Handy 4 zu 3 randlos, Desktop 21 zu 9). Bilder stehen ohne Rahmen, darunter eine dezente Zeile (`PlanHeadRow`, `data-plankopf`: „Beispieldarstellung“, „Schematische Darstellung“, die Kennzeichnung des Fotos oder die feste Zeile des Bildplatzes aus `visual-slots.ts`, Feld `caption`).

**Bilder der Drohne:** Bildplätze `drohne-hero-dunkel` (Startseite, Abschnitt Matrice 5T), `drohne-hero-hell` (erster Bildschirm `/technik`), `drohne-gondel` (Technikblock `/technik`), `drohne-draufsicht` (Bildband `/technik`). Es ist die eigene neutrale Drohne des Render Agenten, kein Nachbau der DJI Matrice 5T. Unter jedem dieser Bilder steht fest „Symbolbild. Echte Aufnahmen der eigenen Maschine folgen.“ (`DROHNE_CAPTION` in `visual-slots.ts`). Solange die Datei fehlt, zeigt der Platz die Grafik der eigenen Drohne (`brand-visuals.ts`, Funktion `drohne`).

**Bleibt, wie es ist:** Props und Namen der Komponenten, Schema, `@shell/*`, sichtbarer Fokus (`:focus-visible` in `base.css`, folgt der Pille), `prefers-reduced-motion`, Mindestgröße der Tippflächen (`min-h-tap`), genau eine H1 (nur in `Hero`), Reihenfolge Text vor Bild im ersten Bildschirm auf dem Handy.

**Layout heute:** Die Kopfzeile (56 px, Weiß leicht durchscheinend mit Unschärfe, nach dem Scrollen eine feine Linie) bleibt in allen Größen oben stehen und ist ruhig: Logo, am Desktop Leistungen (Menü auf Klick), Technik, Preise, Projekte, Über uns (`headerNav` in `layout/nav-data.ts`), Telefonsymbol. Kein Button, kein CTA Link. Am Handy: Logo, Telefonsymbol, Menü. Das Menü ist ein ruhiges Vollbildmenü mit großen Punkten (Leistungen und Branchen klappen auf), darunter kleine Punkte (Einsatzgebiet, Partnerprogramm, Kontakt, Anfrage als schlichter Link) und die Telefonnummer. Kein gelber Button im Menü.

Nach Änderungen: `npm run check && npm run qa`. Die Browserprüfung enthält axe-core (Kontraste, Namen, Bereiche).

## 10. Interaktive Teile (Rechner, Anfragestrecke, Viewer)

Ordner `src/features/{calculator,funnel,shared,viewer}`, Besitzer Interaktiv Agent, Aussehen UI Agent. Jeder Ordner hat eine `index.ts` als öffentliche Schnittstelle und `types.ts` mit den Props. Recherche mit Quellen: `src/features/RESEARCH.md`. Prüfung im Browser: `python3 scripts/qa-interaktiv.py` (nach `npm run build:preview`, Screenshots in `.qa/interaktiv/`).

| Teil | Block | Eingabe | Dateien |
| --- | --- | --- | --- |
| Rechner | `calculator` (`service`, `services`, `note`, neu `start`) | `CalculatorProps { block }` | `calculator/Calculator.tsx`, Zustand `calculator/model.ts` |
| Anfragestrecke | `funnel` (`service`, `steps`, `assurances`, `submitLabel`, `privacyNote`) | `FunnelProps { block }` | `funnel/Funnel.tsx`, Logik `steps.ts`, `validate.ts`, `draft.ts`, `prefill.ts`, `summary.ts` |
| Gemeinsam | | | `shared/quote.ts` (Richtpreis), `travel.ts` und `use-travel.ts` (Anfahrtszone), `questions.ts` (Fragen in Alltagssprache), `quantity.ts`, `ui.tsx` (Kacheln, Menge, Ort, Textfeld), `QuoteView.tsx` |
| Wärmebild Schieber | `viewer`, `mode: thermal-slider` | `ThermalSliderProps { data, visible, thermal }` | `viewer/ThermalSlider.tsx` |
| Punktwolke | `viewer`, `mode: pointcloud` (`pointcloud.scene`, `poster`, `facts`) | `PointCloudProps { data, poster }` | `viewer/PointCloudLoader.tsx`, `PointCloudScene.tsx` (einzige Datei mit three.js), `scenes.ts`, `colors.ts`, `preview2d.ts`, Schalter `config.ts` |

### Rechner

* Fragt nur, was den Preis ändert (`calculatorFields`): Variante, Menge mit Schnellwahl in Alltagssprache (`calc.quantity.presets`), Regler und Zahlenfeld, Optionen, Art des Objekts nur dort, wo sie den Preis ändert (Gebäudethermografie: Gebäudeart, „Halle, Wohnanlage oder mehrere Gebäude“ steht als Zeile „auf Anfrage“ und macht den Preis zum „ab“ Preis; Wildschaden Doku: bis oder über 5 Hektar). Ort oder Postleitzahl ist freiwillig und liefert die Anfahrtszone.
* Preis sofort nach jeder Eingabe, Aufschlüsselung in Zeilen Grundpaket, Menge, Option, Anfahrt (`buildQuote`, `quoteFor`). Netto und brutto über `usePriceMode()` und den Umschalter `PriceModeToggle`. Fester Satz am Preis: „Richtpreis, verbindlich nach kurzer Prüfung vor dem Flug“ (`QUOTE_LABEL`). Am Handy bleibt eine kleine Preiszeile beim Ausfüllen sichtbar (`data-calculator-bar`).
* Der erste Button in `[data-calculator-result]` führt mit allen Angaben in die Strecke (`funnelParamsFor`: `leistung`, `variante`, `kwp`/`m2`/`hektar`, `optionen`, `objekt`, `ort`, `kunde`). Kitzrettung: „Kitzrettung anfragen“, kostenlos.
* Neu und optional im Block: `start` mit `variant`, `quantity`, `options`, `kind`, `place` (nur zusammen mit `service`). Damit wird der Rechner zum Rechenbeispiel, zum Beispiel `"start": { "quantity": 300, "place": "Trier" }`. Unpassende Werte ignoriert der Rechner (`startState`).

### Anfragestrecke

* Vier feste Schritte. Handy (unter 768 px): eine Frage je Bildschirm, Text „Frage 2 von 3“. Desktop: die Fragen eines Schritts zusammen. `data-step` ist immer der Schritt (1 bis 4), `data-screen` der Bildschirm.
* Fortschritt springt früh (12, 45, 70, 88 %, `progressFor`), der Text „Schritt 2 von 4“ bleibt exakt. Buttons nennen ihr Ziel („Weiter zu Ort und Zeitraum“). „Zurück“ auf jedem Bildschirm außer dem ersten.
* Prüfung erst bei „Weiter“, danach bei jeder Eingabe neu. Meldung am Feld (`data-field-error`, `aria-invalid`, `aria-describedby`), Fokus ins erste Feld mit Meldung. Nach jedem Wechsel liegt der Fokus auf der Überschrift des Bildschirms.
* Schritt 4: Richtpreis (`data-funnel-estimate`), „Ihre Angaben“ mit „Ändern“ je Zeile (danach „Weiter zum Richtpreis“ direkt zurück), Kontakt (Name, E-Mail oder Telefon, Firma und Nachricht freiwillig), Absenden „Festpreis anfordern“, daneben „Rückruf anfordern“ (braucht nur die Telefonnummer). Nur ein `button[type=submit]` je Bildschirm.
* Entwurf: Antworten und Position über `src/lib/storage.ts` (Schlüssel `anfrage-entwurf`, 7 Tage), Kontaktdaten nur im Arbeitsspeicher. Vorbelegung aus Adresse oder Block hat Vorrang. Mit vorbelegter Leistung beginnt die Strecke bei Schritt 2.
* Kitzrettung: eigene kurze Strecke (Fläche, Ort, Mähtermin, Kontakt), kostenlos, ohne Zeitraum und ohne Frage nach Unternehmen oder privat. Link: `/anfrage?leistung=wild-und-landwirtschaft&variante=kitzrettung`.
* Neue Parameter: `objekt` (Art des Objekts, in `siteConfig.funnelParams`), `hektar` bei der Wildschaden Doku wird zu „bis 5“ oder „über 5 Hektar“.
* Versand nur über `submitLead()`. `sent`: Entwurf löschen, Danke Seite. `preview` und `unconfigured`: Hinweis über `LeadStatus`, kein Seitenwechsel, kein behaupteter Versand. Schutz: `Honeypot` und `looksLikeBot`.

### Wärmebild Schieber

Links Wärmebild, rechts Foto. Ziehen am Griff oder im Bild, Tippen setzt die Kante, verstecktes `input type="range"` (Pfeile, Bild auf und ab, Pos1, Ende, Fokusring am Griff). Am Touchgerät bewegt sich die Kante erst bei waagerechter Bewegung (`touch-action: pan-y pinch-zoom`). Tasten „Foto“, „Vergleich“, „Wärmebild“. Befunde als nummerierte Punkte (`data-finding`, Farbe nach `severity`) und als Liste darunter. Kennzeichnung im Bild „Beispieldarstellung“, darunter eine Zeile mit der Bildunterschrift (`data-plankopf`).

### Punktwolke

* Laden in zwei Stufen: Bild aus den Inhalten, in der Nähe des sichtbaren Bereichs ein Standbild derselben Szene mit Canvas 2D (`preview2d.ts`, ohne three.js), nach Klick auf „Punktwolke laden“ die 3D Szene. Schalter in `viewer/config.ts` (`load: 'click' | 'near'`, `autoRotate`, `reveal`, Pixeldichte, Punktzahl).
* Szenen (`pointcloud.scene`): `halle`, `wohnhaus` (PV Dach), `gelaende` (Erdhaufen, Baugrube), `neubau` (Baulücke mit geplantem Neubau in eigener Farbe), `dach` (Dachaufsicht mit vier Beispielbefunden). Unbekannte Namen werden zur Halle. Berechnet, keine Kundendaten. Kennzeichnung im Bild „Demo, berechnete Szene“.
* Ansichten Foto, Wärme, Höhe (Mischung im Shader, 450 ms, bei weniger Bewegung sofort). Drehen mit Maus, Finger (waagerecht), Pfeiltasten und Tasten, Zoom mit Plus und Minus, „Strecke messen“ (zwei Punkte, „etwa 9,7 m“), „Zurücksetzen“. Keine Drehung von selbst. Einmaliger Aufbau nach dem Klick (1,2 s), bei weniger Bewegung aus.
* Pixeldichte höchstens 2 (Handy 1,5), 110.000 Punkte (Handy 60.000). Gezeichnet wird nur bei Bewegung, außerhalb des sichtbaren Bereichs und bei verborgenem Tab steht die Schleife. Beim Verlassen: `dispose()` für Geometrie, Material, Renderer, dazu `forceContextLoss()`. Ohne WebGL: Standbild und Hinweis.
* Farben nur aus Tokens: Foto je Material `--ds-scene-<material>`, sonst ein vorhandenes Token (Gras `--ds-color-success`, Erde `--ds-color-warning`, Ziegel `--ds-color-danger`, Planung `--ds-color-accent` …, Liste in `colors.ts`). Wärme und Höhe: `--ds-color-thermal-1` bis `-5`, in OKLab gemischt. Fläche hinter der Szene: `bg-contrast`.

### Messwerte (Vorschau Build, 04.12.2026)

| Chunk | Größe | gzip | lädt |
| --- | --- | --- | --- |
| `Calculator` | 7 KB | 3 KB | Seiten mit Rechner |
| `Funnel` | 23 KB | 8 KB | /anfrage |
| `use-travel` (Richtpreis, Bedienteile) | 18 KB | 6 KB | mit Rechner oder Strecke |
| `plz-table` | 9 KB | 5 KB | erste Eingabe im Feld Ort |
| `preview2d` (Szenen, Standbild) | 17 KB | 7 KB | Punktwolke in der Nähe |
| `PointCloudScene` (three.js) | 546 KB | 136 KB | Klick auf „Punktwolke laden“ |

Szene berechnen: rund 1 µs je Punkt (110.000 Punkte etwa 0,15 s). Vorschau: 23 von 60 Dateien.

### Haken für Prüfungen (bitte erhalten)

`[data-feature='calculator']`, `[data-calculator-result]` (erster Button führt in die Strecke), `[data-feature='funnel']` mit `data-step` 1 bis 4, `[data-funnel-estimate]`, `[data-funnel-summary]`, `aside` mit der gewählten Leistung, Buttons mit „Weiter“ und „Zurück“, Feld „Ort oder Postleitzahl“, Felder „Name“ und „E-Mail“, `[data-lead-state]`, `[data-choice-group]`, `[data-tile]`, `[data-preset]`, `[data-field]`, `[data-thermal-stage]`, `[data-finding]`, `[data-pointcloud]`, `[data-pointcloud-ready]`, `canvas[data-webgl]`, `[data-pointcloud-marker]`, `[data-plankopf]`. Geprüft von `scripts/qa-preview.py`, `scripts/qa-next.py` und `scripts/qa-interaktiv.py`.

### Offene Annahmen (vor dem Livegang von Joel zu bestätigen)

Schnellwahl Werte (typische Größen, ändern keinen Preis), Anfahrt bei Abos je Flug, über 150 km „auf Anfrage“, große Objekte bei der Gebäudethermografie „auf Anfrage“, Kilometer aus Luftlinie mal 1,3 (immer „etwa“), Texte der Beispielbefunde in der Szene `dach`. Alle Preise mit Stern im Briefing bleiben Vorschläge (`proposed`).

## 11. Messpunkte

`track(event, props)` in `src/lib/track.ts` ist absichtlich leer. Es ist kein Tracker eingebaut.

| Ereignis | Wann | Angaben |
| --- | --- | --- |
| `cta_click` | Klick auf einen CTA (`CtaLink`) | `intent`, `location`, `label`, `href` |
| `phone_click` | Klick auf eine Telefonnummer | `location` |
| `calculator_start` | erste Eingabe im Rechner | `service` |
| `calculator_result` | Rechner zeigt einen Richtpreis | `service`, `net`, `kind` |
| `funnel_step` | Schritt der Anfragestrecke erreicht | `step` (1 bis 4), `service` |
| `lead_submit` | Formular abgeschickt | `kind` (funnel, callback, message), `service`, `status` |

## 12. Wer besitzt welche Dateien

| Datei oder Ordner | Besitzer | Andere |
| --- | --- | --- |
| `content/pages/**` | Copy Agenten | niemand sonst ändert Texte. Skripte überschreiben nie Dateien ohne `_placeholder` |
| `03_content/SCHEMA.md`, `04_images/SLOTS.md` | erzeugt (`npm run docs`) | nicht von Hand ändern |
| `content/visuals.json` | Website Architekt | Bild Agent und UI Agent dürfen `alt` und `label` anpassen und Bildplätze ergänzen |
| `content/examples/**` | Website Architekt | nur lesen |
| `public/images/**` | Bild Agent | UI Agent |
| `src/styles/**`, `src/components/brand/**`, `src/components/ui/VisualPlaceholder.tsx`, `public/favicon.svg` | UI Agent | |
| `src/components/**` (Aussehen) | UI Agent | Struktur und Props: Website Architekt |
| `src/features/**` | Interaktiv Agent | UI Agent für das Aussehen |
| `src/content/schema.ts`, `src/content/page-types.ts`, `scripts/validate.ts` | Website Architekt | nur abwärtskompatibel ergänzen |
| `site.config.ts` | Website Architekt | Preise und Angaben nur nach Bestätigung durch Joel |
| `src/shell/**`, `src/app/**`, `preview/**`, `vite.config.ts`, `next.config.ts`, `scripts/**` | Website Architekt | |
| `src/lib/pricing.ts`, `src/lib/lead.ts`, `src/lib/track.ts` | Website Architekt | Interaktiv Agent ergänzt abwärtskompatibel |

## 13. Später: Payload CMS 3

- Seiten werden eine Collection `pages` mit `slug`, `type`, Gruppen `seo` und `hero`, Feld `sections` vom Typ Blocks. Jeder Blocktyp aus `schema.ts` wird ein Payload Block mit demselben Slug und denselben Feldnamen. Inhaltsknoten werden Blocks oder Lexical.
- `src/app/*` wandert nach `src/app/(frontend)/`, Payload liegt in `src/app/(payload)/`.
- Nur `src/shell/next/content.ts` ändert sich: statt Dateisystem die Local API von Payload, Ergebnis weiter durch `PageSchema`. Komponenten, Validator und Vorschau bleiben.
- Die JSON Dateien dienen dann als Erstbefüllung (Seed).

## 14. Prüfungen im Überblick

| Prüfung | Was sie sichert |
| --- | --- |
| `validate` | Inhalte: Schema, alle 52 Slugs vorhanden, Links und Anker, Title bis 60, Description 120 bis 155, eine H1, keine Gedankenstriche, kein HTML, Platzhalter, Regeln je Block und Seitentyp |
| `test`, `test:validator` | Preislogik gegen Briefing Abschnitt 4, Hash Namen, Auszeichnung, 42 Fälle für den Validator (zwei davon: `options.stickyBar` ist ein Fehler) |
| `check:boundaries` | Regeln der gemeinsamen Basis (Abschnitt 5) |
| `check:next` | 52 Seiten statisch, Metadaten gleich den Inhalten, JSON-LD je Seitentyp, robots, Sitemap |
| `check:preview` | Regeln der Vorschau an den gebauten Dateien |
| `qa:preview` | Seiten in 390x844 und 1440x900, Konsole, Netz, Hash Navigation, Strecke, Rechner, Formulare, Tastatur, axe-core auf 16 Seiten und offenen Zuständen. Kein dauerhaft sichtbarer CTA: auf Startseite, Leistung, Preise und Technik an sieben Scrollpositionen kein CTA in einem Element mit `position: fixed` oder `sticky`, keine CTA in der Kopfzeile, höchstens drei gelbe Buttons |
| `qa:next` | Statuscodes, 404, robots, Sitemap, Navigation, Query Parameter (über den Hauptbutton im ersten Bildschirm), Kopfzeile ohne CTA, Formular ohne Versand, axe-core |

Die Browserprüfungen hängen an Merkmalen der Komponenten und nicht an Texten. Sie bleiben gültig, wenn Copy Agenten Seiten neu schreiben.

## 15. Bekannte Lücken

- Fotos fehlen in `public/images`. Die 22 Fotos liegen nur bei Higgsfield, die Arbeitsumgebung erreicht die Bildserver nicht. Einmal `node scripts/pull-images.mjs` auf einem Rechner mit Internet, danach `npm run gen` und `npm run docs`. Bis dahin zeigt jeder Bildplatz sein Marken Visual (SVG aus `VisualPlaceholder.tsx`), Alternativtext und Kennzeichnung „Symbolbild, mit KI erzeugt“ stehen schon in `content/visuals.json`.
- Formulare: Die Route `/api/anfrage` steht, sendet aber erst, wenn bei Vercel `LEAD_WEBHOOK_URL` oder die drei Resend Variablen gesetzt sind (`GOLIVE.md`). Bis dahin sagt das Formular ehrlich, dass der Versand noch nicht eingerichtet ist.
- Tempo: Lighthouse am 07.12.2026 abwechselnd gegen den Stand vorher gemessen (`03_content/SEO_AUDIT.md`, Abschnitt 7, Rohdaten `03_content/lighthouse-2026-12-07.json`): Handy 97 bis 100, Handy streng 90 bis 99, Desktop 100, SEO, Barrierefreiheit und Best Practices je 100, CLS 0. Die früheren 76 bis 82 entstanden unter Last durch einen parallelen Render Auftrag. Grenze bleibt die Total Blocking Time durch React und den App Router.
- Kein ESLint eingerichtet. Typen prüft `tsc`, Regeln prüft `check:boundaries`.
- Vorschaubild beim Teilen: je indexierbarer Seite eine eigene Karte 1200 × 630 PNG aus `scripts/gen-og.ts` (Abschnitt 6). `og-standard.png` bleibt Ersatz für Seiten ohne Karte.
- Die Karte des Einsatzgebiets (`einsatzgebiet-karte`) setzt die Orte nach gerundeten Koordinaten, ohne Kartengrundlage. Vor dem Livegang einmal gegen eine Karte prüfen.
- Die Vorschau lädt die Schriften ohne Vorladen (`font-display: swap`, Ersatzschrift mit angepassten Maßen gegen Sprünge). Next lädt sie vor.
- Next schreibt den Inhalt jeder Seite zweimal ins HTML (Markup und RSC Daten). Die Startseite hat rund 650 KB HTML, gezippt rund 110 KB. Gemessen am Handy (gedrosselt): LCP rund 1,1 s, CLS unter 0,01.
- Offene Wünsche der Copy Agenten (`03_content/SCHEMA_WUENSCHE.md`): Start mit Bruttopreisen auf Seiten für Privatkunden und ein Platzhalter für Bruttopreise in Title und Description (rechtlich zu prüfen), Rechtsträger und Anschrift (von Joel zu bestätigen).
