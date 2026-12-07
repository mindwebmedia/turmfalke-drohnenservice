/**
 * Abgeleitete Angaben über alle Seiten: Kurznamen, Listen, Brotkrumen, Querverweise.
 * Rein funktional, ohne Framework. Wird von beiden Hüllen genutzt.
 */
import {
  siteConfig,
  SERVICE_IDS,
  INDUSTRY_IDS,
  REGION_IDS,
  ARTICLE_IDS,
  servicePath,
  industryPath,
  regionPath,
  articlePath,
  type ArticleId,
  type IndustryId,
  type RegionId,
  type ServiceId,
} from '@config';
import { plainText } from './inline';
import { pathToSlug, slugToPath } from './routes';
import type { Crumb, Page, PageData, PageIndex, PageSummary } from './types';

export type RegistryRef =
  | { kind: 'service'; id: ServiceId }
  | { kind: 'industry'; id: IndustryId }
  | { kind: 'region'; id: RegionId };

const has = <T extends object>(object: T, key: string): key is Extract<keyof T, string> => Object.prototype.hasOwnProperty.call(object, key);

/** Ordnet einen Slug einer Leistung, Branche oder Region aus site.config.ts zu. */
export function registryRef(slug: string): RegistryRef | undefined {
  const [first, second, third] = slug.split('/');
  if (third !== undefined) return undefined;
  if (first === 'leistungen' && second && has(siteConfig.services, second)) return { kind: 'service', id: second };
  if (first === 'branchen' && second && has(siteConfig.industries, second)) return { kind: 'industry', id: second };
  if (second === undefined && first?.startsWith('drohnenservice-')) {
    const id = first.slice('drohnenservice-'.length);
    if (has(siteConfig.regions, id)) return { kind: 'region', id };
  }
  return undefined;
}

export function registryLabel(ref: RegistryRef): string {
  if (ref.kind === 'service') return siteConfig.services[ref.id].label;
  if (ref.kind === 'industry') return siteConfig.industries[ref.id].label;
  return siteConfig.regions[ref.id].label;
}

export function toPage(slug: string, data: PageData): Page {
  return { ...data, slug, path: slugToPath(slug) };
}

/** Seiten, die nie in Index und Sitemap stehen. */
export function isNoindex(page: Pick<Page, 'type' | 'seo'>): boolean {
  return page.type === 'thanks' || page.type === 'notFound' || page.seo.noindex === true;
}

export function summarize(page: Page): PageSummary {
  const ref = registryRef(page.slug);
  const service = ref?.kind === 'service' ? siteConfig.services[ref.id] : undefined;
  const icon = ref?.kind === 'service' ? siteConfig.services[ref.id].icon : ref?.kind === 'industry' ? siteConfig.industries[ref.id].icon : undefined;
  const visual = page.hero.visual;
  const priceFrom = page.hero.priceFrom ?? service?.priceFrom;
  return {
    slug: page.slug,
    path: page.path,
    type: page.type,
    label: ref ? registryLabel(ref) : plainText(page.label ?? page.hero.h1),
    teaser: plainText(page.teaser ?? page.hero.sub ?? page.seo.description),
    ...(service ? { benefit: service.benefit } : {}),
    ...(visual ? { visual } : {}),
    ...(priceFrom ? { priceFrom } : {}),
    ...(icon ? { icon } : {}),
    noindex: isNoindex(page),
    placeholder: page._placeholder === true,
  };
}

export function buildPageIndex(pages: readonly Page[]): PageIndex {
  return Object.fromEntries(pages.map((page) => [page.slug, summarize(page)]));
}

export type ListSource = 'services' | 'industries' | 'regions' | 'articles';

/** Pfade einer Liste in der Reihenfolge aus site.config.ts. */
export function listPaths(source: ListSource): string[] {
  switch (source) {
    case 'services':
      return SERVICE_IDS.map(servicePath);
    case 'industries':
      return INDUSTRY_IDS.map(industryPath);
    case 'regions':
      return REGION_IDS.map(regionPath);
    case 'articles':
      return ARTICLE_IDS.map(articlePath);
  }
}

export function pick(index: PageIndex, paths: readonly string[]): PageSummary[] {
  return paths.map((path) => index[pathToSlug(path)]).filter((item): item is PageSummary => item !== undefined);
}

/** Zusammenfassung der Seite hinter einem internen Linkziel (ohne Anker und Parameter). Für Bilder in Karten mit Link. */
export function summaryForHref(index: PageIndex, href: string): PageSummary | undefined {
  if (!href.startsWith('/')) return undefined;
  const path = href.split(/[?#]/)[0] ?? '';
  return index[pathToSlug(path)];
}

/** Kurzes Wort für die Art einer Seite in gemischten Kartenlisten („Leistung“, „Branche“, „Ratgeber“, „Region“). */
export function kindLabel(item: Pick<PageSummary, 'type'>): string | undefined {
  switch (item.type) {
    case 'service':
      return 'Leistung';
    case 'industry':
      return 'Branche';
    case 'article':
      return 'Ratgeber';
    case 'region':
      return 'Region';
    default:
      return undefined;
  }
}

export function listPages(index: PageIndex, source: ListSource): PageSummary[] {
  return pick(index, listPaths(source));
}

/** Logische Elternseite. Regionsseiten liegen flach, gehören aber unter /einsatzgebiet. */
export function parentSlug(slug: string, index: PageIndex): string | undefined {
  if (slug === '') return undefined;
  if (registryRef(slug)?.kind === 'region') return 'einsatzgebiet';
  const parts = slug.split('/');
  while (parts.length > 1) {
    parts.pop();
    const candidate = parts.join('/');
    if (index[candidate]) return candidate;
  }
  return '';
}

/** Brotkrumen von der Startseite bis zur Seite selbst. Leer auf der Startseite. */
export function breadcrumbs(slug: string, index: PageIndex): Crumb[] {
  if (slug === '') return [];
  const trail: Crumb[] = [];
  let current: string | undefined = slug;
  const seen = new Set<string>();
  while (current !== undefined && current !== '' && !seen.has(current)) {
    seen.add(current);
    const summary: PageSummary | undefined = index[current];
    trail.unshift({ label: summary?.label ?? current, path: slugToPath(current) });
    current = parentSlug(current, index);
  }
  trail.unshift({ label: 'Startseite', path: '/' });
  return trail;
}

export interface RelatedGroup {
  title: string;
  items: PageSummary[];
}

/**
 * Automatische Querverweise Leistung, Branche, Region aus der Zuordnung in site.config.ts.
 * Leistung: passende Branchen, Einsatzgebiet. Branche: ihre Leistungen, Einsatzgebiet. Region: alle Leistungen, weitere Orte.
 */
/** „im Saarland“, „in Rheinland-Pfalz“, „in Trier“: Verhältniswort passend zum Ort. */
export function inPlace(label: string): string {
  return label === 'Saarland' ? 'im Saarland' : `in ${label}`;
}

/** Ratgeber, die zu den Leistungen gehören (site.config.ts, services[...].articles), ohne Doppelte. */
function articlesFor(services: readonly ServiceId[]): ArticleId[] {
  const found: ArticleId[] = [];
  for (const id of services) {
    for (const article of (siteConfig.services[id] as { articles?: readonly ArticleId[] }).articles ?? []) {
      if (!found.includes(article)) found.push(article);
    }
  }
  return found;
}

/** Ratgeber, die für jede Region passen: Regeln für Drohnenflüge und die beiden Kostenfragen mit der meisten Nachfrage. */
const REGION_ARTICLES: readonly ArticleId[] = ['drohnenflug-regeln-saarland-rheinland-pfalz', 'dachinspektion-drohne-kosten', 'pv-thermografie-kosten'];

/**
 * Querverweise (Hub und Spoke): Leistung zu Branchen, Regionen, weiteren Leistungen und Ratgebern. Branche zu Leistungen,
 * Ratgebern und Regionen. Region zu Leistungen, Ratgebern und weiteren Orten. Ratgeber zu passenden Leistungen und weiteren
 * Ratgebern. Ankertext ist der Kurzname der Zielseite (Ratgeber: ihre Frage), dadurch variieren die Texte von selbst.
 */
export function relatedGroups(slug: string, index: PageIndex): RelatedGroup[] {
  const regions = pick(index, REGION_IDS.map(regionPath));
  const groups: RelatedGroup[] = [];
  const articleId = slug.startsWith('ratgeber/') ? (slug.slice('ratgeber/'.length) as ArticleId) : undefined;
  if (articleId && (ARTICLE_IDS as readonly string[]).includes(articleId)) {
    const services = SERVICE_IDS.filter((id) => articlesFor([id]).includes(articleId));
    groups.push({ title: 'Passende Leistungen', items: pick(index, services.map(servicePath)) });
    groups.push({ title: 'Weitere Ratgeber', items: pick(index, ARTICLE_IDS.filter((id) => id !== articleId).map(articlePath)) });
    return groups.filter((group) => group.items.length > 0);
  }
  const ref = registryRef(slug);
  if (!ref) return [];

  if (ref.kind === 'service') {
    const industries = INDUSTRY_IDS.filter((id) => (siteConfig.industries[id].services as readonly ServiceId[]).includes(ref.id));
    const others = siteConfig.featuredServices.filter((id) => id !== ref.id);
    groups.push({ title: 'Für Ihre Branche', items: pick(index, industries.map(industryPath)) });
    groups.push({ title: 'In Ihrer Region', items: regions });
    groups.push({ title: 'Weitere Leistungen', items: pick(index, others.map(servicePath)) });
    groups.push({ title: 'Ratgeber', items: pick(index, articlesFor([ref.id]).map(articlePath)) });
  } else if (ref.kind === 'industry') {
    const services = siteConfig.industries[ref.id].services;
    groups.push({ title: 'Passende Leistungen', items: pick(index, services.map(servicePath)) });
    groups.push({ title: 'Ratgeber', items: pick(index, articlesFor(services).slice(0, 3).map(articlePath)) });
    groups.push({ title: 'Einsatzgebiet', items: regions });
  } else {
    const ordered = [...siteConfig.featuredServices, ...SERVICE_IDS.filter((id) => !siteConfig.featuredServices.includes(id))];
    groups.push({ title: `Leistungen ${inPlace(registryLabel(ref))}`, items: pick(index, ordered.map(servicePath)) });
    groups.push({ title: 'Ratgeber', items: pick(index, REGION_ARTICLES.map(articlePath)) });
    groups.push({ title: 'Weitere Orte im Einsatzgebiet', items: regions.filter((item) => item.slug !== slug) });
  }
  return groups.filter((group) => group.items.length > 0);
}

/** Überschrift des automatischen Blocks mit Querverweisen: nennt das Thema der Seite statt „Passend dazu“. */
export function relatedTitle(slug: string): string {
  const ref = registryRef(slug);
  if (ref?.kind === 'service') return `${registryLabel(ref)}: passende Branchen, Orte und Ratgeber`;
  if (ref?.kind === 'industry') return `Drohnenservice für ${registryLabel(ref)}: Leistungen und Orte`;
  if (ref?.kind === 'region') return `Drohnenservice ${inPlace(registryLabel(ref))}: Leistungen und Nachbarorte`;
  return 'Weitere Seiten zum Thema';
}

/** Seitentypen, die automatische Querverweise bekommen. */
export function hasAutoLinks(page: Pick<Page, 'type' | 'options'>): boolean {
  return page.options?.autoLinks !== false && (page.type === 'service' || page.type === 'industry' || page.type === 'region');
}

/** Hauptaktion für eine Seite: auf Leistungsseiten mit vorausgewählter Leistung. */
export function primaryCtaHref(slug: string): string {
  const ref = registryRef(slug);
  return ref?.kind === 'service' ? `${siteConfig.primaryCta.href}?leistung=${ref.id}` : siteConfig.primaryCta.href;
}
