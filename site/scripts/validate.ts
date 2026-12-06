/**
 * Prüft alle Inhaltsdateien unter content/pages.
 *
 *   npm run validate                 Ausgabe als Tabelle mit Tabulator: STUFE, Datei, Feld, Problem
 *   npm run validate -- --json       Ausgabe als JSON
 *   npm run validate -- --strict     Warnungen zählen als Fehler
 *   npm run validate -- --placeholders   Platzhalter Seiten einzeln auflisten
 *   npm run validate -- --no-warn    Warnungen ausblenden
 *
 * Ende mit Code 1, sobald es einen Fehler gibt.
 *
 * Fehler (ERROR): Schema, fehlende Seiten, Linkziele, Title über 60 Zeichen, Description außerhalb 120 bis 155,
 * genau eine H1, Gedankenstriche, „ - “, HTML, leere Felder, unbekannte Platzhalter, Regeln je Block und Seitentyp.
 * Warnungen (WARN): Empfehlungen aus Briefing und SCHEMA.md (Längen, Wortwahl, fehlende empfohlene Blöcke).
 */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { siteConfig, EXPECTED_PAGES } from '@config';
import { readRawPageFiles, CONTENT_ROOT } from '@/content/fs-loader';
import { findLinks, findTokens, plainText, resolveHref } from '@/content/inline';
import { isNoindex, registryRef, toPage } from '@/content/page-index';
import { PAGE_TYPE_INFO } from '@/content/page-types';
import { isReservedHash, isValidSlug, parseHref, pathToHash, pathToSlug, slugToFile, slugToPath } from '@/content/routes';
import { PageSchema } from '@/content/schema';
import type { ContentNode, Page } from '@/content/types';
import { isServiceId } from '@/lib/pricing';

z.config(z.locales.de());

type Level = 'ERROR' | 'WARN';
interface Issue {
  level: Level;
  file: string;
  field: string;
  problem: string;
}

const args = new Set(process.argv.slice(2));
const issues: Issue[] = [];
const report = (level: Level, file: string, field: string, problem: string): void => {
  issues.push({ level, file, field, problem });
};

/* ------------------------------------------------------------------ */
/* JSON Schema als Wegweiser durch die Daten                           */
/* ------------------------------------------------------------------ */

interface JsonSchemaNode {
  $ref?: string;
  type?: string;
  const?: unknown;
  enum?: unknown[];
  pattern?: string;
  properties?: Record<string, JsonSchemaNode>;
  items?: JsonSchemaNode;
  oneOf?: JsonSchemaNode[];
  anyOf?: JsonSchemaNode[];
  recMax?: number;
  $defs?: Record<string, JsonSchemaNode>;
}

const rootSchema = z.toJSONSchema(PageSchema) as JsonSchemaNode;

function resolve(node: JsonSchemaNode | undefined): { node: JsonSchemaNode; ref?: string } {
  if (!node) return { node: {} };
  if (node.$ref) {
    const name = node.$ref.replace('#/$defs/', '');
    return { node: { ...rootSchema.$defs?.[name], ...node, $ref: undefined }, ref: name };
  }
  return { node };
}

type Visitor = (info: { path: string; key: string; value: unknown; schema: JsonSchemaNode; ref?: string }) => void;

function walk(schemaNode: JsonSchemaNode | undefined, value: unknown, pathParts: string[], visit: Visitor): void {
  const { node, ref } = resolve(schemaNode);
  const key = pathParts[pathParts.length - 1] ?? '';
  const fieldPath = pathParts.join('.').replace(/\.(\d+)/g, '[$1]');
  const variants = node.oneOf ?? node.anyOf;

  if (variants && value && typeof value === 'object' && !Array.isArray(value)) {
    const type = (value as { type?: unknown }).type;
    const match = variants.map((variant) => resolve(variant).node).find((variant) => variant.properties?.type?.const === type);
    visit({ path: fieldPath, key, value, schema: match ?? node, ...(ref ? { ref } : {}) });
    if (match) walkObject(match, value as Record<string, unknown>, pathParts, visit);
    return;
  }

  visit({ path: fieldPath, key, value, schema: node, ...(ref ? { ref } : {}) });
  if (Array.isArray(value)) value.forEach((item, index) => walk(node.items, item, [...pathParts, String(index)], visit));
  else if (value && typeof value === 'object') walkObject(node, value as Record<string, unknown>, pathParts, visit);
}

function walkObject(node: JsonSchemaNode, value: Record<string, unknown>, pathParts: string[], visit: Visitor): void {
  for (const [key, child] of Object.entries(value)) walk(node.properties?.[key], child, [...pathParts, key], visit);
}

/* ------------------------------------------------------------------ */
/* Textregeln (Briefing Abschnitt 2 und 11)                            */
/* ------------------------------------------------------------------ */

const RISKY: { pattern: RegExp; hint: string }[] = [
  { pattern: /zertifizier/i, hint: 'Es gibt noch keine Zertifikate (Briefing 2)' },
  { pattern: /gutachten/i, hint: 'Thermografie liefert Befunde, kein Gutachten (Briefing 2)' },
  { pattern: /geprüft nach|nach norm|din en|iso \d/i, hint: 'Keine Normprüfung behaupten (Briefing 2)' },
  { pattern: /\bamtlich/i, hint: 'Drohnenvermessung ist keine amtliche Vermessung (Briefing 2)' },
  { pattern: /garantier/i, hint: 'Keine Garantien ohne Bestätigung (Briefing 2)' },
  { pattern: /\b(beste[rnms]?|führende[rnms]?|einzigartig\w*|marktführer\w*|nr\. ?1|nummer eins)\b/i, hint: 'Kein Superlativ ohne Beleg (Briefing 11)' },
  { pattern: /über \d+ (flüge|projekte|kunden|einsätze)/i, hint: 'Keine Projektzahlen erfinden (Briefing 2)' },
  { pattern: /saarpfalz/i, hint: 'Saarpfalz ist ein Landkreis, kein Wort für Saarland plus Rheinland-Pfalz (Briefing 7)' },
  { pattern: /klingt (richtig )?spannend|freuen uns riesig/i, hint: 'Kein leerer Begeisterungssatz (Briefing 11)' },
];

const NEGATION = /\b(kein|keine|keinen|keiner|keinem|nicht|ohne|statt)\b/i;

function sentenceAround(text: string, index: number): string {
  const start = Math.max(text.lastIndexOf('.', index - 1), text.lastIndexOf('!', index - 1), text.lastIndexOf('?', index - 1)) + 1;
  const ends = [text.indexOf('.', index), text.indexOf('!', index), text.indexOf('?', index)].filter((position) => position !== -1);
  return text.slice(start, ends.length ? Math.min(...ends) + 1 : text.length);
}

function checkText(file: string, field: string, value: string, schema: JsonSchemaNode): void {
  if (value.trim() === '') return report('ERROR', file, field, 'Feld ist leer');
  if (value !== value.trim()) report('WARN', file, field, 'Leerzeichen am Anfang oder Ende');

  if (/[–—‒―]/.test(value)) report('ERROR', file, field, 'Gedankenstrich im Text. Stattdessen Komma, Punkt, Doppelpunkt oder Klammer');
  if (/\s-\s/.test(value)) report('ERROR', file, field, '„ - “ als Satzzeichen im Text. Stattdessen Komma, Punkt, Doppelpunkt oder Klammer');
  if (/<\/?[a-zA-Z][^>]*>/.test(value)) report('ERROR', file, field, 'HTML ist nicht erlaubt. Nur **fett** und [Text](/slug)');
  if (/^#{1,6}\s/.test(value)) report('ERROR', file, field, 'Markdown Überschrift im Text. Überschriften haben eigene Felder');

  for (const token of findTokens(value)) {
    if (!token.known) report('ERROR', file, field, `Unbekannter Platzhalter ${token.raw}`);
  }
  const leftover = value.replace(/\{[a-z]+(?::[a-z0-9-]+)?\}/g, '');
  if (/[{}]/.test(leftover)) report('ERROR', file, field, 'Geschweifte Klammer ohne gültigen Platzhalter');

  for (const link of findLinks(value)) checkHref(file, field, link);
  if (/\]\(/.test(value.replace(/\[[^\]]+\]\([^)\s]+\)/g, ''))) report('ERROR', file, field, 'Link ist fehlerhaft. Format: [Text](/slug)');
  if ((value.match(/\*\*/g)?.length ?? 0) % 2 === 1) report('ERROR', file, field, 'Fettmarkierung ** ist nicht geschlossen');

  if (/"/.test(value)) report('WARN', file, field, 'Gerade Anführungszeichen. Bitte deutsche verwenden: „so“');
  if (/[A-Za-zÄÖÜäöüß]-\s+(und|oder|sowie|bzw)\b/.test(value)) report('WARN', file, field, 'Ergänzungsstrich. Bitte umformulieren, zum Beispiel „Dach und Fassade“');
  if (/ {2,}/.test(value)) report('WARN', file, field, 'Doppelte Leerzeichen');

  for (const { pattern, hint } of RISKY) {
    const match = pattern.exec(value);
    if (!match) continue;
    const sentence = sentenceAround(value, match.index);
    if (NEGATION.test(sentence) || sentence.trim().endsWith('?')) continue;
    const start = value.slice(0, match.index).search(/[\wäöüÄÖÜß]*$/);
    const tail = /^[\wäöüÄÖÜß]*/.exec(value.slice(match.index + match[0].length))?.[0] ?? '';
    report('WARN', file, field, `Bitte prüfen: „${value.slice(start, match.index)}${match[0]}${tail}“. ${hint}`);
  }

  if (schema.recMax) {
    const length = plainText(value).length;
    if (length > Math.round(schema.recMax * 1.25)) report('WARN', file, field, `${length} Zeichen, Empfehlung bis ${schema.recMax}`);
  }
}

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */

const anchorsBySlug = new Map<string, Set<string>>();
const knownSlugs = new Set<string>();
let currentSlug = '';

function checkHref(file: string, field: string, raw: string): void {
  for (const token of findTokens(raw)) {
    if (!token.known) return report('ERROR', file, field, `Unbekannter Platzhalter ${token.raw} in Linkadresse`);
  }
  if (/^tel:/.test(raw) && raw !== 'tel:{telefon}') report('WARN', file, field, 'Telefonlink bitte als tel:{telefon} schreiben, damit die Nummer nur in site.config.ts steht');
  if (/^mailto:/.test(raw) && !raw.startsWith('mailto:{email}')) report('WARN', file, field, 'E-Mail Link bitte als mailto:{email} schreiben');

  const target = parseHref(resolveHref(raw));
  switch (target.kind) {
    case 'invalid':
      return report('ERROR', file, field, `Ungültige Linkadresse „${raw}“. Erlaubt: /slug, /slug#anker, #anker, tel:, mailto:, https://`);
    case 'tel':
      if (!/^tel:\+?\d{6,15}$/.test(target.href)) report('ERROR', file, field, `Ungültige Telefonnummer in „${raw}“`);
      return;
    case 'mailto':
      if (!/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+/.test(target.href)) report('ERROR', file, field, `Ungültige E-Mail Adresse in „${raw}“`);
      return;
    case 'external':
      return;
    case 'anchor':
      if (!anchorsBySlug.get(currentSlug)?.has(target.anchor)) report('ERROR', file, field, `Anker #${target.anchor} existiert auf dieser Seite nicht`);
      return;
    case 'internal': {
      const slug = pathToSlug(target.path);
      if (!knownSlugs.has(slug)) return report('ERROR', file, field, `Linkziel ${target.path} existiert nicht`);
      if (slug === '404') report('WARN', file, field, 'Link auf die Fehlerseite');
      if (target.anchor && !anchorsBySlug.get(slug)?.has(target.anchor)) {
        report('ERROR', file, field, `Anker #${target.anchor} existiert auf ${target.path} nicht (Block mit dieser id fehlt)`);
      }
      for (const [key, value] of Object.entries(target.params)) {
        if (!(siteConfig.funnelParams as readonly string[]).includes(key)) {
          report('ERROR', file, field, `Unbekannter Parameter „${key}“. Erlaubt: ${siteConfig.funnelParams.join(', ')}`);
        } else if (key === 'leistung' && !isServiceId(value)) {
          report('ERROR', file, field, `Unbekannte Leistung „${value}“ im Parameter leistung`);
        }
      }
      if (Object.keys(target.params).length > 0 && slug !== 'anfrage' && slug !== 'preise') {
        report('WARN', file, field, 'Parameter werden nur von /anfrage und /preise ausgewertet');
      }
      return;
    }
  }
}

/** Wortlaut der Hauptaktion bei der Kitzrettung (kostenlos, deshalb nicht „Preis berechnen“). */
const KITZ_CTA_LABEL = 'Kitzrettung anfragen';

function checkCta(file: string, field: string, cta: { label?: unknown; href?: unknown; intent?: unknown }): void {
  const href = typeof cta.href === 'string' ? cta.href : '';
  const target = parseHref(resolveHref(href));
  if (cta.intent === 'calculator') {
    // Ausnahme Kitzrettung: kostenlos, ohne Preis. Dort heißt die Hauptaktion „Kitzrettung anfragen“,
    // aber nur, wenn der Link wirklich in die Strecke der Kitzrettung führt (variante=kitzrettung).
    const kitz = target.kind === 'internal' && target.params.variante === 'kitzrettung' && cta.label === KITZ_CTA_LABEL;
    if (cta.label !== siteConfig.primaryCta.label && !kitz) {
      report('ERROR', file, `${field}.label`, `Die Hauptaktion heißt überall „${siteConfig.primaryCta.label}“ (Briefing 10). Einzige Ausnahme: „${KITZ_CTA_LABEL}“ mit Link auf variante=kitzrettung`);
    }
    if (target.kind !== 'internal' || !['anfrage', 'preise'].includes(pathToSlug(target.path))) {
      report('ERROR', file, `${field}.href`, 'Die Hauptaktion führt nach /anfrage (gern mit ?leistung=...) oder /preise#rechner');
    }
  }
  if (cta.intent === 'phone' && target.kind !== 'tel') report('ERROR', file, `${field}.href`, 'intent phone braucht href tel:{telefon}');
  if (cta.intent !== 'phone' && target.kind === 'tel') report('ERROR', file, `${field}.intent`, 'Telefonlinks brauchen intent phone');
  if ((cta.intent === 'callback' || cta.intent === 'sample') && target.kind !== 'internal' && target.kind !== 'anchor') {
    report('WARN', file, `${field}.href`, `intent ${String(cta.intent)} sollte auf eine eigene Seite oder einen Anker führen`);
  }
}

/* ------------------------------------------------------------------ */
/* Regeln je Block und Seitentyp                                       */
/* ------------------------------------------------------------------ */


function tableIssues(file: string, field: string, nodes: readonly ContentNode[]): void {
  nodes.forEach((node, index) => {
    if (node.type !== 'table') return;
    node.rows.forEach((row, rowIndex) => {
      if (row.length !== node.head.length) {
        report('ERROR', file, `${field}[${index}].rows[${rowIndex}]`, `Zeile hat ${row.length} Zellen, die Kopfzeile hat ${node.head.length}`);
      }
    });
  });
}

function collectAnchors(page: Page): { ids: string[]; duplicates: string[] } {
  const ids: string[] = [];
  for (const block of page.sections) {
    if (block.id) ids.push(block.id);
    if (block.type === 'articleBody') for (const section of block.sections) if (section.id) ids.push(section.id);
  }
  return { ids, duplicates: ids.filter((id, index) => ids.indexOf(id) !== index) };
}

function checkBlocks(file: string, page: Page): void {
  const types = page.sections.map((block) => block.type);

  for (const duplicate of new Set(collectAnchors(page).duplicates)) report('ERROR', file, 'sections', `Anker „${duplicate}“ kommt mehrfach vor`);

  // Regel von Joel (04.12.2026): kein dauerhaft sichtbarer Call to Action. Die feste Leiste am Handy gibt es nicht mehr.
  if (page.options && 'stickyBar' in page.options) {
    report('ERROR', file, 'options.stickyBar', 'Es gibt keine feste Leiste und keinen anderen dauerhaft sichtbaren Button mehr (Regel von Joel). Feld bitte entfernen');
  }

  const info = PAGE_TYPE_INFO[page.type];
  for (const required of info.required) {
    const count = types.filter((type) => type === required).length;
    if (count !== 1) report('ERROR', file, 'sections', `Seitentyp ${page.type} braucht genau einen Block ${required} (gefunden: ${count})`);
  }
  if (info.requiredAny && !info.requiredAny.some((type) => types.includes(type))) {
    report('ERROR', file, 'sections', `Seitentyp ${page.type} braucht mindestens einen dieser Blöcke: ${info.requiredAny.join(', ')}`);
  }
  if (page.type === 'article' && !page.meta?.publishedAt) report('ERROR', file, 'meta.publishedAt', 'Ratgeber brauchen ein Datum der Veröffentlichung');

  page.sections.forEach((block, index) => {
    const field = `sections[${index}]`;
    switch (block.type) {
      case 'compare':
        block.rows.forEach((row, rowIndex) => {
          if (row.values.length !== block.columns.length) {
            report('ERROR', file, `${field}.rows[${rowIndex}].values`, `${row.values.length} Werte, aber ${block.columns.length} Spalten`);
          }
        });
        if (block.highlightColumn !== undefined && block.highlightColumn >= block.columns.length) {
          report('ERROR', file, `${field}.highlightColumn`, 'Spalte gibt es nicht');
        }
        break;
      case 'pricing':
        block.packages.forEach((item, itemIndex) => {
          if ((item.priceId === undefined) === (item.priceText === undefined)) {
            report('ERROR', file, `${field}.packages[${itemIndex}]`, 'Genau eines von priceId oder priceText angeben');
          }
        });
        if (block.packages.filter((item) => item.highlight).length > 1) report('WARN', file, `${field}.packages`, 'Mehr als ein hervorgehobenes Paket');
        break;
      case 'links':
        if (block.source !== 'related' && !(block.items && block.items.length > 0)) {
          report('ERROR', file, `${field}.items`, 'Block links mit source manual braucht mindestens einen Eintrag');
        }
        if (block.source === 'related' && !registryRef(page.slug)) {
          report('ERROR', file, `${field}.source`, 'source related gibt es nur auf Leistungs, Branchen und Regionsseiten');
        }
        break;
      case 'viewer':
        if (block.mode === 'thermal-slider' && !block.thermal) report('ERROR', file, `${field}.thermal`, 'mode thermal-slider braucht das Feld thermal');
        if (block.mode === 'pointcloud' && !block.pointcloud) report('ERROR', file, `${field}.pointcloud`, 'mode pointcloud braucht das Feld pointcloud');
        break;
      case 'calculator':
        if (block.service && block.services && !block.services.includes(block.service)) {
          report('ERROR', file, `${field}.service`, 'Vorausgewählte Leistung fehlt in services');
        }
        break;
      case 'stats':
        block.items.forEach((item, itemIndex) => {
          if (!item.sourceUrl) report('WARN', file, `${field}.items[${itemIndex}].sourceUrl`, 'Quelle ohne Link. Bitte Adresse ergänzen oder als ungeprüft kennzeichnen');
        });
        break;
      case 'richText':
        tableIssues(file, `${field}.content`, block.content);
        break;
      case 'legalText':
        block.sections.forEach((section, sectionIndex) => tableIssues(file, `${field}.sections[${sectionIndex}].content`, section.content));
        break;
      case 'articleBody':
        block.sections.forEach((section, sectionIndex) => tableIssues(file, `${field}.sections[${sectionIndex}].content`, section.content));
        if (page._placeholder !== true && (!block.sources || block.sources.length === 0)) {
          report('WARN', file, `${field}.sources`, 'Ratgeber ohne Quellenliste (Briefing 13: Behauptungen aus dem Netz belegen)');
        }
        break;
      default:
        break;
    }
  });

  const marketing = info.marketing;
  if (marketing && !page.hero.primaryCta) report('WARN', file, 'hero.primaryCta', 'Erster Bildschirm ohne Hauptbutton (Briefing 10)');
  if (marketing && types[types.length - 1] !== 'cta') report('WARN', file, 'sections', 'Letzter Block sollte ein Block cta als Abschluss sein (Briefing 10)');
  if (page.type === 'service') {
    if (!page.hero.priceFrom) report('WARN', file, 'hero.priceFrom', 'Leistungsseite ohne „ab“ Preis im ersten Bildschirm (Briefing 10)');
    if (!types.includes('faq')) report('WARN', file, 'sections', 'Leistungsseite ohne Block faq');
    if (!types.includes('pricing') && !types.includes('priceTable')) report('WARN', file, 'sections', 'Leistungsseite ohne Preisblock');
  }
  if (!registryRef(page.slug) && !page.label && plainText(page.hero.h1).length > 40) {
    report('WARN', file, 'label', 'Kurzname fehlt. Brotkrumen und Karten zeigen sonst die ganze H1');
  }
  if (registryRef(page.slug) && page.label) report('WARN', file, 'label', 'Wird ignoriert. Der Kurzname dieser Seite steht in site.config.ts');
}

function checkSeo(file: string, page: Page): void {
  const title = plainText(page.seo.title);
  const description = plainText(page.seo.description);
  if (title.length > 60) report('ERROR', file, 'seo.title', `Title hat ${title.length} Zeichen, erlaubt sind höchstens 60 („${title}“)`);
  else if (title.length < 30) report('WARN', file, 'seo.title', `Title hat nur ${title.length} Zeichen, Empfehlung 50 bis 60`);
  if (description.length < 120 || description.length > 155) {
    report('ERROR', file, 'seo.description', `Description hat ${description.length} Zeichen, erlaubt sind 120 bis 155`);
  }

  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ');
  const h1 = normalize(plainText(page.hero.h1));
  const missing = normalize(page.seo.primaryKeyword)
    .split(' ')
    .filter((word) => word.length > 2 && !h1.includes(word));
  if (missing.length > 0 && !isNoindex(page) && page.type !== 'legal') {
    report('WARN', file, 'hero.h1', `Hauptkeyword „${page.seo.primaryKeyword}“ steht nicht vollständig in der H1 (fehlt: ${missing.join(', ')})`);
  }
  if (page.seo.primaryKeyword !== page.seo.primaryKeyword.toLowerCase()) report('WARN', file, 'seo.primaryKeyword', 'Keywords bitte klein schreiben wie in keywords.md');
}

/* ------------------------------------------------------------------ */
/* Ablauf                                                              */
/* ------------------------------------------------------------------ */

const rawFiles = readRawPageFiles();
const pages: { file: string; page: Page }[] = [];

for (const item of rawFiles) {
  knownSlugs.add(item.slug);
  if (!isValidSlug(item.slug)) report('ERROR', item.file, '-', 'Dateiname: nur Kleinbuchstaben, Ziffern und einzelne Bindestriche je Abschnitt');
  if (isReservedHash(pathToHash(slugToPath(item.slug)))) report('ERROR', item.file, '-', 'Dieser Name ist in der Vorschau reserviert (settings, sidebar, customize, upgrade, downloads, comment-*)');
  if (item.parseError) {
    report('ERROR', item.file, '-', `Kein gültiges JSON: ${item.parseError}`);
    continue;
  }
  const result = PageSchema.safeParse(item.raw);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path.map((part) => (typeof part === 'number' ? `[${part}]` : `.${String(part)}`)).join('').replace(/^\./, '') || '-';
      const last = String(issue.path[issue.path.length - 1] ?? '');
      const section = /icon/i.test(last) ? 'Abschnitt 7' : /price/i.test(last) ? 'Abschnitt 6.1' : /service/i.test(last) ? 'Abschnitt 6.2' : 'Abschnitt 8';
      const message = /erhalten undefined$/.test(issue.message)
        ? 'Pflichtfeld fehlt'
        : issue.message.length > 180
          ? `Ungültiger Wert. Erlaubte Werte stehen in SCHEMA.md, ${section}`
          : issue.message;
      report('ERROR', item.file, field, `Schema: ${message}`);
    }
    continue;
  }
  pages.push({ file: item.file, page: toPage(item.slug, result.data) });
}

for (const [slug, type] of Object.entries(EXPECTED_PAGES)) {
  if (!knownSlugs.has(slug)) report('ERROR', slugToFile(slug), '-', `Inhaltsdatei fehlt (Seitentyp ${type}, Briefing Abschnitt 9)`);
}

for (const { page } of pages) anchorsBySlug.set(page.slug, new Set(collectAnchors(page).ids));

const visualsFile = path.join(CONTENT_ROOT, 'visuals.json');
const knownVisuals: Set<string> | undefined = fs.existsSync(visualsFile)
  ? new Set(Object.keys((JSON.parse(fs.readFileSync(visualsFile, 'utf8')) as { visuals?: Record<string, unknown> }).visuals ?? {}))
  : undefined;
const VISUAL_KEYS = new Set(['visual', 'visible', 'thermal', 'poster', 'ogImage', 'band']);

for (const { file, page } of pages) {
  currentSlug = page.slug;
  const expected = EXPECTED_PAGES[page.slug];
  if (expected === undefined) report('WARN', file, '-', 'Slug steht nicht in der Seitenstruktur (EXPECTED_PAGES in site.config.ts)');
  else if (expected !== page.type) report('ERROR', file, 'type', `Seitentyp ist ${page.type}, erwartet wird ${expected}`);

  const { slug: _slug, path: _path, ...data } = page;
  void _slug;
  void _path;

  let h1Fields = 0;
  walk(rootSchema, data, [], ({ path: field, key, value, schema, ref }) => {
    if (key === 'h1') h1Fields += 1;
    if (ref === 'Cta' && value && typeof value === 'object') checkCta(file, field, value as Record<string, unknown>);
    if (typeof value !== 'string') return;
    if (key === '_note') return;
    if (key === 'href') return checkHref(file, field, value);
    if (VISUAL_KEYS.has(key) && schema.pattern) {
      if (knownVisuals && !knownVisuals.has(value)) report('WARN', file, field, `Bildplatz „${value}“ steht nicht in content/visuals.json (es erscheint das Marken Visual)`);
      return;
    }
    if (schema.enum || schema.pattern || schema.const !== undefined) return;
    checkText(file, field, value, schema);
  });
  if (h1Fields !== 1) report('ERROR', file, 'hero.h1', `Genau eine H1 je Seite, gefunden: ${h1Fields}`);

  checkSeo(file, page);
  checkBlocks(file, page);
}

function duplicates(label: string, field: string, pick: (page: Page) => string): void {
  const seen = new Map<string, string>();
  for (const { file, page } of pages) {
    if (isNoindex(page)) continue;
    const value = pick(page).toLowerCase();
    const first = seen.get(value);
    if (first) report('WARN', file, field, `${label} doppelt, auch in ${first}`);
    else seen.set(value, file);
  }
}
duplicates('Title', 'seo.title', (page) => plainText(page.seo.title));
duplicates('Description', 'seo.description', (page) => plainText(page.seo.description));
duplicates('H1', 'hero.h1', (page) => plainText(page.hero.h1));
duplicates('Hauptkeyword', 'seo.primaryKeyword', (page) => page.seo.primaryKeyword);

/* ------------------------------------------------------------------ */
/* Ausgabe                                                             */
/* ------------------------------------------------------------------ */

const strict = args.has('--strict');
const placeholders = pages.filter(({ page }) => page._placeholder === true).map(({ file }) => file);
const errors = issues.filter((issue) => issue.level === 'ERROR');
const warnings = issues.filter((issue) => issue.level === 'WARN');
const shown = (args.has('--no-warn') ? errors : issues).sort(
  (a, b) => a.file.localeCompare(b.file) || a.level.localeCompare(b.level) || a.field.localeCompare(b.field),
);
const summary = {
  pages: rawFiles.length,
  expected: Object.keys(EXPECTED_PAGES).length,
  errors: errors.length,
  warnings: warnings.length,
  placeholders: placeholders.length,
};

if (args.has('--json')) {
  console.log(JSON.stringify({ summary, issues: shown, placeholders }, null, 2));
} else {
  for (const issue of shown) console.log([issue.level, issue.file, issue.field, issue.problem].join('\t'));
  if (args.has('--placeholders')) for (const file of placeholders) console.log(['PLACEHOLDER', file, '_placeholder', 'Platzhalter, noch kein finaler Text'].join('\t'));
  console.log(
    ['SUMMARY', `pages=${summary.pages}`, `expected=${summary.expected}`, `errors=${summary.errors}`, `warnings=${summary.warnings}`, `placeholders=${summary.placeholders}`].join('\t'),
  );
}

process.exit(errors.length > 0 || (strict && warnings.length > 0) ? 1 : 0);
