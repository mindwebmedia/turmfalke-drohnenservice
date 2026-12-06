/**
 * Erzeugt die beiden Dokumente für Copy Agenten und Bild Agenten aus den Quellen im Projekt.
 *
 *   /home/claude/company/03_content/SCHEMA.md   aus src/content/schema.ts, site.config.ts, content/examples
 *   /home/claude/company/04_images/SLOTS.md     aus content/visuals.json und der Nutzung in content/pages
 *
 *   npm run docs            schreibt beide Dateien
 *   npm run docs:check      prüft nur, ob beide Dateien aktuell sind (Code 1, wenn nicht)
 *
 * So bleiben Schema, Validator und Doku immer gleich. Nie die erzeugten Dateien von Hand ändern.
 */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { siteConfig, EXPECTED_PAGES, INDUSTRY_IDS, PRICE_IDS, REGION_IDS, SERVICE_IDS, industryPath, regionPath, servicePath, type PriceItem } from '@config';
import { readRawPageFiles } from '@/content/fs-loader';
import { ICON_GROUPS, ICON_NAMES } from '@/content/icon-map';
import { TEXT_TOKENS, tokenValue } from '@/content/inline';
import { PAGE_TYPE_INFO } from '@/content/page-types';
import { ANCHOR_RE, RESERVED_HASHES, SEGMENT_RE, slugToFile, slugToPath } from '@/content/routes';
import { BLOCK_TYPES, CTA_INTENTS, PAGE_TYPES, PageSchema } from '@/content/schema';
import type { PageData, PageType } from '@/content/types';
import { collectVisuals } from '@/content/visuals';
import { formatEuro, unitLabel } from '@/lib/pricing';

const ROOT = process.cwd();
const COMPANY = path.resolve(ROOT, '..');
const SCHEMA_MD = path.join(COMPANY, '03_content', 'SCHEMA.md');
const SLOTS_MD = path.join(COMPANY, '04_images', 'SLOTS.md');
const CHECK = process.argv.includes('--check');
const TODAY = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

interface JsonNode {
  $ref?: string;
  type?: string;
  const?: unknown;
  enum?: unknown[];
  pattern?: string;
  description?: string;
  title?: string;
  empfehlung?: string;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
  required?: string[];
  properties?: Record<string, JsonNode>;
  items?: JsonNode;
  oneOf?: JsonNode[];
  anyOf?: JsonNode[];
  $defs?: Record<string, JsonNode>;
}

const schema = z.toJSONSchema(PageSchema) as JsonNode;
const defs = schema.$defs ?? {};
const cell = (value: string) => value.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
const code = (value: string) => `\`${value}\``;
const sameSet = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((value) => b.includes(value));

function table(head: string[], rows: string[][]): string {
  return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n');
}

function typeOf(key: string, node: JsonNode): string {
  if (node.$ref === '#/$defs/Cta') return 'CTA Objekt (Abschnitt 4)';
  if (node.$ref === '#/$defs/ContentNode') return 'Inhaltsknoten (Abschnitt 9)';
  if (node.const !== undefined) return `fest ${code(String(node.const))}`;
  if (node.enum) {
    if (sameSet(node.enum, ICON_NAMES)) return 'Icon Name (Abschnitt 7)';
    if (sameSet(node.enum, SERVICE_IDS)) return 'Leistung (Abschnitt 6.2)';
    if (sameSet(node.enum, PRICE_IDS)) return 'Preis ID (Abschnitt 6.1)';
    return `Auswahl: ${node.enum.map((value) => code(String(value))).join(', ')}`;
  }
  if (node.type === 'string') {
    if (key === 'href') return 'Linkziel (Abschnitt 5.3)';
    if (node.pattern === ANCHOR_RE.source) return 'Anker';
    if (node.pattern === SEGMENT_RE.source) return key === 'scene' ? 'Kennung' : 'Bildplatz (Abschnitt 10)';
    if (node.pattern?.includes('\\d{4}')) return 'Datum';
    if (node.pattern?.includes('https')) return 'Adresse https';
    return 'Text';
  }
  if (node.type === 'boolean') return 'true oder false';
  if (node.type === 'number' || node.type === 'integer') return 'Zahl';
  if (node.type === 'array') return 'Liste';
  if (node.type === 'object') return 'Objekt';
  return '';
}

function limitsOf(node: JsonNode): string {
  if (node.type === 'string' && node.maxLength && !node.enum) return node.pattern ? `höchstens ${node.maxLength} Zeichen` : `1 bis ${node.maxLength} Zeichen`;
  if (node.type === 'array') {
    const min = node.minItems ?? 0;
    if (node.maxItems === undefined) return min > 0 ? `mindestens ${min} Einträge` : '';
    return min === node.maxItems ? `genau ${min} Einträge` : `${min} bis ${node.maxItems} Einträge`;
  }
  if ((node.type === 'number' || node.type === 'integer') && node.minimum !== undefined && node.maximum !== undefined && Math.abs(node.maximum) < 1e6) {
    return `${node.minimum} bis ${node.maximum}`;
  }
  return '';
}

/** Zeilen der Feldtabelle für ein Objekt, mit verschachtelten Feldern als items[].title usw. */
function fieldRows(node: JsonNode, prefix = '', skip: string[] = []): string[][] {
  const rows: string[][] = [];
  for (const [key, raw] of Object.entries(node.properties ?? {})) {
    if (skip.includes(key)) continue;
    const name = `${prefix}${key}`;
    const required = node.required?.includes(key) ? 'Pflicht' : 'optional';
    const isRef = raw.$ref !== undefined;
    const meaning = raw.description ?? (key === 'type' && raw.const !== undefined ? 'Typ. Immer genau dieser Wert.' : '');
    rows.push([code(name), typeOf(key, raw), required, limitsOf(raw), raw.empfehlung ?? '', meaning]);
    if (isRef) continue;
    if (raw.type === 'object') rows.push(...fieldRows(raw, `${name}.`));
    if (raw.type === 'array' && raw.items) rows.push(...arrayRows(name, raw.items));
  }
  return rows;
}

function arrayRows(name: string, items: JsonNode): string[][] {
  if (items.$ref) return [[code(`${name}[]`), typeOf('', items), '', '', '', 'Jeder Eintrag ist ein Inhaltsknoten.']];
  if (items.type === 'object') return fieldRows(items, `${name}[].`);
  if (items.type === 'array' && items.items) {
    return [[code(`${name}[]`), 'Liste', '', limitsOf(items), '', 'Eine Zeile.'], ...arrayRows(`${name}[]`, items.items)];
  }
  return [[code(`${name}[]`), typeOf('', items), '', limitsOf(items), items.empfehlung ?? '', items.description ?? '']];
}

const FIELD_HEAD = ['Feld', 'Typ', 'Pflicht', 'Grenze', 'Empfehlung', 'Bedeutung'];

const TOKEN_HINTS: Partial<Record<(typeof TEXT_TOKENS)[number], string>> = {
  marke: siteConfig.brand.workingTitle ? 'Arbeitstitel, der Name kommt aus 01_naming/decision.json' : 'Voller Name. Gehört in jeden Title und zur ersten Nennung im Text.',
  kurzmarke: 'Kurzform für den Fließtext nach der ersten Nennung.',
  firma: 'Rechtsträger. Für Impressum, Datenschutz und Fußzeile.',
  telefon: 'In Linkadressen wird daraus die Nummer mit +49.',
};

/* ------------------------------------------------------------------ */
/* SCHEMA.md                                                           */
/* ------------------------------------------------------------------ */

function slugsOfType(type: PageType): string[] {
  return Object.entries(EXPECTED_PAGES)
    .filter(([, expected]) => expected === type)
    .map(([slug]) => slug);
}

function shortSlugList(type: PageType): string {
  const slugs = slugsOfType(type).map((slug) => code(slug === '404' ? '404 (Fehlerseite)' : slugToPath(slug)));
  return slugs.length <= 4 ? slugs.join(', ') : `${slugs.slice(0, 3).join(', ')} und ${slugs.length - 3} weitere`;
}

function priceDisplay(price: PriceItem): string {
  if (price.amount === 0) return 'kostenlos';
  const unit = unitLabel(price.unit);
  return `${price.from ? 'ab ' : ''}${formatEuro(price.amount)}${unit ? ` ${unit}` : ''}`;
}

function buildSchemaDoc(): string {
  const blocks = (schema.properties?.sections?.items?.oneOf ?? schema.properties?.sections?.items?.anyOf ?? []) as JsonNode[];
  const blockByType = new Map(blocks.map((block) => [String(block.properties?.type?.const), block]));
  const contentNodes = (defs.ContentNode?.oneOf ?? defs.ContentNode?.anyOf ?? []) as JsonNode[];
  const usedOn = new Map<string, string[]>();
  for (const type of PAGE_TYPES) for (const block of PAGE_TYPE_INFO[type].recommended) usedOn.set(block, [...(usedOn.get(block) ?? []), type]);

  const sections: { id: string; title: string; body: string }[] = [];
  const add = (id: string, title: string, body: string) => sections.push({ id, title, body: body.trim() });

  add(
    'arbeiten',
    '1. So arbeiten Copy Agenten',
    `
- **Eine Datei je Seite.** Die Dateien liegen in ${code('/home/claude/company/site/content/pages/')}. Der Dateipfad ist der Slug: ${code('index.json')} ist die Startseite, ${code('leistungen/pv-thermografie.json')} ist ${code('/leistungen/pv-thermografie')}, ${code('404.json')} ist die Fehlerseite.
- **Für jeden Slug gibt es schon eine Datei.** Sie überschreiben nur Dateien. Sie legen keine neuen Slugs an und benennen nichts um. Die Slugs stehen fest (Briefing Abschnitt 9, Liste in Abschnitt 2).
- **Nur diese JSON Dateien ändern.** Preise, Namen der Leistungen, Telefon und Marke stehen in ${code('site/site.config.ts')} und kommen über Platzhalter in den Text (Abschnitt 5.2).
- **Platzhalter Seiten** tragen ${code('"_placeholder": true')}. Wenn der echte Text steht, das Feld entfernen (und ${code('_note')} auch, wenn es nichts mehr zu sagen gibt).
- **Prüfen nach jeder Änderung:** ${code('cd /home/claude/company/site && npm run validate')}. Die Seite ist fertig, wenn für die Datei keine Zeile mit ERROR mehr erscheint. Zeilen mit WARN sind Hinweise aus dem Briefing und sollten begründet sein, wenn sie bleiben.
- **Aufbau einer Seite:** ${code('type')}, ${code('seo')}, ${code('hero')} (enthält die einzige H1) und ${code('sections')} (Liste von Blöcken in der Reihenfolge der Seite).
- **Texte sind reiner Text.** Kein HTML, kein Markdown außer ${code('**fett**')} und ${code('[Text](/slug)')}.
- **Sprache** (Briefing Abschnitt 11): Sie, kurze Sätze, Zahlen mit Einheit, deutsche Wörter. Keine Gedankenstriche und kein Bindestrich mit Leerzeichen davor und danach als Satzzeichen (der Validator meldet beides als Fehler). Anführungszeichen deutsch: „so“.
- **Ehrlichkeit** (Briefing Abschnitt 2): keine erfundenen Kundenstimmen, Zahlen, Siegel, Referenzen. Der Validator warnt bei Wörtern wie „zertifiziert“ oder „Gutachten“.
- **Unbekannte Felder sind ein Fehler.** Das Schema ist streng: Tippfehler in Feldnamen fallen sofort auf.
- **Vorlagen:** Abschnitt 12 zeigt je Seitentyp eine vollständige Beispielseite. Dieselben Dateien liegen in ${code('site/content/examples/<typ>.json')}.
`,
  );

  add(
    'seitentypen',
    '2. Seitentypen und Slugs',
    `
${table(
  ['type', 'Name', 'Slugs', 'Pflichtblöcke', 'Empfohlene Blöcke in dieser Reihenfolge', 'Hauptbutton und Abschluss'],
  PAGE_TYPES.map((type) => {
    const info = PAGE_TYPE_INFO[type];
    const required = [...info.required.map(code), ...(info.requiredAny ? [`einer von ${info.requiredAny.map(code).join(', ')}`] : [])];
    return [code(type), info.name, shortSlugList(type), required.join(', ') || 'keine', info.recommended.map(code).join(', '), info.marketing ? 'ja' : 'nein'];
  }),
)}

Spalte „Hauptbutton und Abschluss“: Bei „ja“ erwartet der Validator ${code('hero.primaryCta')} und als letzten Block einen Block ${code('cta')} (sonst Warnung).

Leistungs, Branchen und Regionsseiten bekommen automatisch Querverweise zueinander (Zuordnung in ${code('site.config.ts')}). Dafür ist kein Block nötig.

**Alle ${Object.keys(EXPECTED_PAGES).length} Slugs:**

${table(
  ['Slug', 'Datei', 'type'],
  Object.entries(EXPECTED_PAGES).map(([slug, type]) => [code(slug === '404' ? '(Fehlerseite)' : slugToPath(slug)), code(slugToFile(slug)), code(type)]),
)}
`,
  );

  add(
    'seite',
    '3. Felder der Seite',
    `
### 3.1 Oberste Ebene

${table(FIELD_HEAD, fieldRows(schema, '', ['seo', 'hero', 'meta', 'options', 'sections']).concat([
  [code('seo'), 'Objekt', 'Pflicht', '', '', 'Angaben für Suchmaschinen (3.2).'],
  [code('hero'), 'Objekt', 'Pflicht', '', '', 'Erster Bildschirm mit der einzigen H1 (3.3).'],
  [code('meta'), 'Objekt', 'optional', '', '', 'Datum und Autor, vor allem für Ratgeber (3.4).'],
  [code('options'), 'Objekt', 'optional', '', '', 'Schalter für das Verhalten der Seite (3.4).'],
  [code('sections'), 'Liste von Blöcken', 'Pflicht', limitsOf(schema.properties?.sections ?? {}), '', 'Blöcke in der Reihenfolge der Seite (Abschnitt 8). Eine leere Liste ist erlaubt.'],
]))}

### 3.2 seo

${table(FIELD_HEAD, fieldRows(schema.properties?.seo ?? {}, 'seo.'))}

Der Validator prüft Title und Description **nach dem Ersetzen der Platzhalter**: Title höchstens 60 Zeichen, Description 120 bis 155 Zeichen. ${code('{marke}')} zählt zurzeit ${siteConfig.brand.name.length} Zeichen („${siteConfig.brand.name}“${siteConfig.brand.workingTitle ? ', Arbeitstitel' : ''}), ${code('{kurzmarke}')} zählt ${siteConfig.brand.shortName.length} Zeichen. Bei Titles der Form ${code('<Thema> | {marke}')} bleiben für das Thema höchstens ${60 - 3 - siteConfig.brand.name.length} Zeichen.

### 3.3 hero

Erster Bildschirm (Briefing Abschnitt 10): H1 mit Hauptkeyword, ein Satz Nutzen, bis zu drei kurze Belege, Hauptbutton, zweite Aktion.

${table(FIELD_HEAD, fieldRows(schema.properties?.hero ?? {}, 'hero.'))}

### 3.4 meta und options

${table(FIELD_HEAD, [...fieldRows(schema.properties?.meta ?? {}, 'meta.'), ...fieldRows(schema.properties?.options ?? {}, 'options.')])}
`,
  );

  add(
    'cta',
    '4. CTA Objekt',
    `
${table(FIELD_HEAD, fieldRows(defs.Cta ?? {}))}

${table(
  ['intent', 'Zweck', 'Regel des Validators'],
  [
    [code('calculator'), 'Hauptaktion der ganzen Website', `label ist immer genau „${siteConfig.primaryCta.label}“. href ist ${code('/anfrage')}, ${code('/anfrage?leistung=<Leistung>')} oder ${code('/preise#rechner')}.`],
    [code('callback'), 'Rückruf anfordern', `Üblich: ${code(siteConfig.secondaryCtas.callback.href)}`],
    [code('sample'), 'Beispielbericht ansehen', `Üblich: ${code(siteConfig.secondaryCtas.sample.href)}`],
    [code('phone'), 'Anruf', `href ist ${code('tel:{telefon}')}. Die Nummer steht zusätzlich als Text im label, zum Beispiel „Anrufen: {telefon}“.`],
    [code('link'), 'Jeder andere Link', 'Interner Pfad oder https Adresse.'],
  ],
)}

Beispiel:

\`\`\`json
{ "label": "${siteConfig.primaryCta.label}", "href": "/anfrage?leistung=pv-thermografie", "intent": "calculator" }
\`\`\`

Erlaubte Werte für intent: ${CTA_INTENTS.map(code).join(', ')}.
`,
  );

  add(
    'texte',
    '5. Texte: Auszeichnung, Platzhalter, Links',
    `
### 5.1 Leichte Auszeichnung

${table(
  ['Schreibweise', 'Ergebnis', 'Hinweis'],
  [
    [code('**Text**'), 'fett', 'Sparsam. Nicht für Überschriften.'],
    [code('[Text](/slug)'), 'Link', 'Ziele siehe 5.3.'],
    ['Leerzeile im Feld ' + code('faq.items[].answer'), 'neuer Absatz', 'Als ' + code('\\n\\n') + ' im JSON. Nur in diesem Feld.'],
  ],
)}

Alles andere erscheint so, wie es dasteht. HTML, Markdown Überschriften und geschweifte Klammern ohne gültigen Platzhalter sind Fehler.

### 5.2 Platzhalter

Platzhalter holen Werte aus ${code('site.config.ts')}. So steht jeder Wert nur an einer Stelle. **Marke, Telefon, E-Mail und Preise nie ausschreiben.**

${table(
  ['Platzhalter', 'Wert zurzeit', 'Hinweis'],
  [
    ...TEXT_TOKENS.map((token) => [code(`{${token}}`), tokenValue(token), TOKEN_HINTS[token] ?? '']),
    [
      code('{preis:<Preis ID>}'),
      `zum Beispiel ${code('{preis:pv-check-gewerbe}')} wird „${formatEuro(siteConfig.prices['pv-check-gewerbe'].amount)}“`,
      'Nur der Betrag. „ab“ oder „im Monat“ schreiben Sie selbst. Auf der Seite folgt der Betrag dem Umschalter netto und brutto. Hinter dem ersten Preis eines Textfelds steht automatisch „zzgl. USt.“ oder „inkl. USt.“. Deshalb nie „netto“ oder „brutto“ hinter den Platzhalter schreiben.',
    ],
  ],
)}

Platzhalter gelten in allen Textfeldern, auch in ${code('seo.title')} und ${code('seo.description')} (dort immer netto).

### 5.3 Linkziele

${table(
  ['Form', 'Beispiel', 'Prüfung'],
  [
    ['Interne Seite', code('/leistungen/pv-thermografie'), 'Die Seite muss existieren.'],
    ['Interne Seite mit Anker', code('/preise#rechner'), `Auf der Zielseite muss ein Block mit ${code('"id": "rechner"')} stehen.`],
    ['Anker auf derselben Seite', code('#faq'), 'Block mit dieser id auf derselben Seite.'],
    ['Anfragestrecke mit Vorauswahl', code('/anfrage?leistung=pv-thermografie'), `Erlaubte Parameter: ${siteConfig.funnelParams.map(code).join(', ')}. Nur für ${code('/anfrage')} und ${code('/preise')}.`],
    ['Telefon', code('tel:{telefon}'), 'Immer mit Platzhalter.'],
    ['E-Mail', code('mailto:{email}'), 'Immer mit Platzhalter.'],
    ['Fremde Seite', code('https://webstore.iec.ch/publication/28628'), 'Nur https. Für Quellen.'],
  ],
)}

Feste Anker, die es schon gibt: ${code('/preise#rechner')}, ${code('/projekte#beispielbericht')}, ${code('/kontakt#rueckruf')}. Wer diese Seiten überschreibt, behält die Blöcke mit diesen ids.

In der Vorschau werden Pfade zu Hash Namen (${code('/leistungen/pv-thermografie')} wird ${code('#leistungen--pv-thermografie')}). Darum bestehen Slugs nur aus Kleinbuchstaben, Ziffern und einzelnen Bindestrichen. Reserviert und nie als Slug erlaubt: ${RESERVED_HASHES.map(code).join(', ')}, ${code('comment-*')}.
`,
  );

  add(
    'daten',
    '6. Daten aus site.config.ts',
    `
Diese Werte ändern Copy Agenten nicht. Sie verweisen nur darauf.

### 6.1 Preise (Preis IDs)

Alle Beträge netto. „Vorschlag“ heißt: Preis mit Stern im Briefing, Joel muss ihn vor dem Livegang bestätigen (${code('site/FAKTEN_OFFEN.md')}).

${table(
  ['Preis ID', 'Bezeichnung', 'Anzeige', 'Umfang', 'Status'],
  PRICE_IDS.map((id) => {
    const price: PriceItem = siteConfig.prices[id];
    return [code(id), price.label, priceDisplay(price), price.scope ?? '', price.proposed ? 'Vorschlag' : 'aus dem Briefing'];
  }),
)}

Anfahrt ab ${siteConfig.area.base}: ${siteConfig.area.travel.map((zone) => `${zone.label} ${zone.price ? `plus ${formatEuro(siteConfig.prices[zone.price].amount)}` : 'inklusive'}`).join(', ')}. Umsatzsteuer für die Bruttoanzeige: ${Math.round(siteConfig.vatRate * 100)} %.

### 6.2 Leistungen

${table(
  ['Kennung', 'Kurzname', 'Seite', 'Preis ID für „ab“', 'Icon'],
  SERVICE_IDS.map((id) => [code(id), siteConfig.services[id].label, code(servicePath(id)), code(siteConfig.services[id].priceFrom), code(siteConfig.services[id].icon)]),
)}

### 6.3 Branchen

${table(
  ['Kennung', 'Kurzname', 'Seite', 'Zugeordnete Leistungen (für Querverweise)'],
  INDUSTRY_IDS.map((id) => [code(id), siteConfig.industries[id].label, code(industryPath(id)), siteConfig.industries[id].services.map(code).join(', ')]),
)}

### 6.4 Regionen

${table(
  ['Kennung', 'Kurzname', 'Seite', 'Art', 'Bundesland'],
  REGION_IDS.map((id) => [code(id), siteConfig.regions[id].label, code(regionPath(id)), siteConfig.regions[id].kind === 'land' ? 'Bundesland' : 'Stadt', siteConfig.regions[id].state]),
)}

Der Kurzname dieser Seiten (Brotkrumen, Karten, Menü) kommt aus ${code('site.config.ts')}. Das Feld ${code('label')} wird dort ignoriert.
`,
  );

  add(
    'icons',
    '7. Icons',
    `
Felder vom Typ „Icon Name“ erlauben genau diese Namen:

${table(
  ['Gruppe', 'Namen'],
  Object.entries(ICON_GROUPS).map(([group, icons]) => [group, Object.keys(icons).map(code).join(', ')]),
)}

Ein Icon fehlt? Nicht erfinden. Dem Hauptagenten melden, der Website Architekt oder UI Agent ergänzt es in ${code('site/src/content/icon-map.ts')}.
`,
  );

  const blockOverview = table(
    ['Block', 'Zweck', 'Empfohlen für Seitentyp'],
    BLOCK_TYPES.map((type) => [code(type), blockByType.get(type)?.description ?? '', (usedOn.get(type) ?? []).map(code).join(', ') || 'frei einsetzbar']),
  );
  const blockDetails = BLOCK_TYPES.map((type, position) => {
    const block = blockByType.get(type);
    if (!block) return '';
    return `### 8.${position + 1} ${type}\n\n${block.description ?? ''}\n\n${table(FIELD_HEAD, fieldRows(block))}`;
  }).join('\n\n');

  add(
    'bloecke',
    '8. Blöcke',
    `
Jeder Eintrag in ${code('sections')} ist ein Block. ${code('type')} legt fest, welcher. Es gibt ${BLOCK_TYPES.length} Blöcke.

Gemeinsame Felder fast aller Blöcke: ${code('id')} (Anker), ${code('eyebrow')} (kleine Zeile über der Überschrift), ${code('tone')} (Hintergrund), ${code('title')} (H2), ${code('intro')}, ${code('cta')} und ${code('secondaryCta')} (Buttons am Ende des Blocks).

Die Hauptaktion wiederholen (Briefing Abschnitt 10): im ersten Bildschirm (${code('hero.primaryCta')}), nach dem Nutzenblock (${code('benefits.cta')}), nach Ablauf und Preis (${code('process.cta')} oder Pakete mit ${code('cta')}), als Abschluss (letzter Block ${code('cta')}).

### Übersicht

${blockOverview}

${blockDetails}
`,
  );

  add(
    'inhaltsknoten',
    '9. Inhaltsknoten',
    `
Die Blöcke ${code('richText')}, ${code('legalText')} und ${code('articleBody')} enthalten Listen von Inhaltsknoten. Jeder Knoten hat ein Feld ${code('type')}.

${contentNodes
  .map((node) => {
    const type = String(node.properties?.type?.const);
    return `**${type}**\n\n${table(FIELD_HEAD, fieldRows(node))}`;
  })
  .join('\n\n')}

Überschriften: H1 steht nur in ${code('hero.h1')}. H2 sind die Titel der Blöcke und der Abschnitte in ${code('articleBody')} und ${code('legalText')}. H3 gibt es als Knoten ${code('h3')} und als Titel von Karten.
`,
  );

  add(
    'bildplaetze',
    '10. Bildplätze',
    `
Felder vom Typ „Bildplatz“ nennen nur einen Namen, zum Beispiel ${code('"visual": "hero-pv-thermografie"')}. Die Seite sucht ${code('site/public/images/<name>.webp')}. Fehlt die Datei, erscheint ein Marken Visual. Es gibt also nie ein kaputtes Bild.

- Alle vorgesehenen Namen stehen in ${code('/home/claude/company/04_images/SLOTS.md')} (Quelle: ${code('site/content/visuals.json')}).
- Je Leistung, Branche, Region und Ratgeber gibt es einen Hero: ${code('hero-<leistung>')}, ${code('hero-branche-<branche>')}, ${code('hero-region-<region>')}, ${code('hero-ratgeber-<artikel>')}.
- Der Alternativtext gehört zum Bild und steht in ${code('visuals.json')}, nicht in der Seite.
- Eine Kennzeichnung wie „Symbolbild“ oder „Symbolbild, mit KI erzeugt“ gehört ebenfalls zum Bild: Feld ${code('label')} am Bildplatz in ${code('visuals.json')}. Sie steht dann auf dem Bild, überall wo es gezeigt wird, auch im ersten Bildschirm.
- Unbekannte Namen meldet der Validator als Warnung. Neue Bildplätze nicht erfinden, sondern dem Hauptagenten melden.
`,
  );

  add(
    'validator',
    '11. Validator',
    `
${code('cd /home/claude/company/site && npm run validate')}

Ausgabe: eine Zeile je Befund, Spalten mit Tabulator getrennt: Stufe, Datei, Feld, Problem. Am Ende eine Zeile SUMMARY.

\`\`\`text
ERROR	content/pages/preise.json	seo.title	Title hat 64 Zeichen, erlaubt sind höchstens 60 („...“)
WARN	content/pages/technik.json	sections[0].items[0].sourceUrl	Quelle ohne Link. Bitte Adresse ergänzen oder als ungeprüft kennzeichnen
SUMMARY	pages=52	expected=52	errors=1	warnings=1	placeholders=50
\`\`\`

${table(
  ['Schalter', 'Wirkung'],
  [
    [code('npm run validate -- --json'), 'Ausgabe als JSON'],
    [code('npm run validate -- --no-warn'), 'nur Fehler zeigen'],
    [code('npm run validate -- --placeholders'), 'Platzhalter Seiten einzeln auflisten'],
    [code('npm run validate -- --strict'), 'Warnungen zählen als Fehler'],
  ],
)}

**Fehler (ERROR), die Seite ist nicht fertig:**

- Datei passt nicht zum Schema: Pflichtfeld fehlt, unbekanntes Feld, Text zu lang, falscher Wert
- ${code('type')} passt nicht zum Slug, oder eine Datei aus der Seitenstruktur fehlt
- Title über 60 Zeichen, Description nicht zwischen 120 und 155 Zeichen (nach Ersetzen der Platzhalter)
- nicht genau eine H1 (${code('hero.h1')})
- Gedankenstrich oder Bindestrich mit Leerzeichen davor und danach im Text
- HTML, Markdown Überschrift, unbekannter Platzhalter, fehlerhafter Link, nicht geschlossenes ${code('**')}
- leeres Feld
- internes Linkziel oder Anker existiert nicht, unbekannter Parameter, unbekannte Leistung
- CTA: intent calculator mit anderem label als „${siteConfig.primaryCta.label}“, intent phone ohne ${code('tel:')}
- Pflichtblock des Seitentyps fehlt (Abschnitt 2), Ratgeber ohne ${code('meta.publishedAt')}
- Block Regeln: ${code('compare')} mit falscher Zahl von Werten je Zeile, Tabelle mit falscher Zellenzahl, ${code('pricing')} Paket ohne oder mit beiden Preisfeldern, ${code('links')} ohne Einträge, ${code('viewer')} ohne Daten zum Modus, doppelte ${code('id')}

**Warnungen (WARN), bitte prüfen:**

- Länge deutlich über der Empfehlung (mehr als 25 %)
- Hauptkeyword steht nicht vollständig in der H1, Title sehr kurz, doppelte Titles, Descriptions, H1 oder Hauptkeywords
- gerade Anführungszeichen, Ergänzungsstrich („Dach- und“), doppelte Leerzeichen
- heikle Wörter ohne Verneinung im selben Satz: zertifiziert, Gutachten, geprüft nach, amtlich, Garantie, Superlative, Projektzahlen, „Saarpfalz“
- Verkaufsseite ohne Hauptbutton oder ohne Block ${code('cta')} am Ende, Leistungsseite ohne Preis, Preisblock oder ${code('faq')}
- Kennzahl ohne Link zur Quelle, Ratgeber ohne Quellenliste (nicht bei Platzhaltern)
- Bildplatz steht nicht in ${code('visuals.json')}, Kurzname fehlt bei langer H1
`,
  );

  const examples = PAGE_TYPES.map((type) => {
    const file = path.join(ROOT, 'content/examples', `${type}.json`);
    const raw = fs.readFileSync(file, 'utf8').trim();
    const result = PageSchema.safeParse(JSON.parse(raw));
    if (!result.success) throw new Error(`content/examples/${type}.json passt nicht zum Schema:\n${z.prettifyError(result.error)}`);
    const info = PAGE_TYPE_INFO[type];
    const blocks = [...new Set(result.data.sections.map((block) => block.type))];
    return { type, title: `12.${PAGE_TYPES.indexOf(type) + 1} Beispiel ${type} (${info.name})`, body: `Vorlage: ${code(`site/content/examples/${type}.json`)}. Slug der Seite: ${code(info.example === '' ? '/' : info.example === '404' ? '(Fehlerseite)' : `/${info.example}`)}. Verwendete Blöcke: ${blocks.map(code).join(', ') || 'keine'}.\n\n\`\`\`json\n${raw}\n\`\`\`` };
  });

  /* Zusammenbauen in zwei Durchgängen, damit der Wegweiser die Zeilennummern kennt. */
  const head = `# Inhaltsschema der Website (SCHEMA.md)

Stand: ${TODAY}. Diese Datei wird erzeugt: ${code('cd /home/claude/company/site && npm run docs')}. Nicht von Hand ändern.
Quelle der Wahrheit: ${code('site/src/content/schema.ts')} (zod), ${code('site/site.config.ts')}, ${code('site/content/examples/')}.

Copy Agenten schreiben ausschließlich die JSON Dateien unter ${code('site/content/pages/')}. Dieses Dokument sagt, wie.`;

  const exampleIntro = `## 12. Vollständige Beispiele je Seitentyp

Jedes Beispiel ist eine gültige, vollständige Seite. Die Texte sind Platzhalter mit Sinn: Aufbau und Tonfall stimmen, Inhalt und Suchbegriffe schreibt der Copy Agent neu.`;

  const assemble = (lineOf: (id: string) => string): string => {
    const guide = table(
      ['Abschnitt', 'Zeilen'],
      [...sections.map((section) => [section.title, lineOf(section.id)]), ...examples.map((example) => [example.title, lineOf(`ex-${example.type}`)])],
    );
    const parts = [head, `## 0. Wegweiser\n\nDas Dokument ist lang. Lesen Sie Abschnitt 1 bis 5 ganz, dann gezielt den Block (Abschnitt 8) und das Beispiel Ihres Seitentyps (Abschnitt 12).\n\n${guide}`];
    for (const section of sections) parts.push(`<!-- anchor:${section.id} -->\n## ${section.title}\n\n${section.body}`);
    parts.push(exampleIntro);
    for (const example of examples) parts.push(`<!-- anchor:ex-${example.type} -->\n### ${example.title}\n\n${example.body}`);
    return `${parts.join('\n\n')}\n`;
  };

  const draft = assemble(() => '00000 bis 00000').split('\n');
  const anchors = new Map<string, number>();
  draft.forEach((line, index) => {
    const match = /^<!-- anchor:(.+) -->$/.exec(line);
    if (match?.[1]) anchors.set(match[1], index + 2);
  });
  const order = [...anchors.entries()].sort((a, b) => a[1] - b[1]);
  const ranges = new Map(order.map(([id, start], position) => [id, `${start} bis ${(order[position + 1]?.[1] ?? draft.length + 2) - 3}`.padStart(15, ' ')]));
  return assemble((id) => ranges.get(id) ?? '');
}

/* ------------------------------------------------------------------ */
/* SLOTS.md                                                            */
/* ------------------------------------------------------------------ */

interface VisualsFile {
  ratios: Record<string, { pixels: string; use: string }>;
  visuals: Record<string, { ratio: string; group: string; idea: string; alt: string; note?: string; use?: string; label?: string }>;
}

function buildSlotsDoc(): string {
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/visuals.json'), 'utf8')) as VisualsFile;
  const slugOrder = Object.keys(EXPECTED_PAGES);
  const pages = readRawPageFiles()
    .filter((item) => item.raw !== undefined)
    .sort((a, b) => slugOrder.indexOf(a.slug) - slugOrder.indexOf(b.slug));

  const usage = new Map<string, string[]>();
  const rank: string[] = [];
  for (const item of pages) {
    for (const name of collectVisuals(item.raw as PageData)) {
      usage.set(name, [...(usage.get(name) ?? []), item.slug === '404' ? 'Fehlerseite' : slugToPath(item.slug)]);
      if (!rank.includes(name)) rank.push(name);
    }
  }
  const unknown = [...usage.keys()].filter((name) => !registry.visuals[name]);
  const existing = fs.existsSync(path.join(ROOT, 'public/images')) ? fs.readdirSync(path.join(ROOT, 'public/images')).filter((file) => !file.startsWith('.')) : [];
  const hasFile = (name: string) => existing.some((file) => file.replace(/\.[^.]+$/, '') === name);

  const groups = [...new Set(Object.values(registry.visuals).map((visual) => visual.group))];
  const usedText = (name: string): string => {
    const paths = usage.get(name) ?? [];
    const hint = registry.visuals[name]?.use;
    if (paths.length === 0) return hint ? `Vorgesehen: ${hint}` : 'noch nicht verwendet';
    const list = paths.length > 4 ? `${paths.slice(0, 4).map(code).join(', ')} und ${paths.length - 4} weitere` : paths.map(code).join(', ');
    return hint ? `${list}. Auch: ${hint}` : list;
  };

  const groupTables = groups
    .map((group) => {
      const rows = Object.entries(registry.visuals)
        .filter(([, visual]) => visual.group === group)
        .map(([name, visual]) => [
          code(name),
          visual.ratio,
          registry.ratios[visual.ratio]?.pixels ?? '',
          visual.idea,
          visual.alt,
          visual.note ?? '',
          visual.label ?? '',
          usedText(name),
          rank.includes(name) ? String(rank.indexOf(name) + 1) : '',
          hasFile(name) ? 'vorhanden' : 'fehlt',
        ]);
      return `### ${group} (${rows.length})\n\n${table(['Name', 'Verhältnis', 'Pixel', 'Motividee', 'Alternativtext', 'Hinweis', 'Kennzeichnung', 'Verwendet auf', 'Rang', 'Datei'], rows)}`;
    })
    .join('\n\n');

  const total = Object.keys(registry.visuals).length;
  const delivered = Object.keys(registry.visuals).filter(hasFile).length;

  return `# Bildplätze der Website (SLOTS.md)

Stand: ${TODAY}. Diese Datei wird erzeugt: ${code('cd /home/claude/company/site && npm run docs')}. Nicht von Hand ändern.
Quelle der Wahrheit: ${code('site/content/visuals.json')} (Name, Verhältnis, Motividee, Alternativtext) und die Nutzung in ${code('site/content/pages/')}.

${total} Bildplätze, davon ${delivered} mit Datei.

## 1. So funktioniert ein Bildplatz

- Inhalte nennen nur einen Namen, zum Beispiel ${code('"visual": "hero-pv-thermografie"')}.
- Die Website sucht ${code('site/public/images/<name>.webp')}. **Der Dateiname ist der Name des Bildplatzes.**
- Fehlt die Datei, zeigt die Seite ein Marken Visual. Es gibt nie ein kaputtes Bild. Bilder können also nach und nach kommen.
- Nach dem Ablegen: ${code('cd /home/claude/company/site && npm run gen')} meldet in der Zeile VISUALS, wie viele Dateien erkannt wurden. ${code('npm run docs')} aktualisiert die Spalte „Datei“ hier.

## 2. Regeln für Dateien

${table(
  ['Verhältnis', 'Pixel', 'Einsatz'],
  Object.entries(registry.ratios).map(([ratio, info]) => [ratio, info.pixels, info.use]),
)}

- **Format:** WebP. Erlaubt sind auch JPEG, PNG und SVG (gleicher Name, andere Endung). **Kein AVIF.**
- **Größe:** Ziel unter 300 KB je Bild. Ab 600 KB warnt ${code('npm run gen')}. Über 5 MB fehlt das Bild in der Vorschau.
- **Vorschau:** Die Vorschau darf höchstens rund 60 Dateien enthalten. Nach Skripten, Styles und Schriften bleibt Platz für etwa 45 Bilder. Die Spalte „Rang“ zeigt die Reihenfolge, in der Bilder in die Vorschau kommen (1 zuerst). **Bilder mit kleinem Rang zuerst erzeugen.** In der Next Hülle erscheinen alle Bilder.
- **Paare für den Schieber** (${code('demo-*-foto')} und ${code('demo-*-waermebild')}) müssen deckungsgleich sein: gleicher Ausschnitt, gleiche Pixelmaße.
- **Kein Text im Bild.** Überschriften und Preise setzt die Website.

## 3. Regeln für Motive (Briefing Abschnitt 2 und 3)

- **Keine DJI Logos, keine DJI Bilder, kein Nachbau des Produktdesigns** der Matrice 5T. Die Drohne ist höchstens klein und neutral zu sehen. Das Ergebnis zählt, nicht das Gerät.
- **Nichts erfinden, das wie ein Beleg aussieht:** keine Kundenlogos, Siegel, Urkunden, Teamfotos, Firmenschilder, Kennzeichen, lesbaren Adressen.
- **Regionen:** kein KI Bild eines erfundenen Stadtbilds. Echte Aufnahme oder gar kein Bild (dann erscheint das Marken Visual).
- **Team:** nur echte Fotos der echten Personen.
- **Beispiele** (Bericht, Befunde, Viewer) werden auf der Seite als Beispiel gekennzeichnet. Sie dürfen erzeugt sein, zeigen aber keine echten Firmen.
- **Alternativtext:** steht in ${code('visuals.json')} im Feld ${code('alt')}. Weicht das gelieferte Motiv ab, den Text dort anpassen (lassen).
- **Kennzeichnung:** Bilder, die mit KI erzeugt sind oder nur ein Symbol zeigen, bekommen in ${code('visuals.json')} das Feld ${code('label')}, zum Beispiel ${code('"label": "Symbolbild, mit KI erzeugt"')}. Die Website zeigt die Kennzeichnung dann oben rechts auf dem Bild. Ohne Feld erscheint keine Kennzeichnung.

## 4. Neue Bildplätze

In ${code('site/content/visuals.json')} unter ${code('visuals')} eintragen (Name aus Kleinbuchstaben, Ziffern und Bindestrichen, höchstens 60 Zeichen), dann ${code('npm run docs')}. Der Validator warnt, wenn eine Seite einen Namen nutzt, der dort fehlt.
${unknown.length > 0 ? `\nIn den Inhalten genutzt, aber nicht eingetragen: ${unknown.map(code).join(', ')}.\n` : ''}
## 5. Alle Bildplätze

Spalten: „Kennzeichnung“ ist das Feld ${code('label')} (leer heißt: keine Kennzeichnung auf dem Bild). „Verwendet auf“ zeigt die Seiten, die den Bildplatz heute nennen. „Rang“ ist die Reihenfolge für die Vorschau. „Datei“ zeigt, ob das Bild in ${code('site/public/images')} liegt.

${groupTables}
`;
}

/* ------------------------------------------------------------------ */
/* Schreiben oder prüfen                                               */
/* ------------------------------------------------------------------ */

const outputs: [string, string][] = [
  [SCHEMA_MD, buildSchemaDoc()],
  [SLOTS_MD, buildSlotsDoc()],
];

const stripDate = (text: string) => text.replace(/^Stand: \d{2}\.\d{2}\.\d{4}\./gm, 'Stand:');
let stale = 0;
for (const [file, content] of outputs) {
  const label = path.relative(COMPANY, file);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const same = stripDate(current) === stripDate(content);
  if (CHECK) {
    if (!same) stale += 1;
    console.log(['DOCS', label, same ? 'aktuell' : 'veraltet, bitte npm run docs ausführen'].join('\t'));
  } else {
    if (!same) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    }
    console.log(['DOCS', label, `${content.split('\n').length} Zeilen`, same ? 'unverändert' : 'geschrieben'].join('\t'));
  }
}
process.exit(stale > 0 ? 1 : 0);
