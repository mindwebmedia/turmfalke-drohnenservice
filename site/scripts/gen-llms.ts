/**
 * Erzeugt public/llms.txt: knappe Übersicht der Website für Sprachmodelle und Antwortsysteme (Vorschlag llmstxt.org).
 * Läuft in `npm run gen` (vor build, dev, typecheck). Quelle sind die Inhalte, damit die Datei nie veraltet.
 *
 * Hinweis aus der Recherche (03_content/research-seo-2026.md): Google Suche nutzt llms.txt nicht, die Datei schadet aber
 * nicht und hilft anderen Systemen, die Seiten und Kernfakten schnell zu finden. Inhalt: nur, was auf der Website steht.
 */
import fs from 'node:fs';
import path from 'node:path';
import { siteConfig, SERVICE_IDS, INDUSTRY_IDS, REGION_IDS, ARTICLE_IDS, servicePath, industryPath, regionPath, articlePath } from '@config';
import { loadPages } from '@/content/fs-loader';
import { plainText } from '@/content/inline';
import { isNoindex } from '@/content/page-index';
import { getPrice, formatEuro } from '@/lib/pricing';
import type { Page } from '@/content/types';

const OUT = path.join(process.cwd(), 'public', 'llms.txt');
const pages = loadPages();
const byPath = new Map<string, Page>(pages.map((page) => [page.path, page]));
const url = (p: string) => `${siteConfig.url}${p === '/' ? '/' : p}`;

function line(p: string): string | undefined {
  const page = byPath.get(p);
  if (!page || isNoindex(page)) return undefined;
  const title = plainText(page.seo.title).replace(/\s*\|\s*.*$/, '');
  return `- [${title}](${url(p)}): ${plainText(page.seo.description)}`;
}

const section = (title: string, paths: readonly string[]) => {
  const lines = paths.map(line).filter((value): value is string => value !== undefined);
  return lines.length > 0 ? [`## ${title}`, '', ...lines, ''] : [];
};

const prices = SERVICE_IDS.map((id) => {
  const service = siteConfig.services[id];
  const price = getPrice(service.priceFrom);
  const amount = price.amount > 0 ? `${price.from ? "ab " : ""}${formatEuro(price.amount)} netto` : "kostenlos";
  return `- ${service.label}: ${price.label} ${amount}${price.scope ? ` (${price.scope})` : ''}`;
});

const text = [
  `# ${siteConfig.brand.name}`,
  '',
  `> ${siteConfig.brand.claim} Drohnenservice für Unternehmen und Hausbesitzer im Saarland und in Rheinland-Pfalz: Wärmebild, Detailaufnahmen und 3D Vermessung in einem Einsatz, Bericht mit Prioritäten, Festpreis vor dem Flug.`,
  '',
  `- Basis: ${siteConfig.area.base} (${siteConfig.address.district}, ${siteConfig.address.state})`,
  `- Einsatzgebiet: ${siteConfig.area.summary}. Anfahrt bis 50 km ab ${siteConfig.area.base} im Festpreis enthalten.`,
  `- Anbieter: ${siteConfig.brand.legalNote}`,
  `- Kontakt: Telefon ${siteConfig.contact.phone}, E-Mail ${siteConfig.contact.email}`,
  '- Preise: netto für Unternehmen zzgl. 19 % USt. Privatkunden sehen auf der Website Bruttopreise. Richtpreis im Rechner, verbindlicher Festpreis vor dem Flug.',
  '- Wichtig: Thermografie liefert Befunde und Hinweise, kein Sachverständigengutachten. Vermessung per Drohne ist keine amtliche Vermessung.',
  '',
  '## Einstiegspreise je Leistung',
  '',
  ...prices,
  '',
  ...section('Leistungen', ['/leistungen', ...SERVICE_IDS.map(servicePath)]),
  ...section('Branchen', ['/branchen', ...INDUSTRY_IDS.map(industryPath)]),
  ...section('Einsatzgebiet', ['/einsatzgebiet', ...REGION_IDS.map(regionPath)]),
  ...section('Ratgeber', ['/ratgeber', ...ARTICLE_IDS.map(articlePath)]),
  ...section('Unternehmen und Preise', ['/', '/preise', '/projekte', '/technik', '/ueber-uns', '/partner', '/kontakt', '/anfrage']),
  ...section('Optional', ['/impressum', '/datenschutz']),
].join('\n');

const previous = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
if (previous !== text) fs.writeFileSync(OUT, text);
console.log(['LLMS', `seiten=${text.split('\n').filter((value) => value.startsWith('- [')).length}`, previous === text ? 'unverändert' : 'geschrieben'].join('\t'));
