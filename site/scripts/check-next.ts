/**
 * Prüft das Ergebnis von `npm run build` (Next Hülle). Läuft in `npm run check`.
 *
 *   jede Seite aus content/pages liegt als fertige HTML Datei vor (statisch erzeugt)
 *   genau eine H1 je Seite, Title und Description wie in den Inhalten
 *   canonical gesetzt, robots noindex solange launch false ist
 *   strukturierte Daten sind gültiges JSON: ProfessionalService ohne Bewertungen,
 *   Service je Leistungsseite, FAQPage bei Block faq, BreadcrumbList, Article für Ratgeber
 *
 * Ausgabe: eine Zeile je Problem (ERROR, Datei, Problem), am Ende eine Zeile NEXT.
 */
import fs from 'node:fs';
import path from 'node:path';
import { siteConfig } from '@config';
import { loadPages } from '@/content/fs-loader';
import { plainText } from '@/content/inline';
import { isNoindex, registryRef } from '@/content/page-index';
import { absoluteUrl } from '@/seo/metadata';

const APP_DIR = path.join(process.cwd(), '.next/server/app');
const problems: string[] = [];
const fail = (file: string, problem: string) => problems.push(['ERROR', file, problem].join('\t'));

if (!fs.existsSync(APP_DIR)) {
  console.log(['ERROR', '.next', 'fehlt. Bitte zuerst bauen: npm run build'].join('\t'));
  process.exit(1);
}

const decode = (value: string) => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const pages = loadPages();
let checked = 0;

for (const page of pages) {
  const name = page.type === 'notFound' ? '_not-found' : page.slug === '' ? 'index' : page.slug;
  const file = path.join(APP_DIR, `${name}.html`);
  const label = path.relative(process.cwd(), file);
  if (!fs.existsSync(file)) {
    fail(label, 'Seite wurde nicht statisch erzeugt');
    continue;
  }
  checked += 1;
  const html = fs.readFileSync(file, 'utf8');

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) fail(label, `${h1} H1 statt genau einer`);

  const title = decode(/<title>(.*?)<\/title>/.exec(html)?.[1] ?? '');
  if (title !== plainText(page.seo.title)) fail(label, `Title weicht ab: „${title}“`);

  const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((match) => match[1] ?? '');
  const noindex = robots.some((value) => value.includes('noindex'));
  if ((!siteConfig.launch || isNoindex(page)) && !noindex) fail(label, 'robots noindex fehlt');
  if (siteConfig.launch && !isNoindex(page) && noindex) fail(label, 'Seite steht auf noindex, obwohl launch true ist');

  if (page.type === 'notFound') continue;

  const description = decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '');
  if (description !== plainText(page.seo.description)) fail(label, 'Description weicht ab');

  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
  const expected = absoluteUrl(page.path).replace(/\/$/, '');
  if (canonical?.replace(/\/$/, '') !== expected) fail(label, `canonical ist „${canonical ?? 'leer'}“, erwartet ${expected}`);

  const scripts = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((match) => match[1] ?? '');
  if (isNoindex(page)) {
    if (scripts.length > 0) fail(label, 'Strukturierte Daten auf einer Seite, die nicht indexiert wird');
    continue;
  }
  if (scripts.length !== 1) {
    fail(label, `${scripts.length} JSON-LD Blöcke statt genau einem`);
    continue;
  }
  let graph: { '@type'?: string; [key: string]: unknown }[] = [];
  try {
    graph = (JSON.parse(scripts[0] ?? '') as { '@graph': typeof graph })['@graph'];
  } catch {
    fail(label, 'JSON-LD ist kein gültiges JSON');
    continue;
  }
  const types = graph.map((node) => node['@type']);
  const need = (type: string, condition: boolean) => {
    if (condition && !types.includes(type)) fail(label, `JSON-LD ${type} fehlt`);
    if (!condition && types.includes(type)) fail(label, `JSON-LD ${type} ist hier nicht vorgesehen`);
  };
  need('ProfessionalService', true);
  need('Service', registryRef(page.slug)?.kind === 'service');
  need('FAQPage', page.sections.some((block) => block.type === 'faq'));
  need('BreadcrumbList', page.slug !== '');
  need('Article', page.type === 'article');
  const business = graph.find((node) => node['@type'] === 'ProfessionalService');
  if (business && !Array.isArray(business.areaServed)) fail(label, 'ProfessionalService ohne areaServed');
  if (/aggregateRating|"review"|ratingValue/.test(scripts[0] ?? '')) fail(label, 'JSON-LD enthält Bewertungen. Das ist nicht erlaubt (Briefing 2)');
}

const robotsFile = path.join(APP_DIR, 'robots.txt.body');
if (fs.existsSync(robotsFile)) {
  const robots = fs.readFileSync(robotsFile, 'utf8');
  if (!siteConfig.launch && !/Disallow: \/\s*$/m.test(robots)) fail('robots.txt', 'sperrt nicht alles, obwohl launch false ist');
} else {
  fail('robots.txt', 'wurde nicht erzeugt');
}

const sitemapFile = path.join(APP_DIR, 'sitemap.xml.body');
if (fs.existsSync(sitemapFile)) {
  const sitemap = fs.readFileSync(sitemapFile, 'utf8');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1] ?? '');
  const expected = pages.filter((page) => !isNoindex(page)).length;
  if (urls.length !== expected) fail('sitemap.xml', `${urls.length} Adressen, erwartet ${expected}`);
  if (urls.some((url) => /danke|\/404/.test(url))) fail('sitemap.xml', 'enthält Seiten, die nicht indexiert werden');
} else {
  fail('sitemap.xml', 'wurde nicht erzeugt');
}

for (const line of problems) console.log(line);
console.log(['NEXT', `seiten=${checked}/${pages.length}`, `launch=${siteConfig.launch}`, `fehler=${problems.length}`].join('\t'));
process.exit(problems.length > 0 ? 1 : 0);
