/**
 * Strukturierte Daten (JSON-LD). Rein funktional, ohne Framework.
 *
 *   ProfessionalService  auf jeder indexierbaren Seite, mit areaServed, OHNE Bewertungen
 *   WebSite              auf der Startseite
 *   Service              je Leistungsseite
 *   FAQPage              wo ein Block faq existiert
 *   BreadcrumbList       auf allen Seiten außer der Startseite
 *   Article              für Ratgeber
 *
 * Es werden nie Bewertungen, Sterne oder Auszeichnungen ausgegeben (Briefing Abschnitt 2).
 */
import { siteConfig, REGION_IDS } from '@config';
import { plainText } from '@/content/inline';
import { breadcrumbs, isNoindex, registryRef } from '@/content/page-index';
import type { Page, PageIndex } from '@/content/types';
import type { VisualManifest } from '@/shell/contract';
import { absoluteUrl, shareImage } from './metadata';

type Node = Record<string, unknown>;

const BUSINESS_ID = `${siteConfig.url}/#unternehmen`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

function areaServed(): Node[] {
  return [
    ...siteConfig.area.states.map((name) => ({ '@type': 'State', name })),
    ...REGION_IDS.filter((id) => siteConfig.regions[id].kind === 'stadt').map((id) => ({ '@type': 'City', name: siteConfig.regions[id].label })),
  ];
}

function business(): Node {
  const { address, contact, brand } = siteConfig;
  return {
    '@type': 'ProfessionalService',
    '@id': BUSINESS_ID,
    name: brand.name,
    slogan: brand.claim,
    url: `${siteConfig.url}/`,
    telephone: contact.phoneE164,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      ...(address.street ? { streetAddress: address.street } : {}),
      ...(address.postalCode ? { postalCode: address.postalCode } : {}),
      addressLocality: address.city,
      addressRegion: address.state,
      addressCountry: address.country,
    },
    areaServed: areaServed(),
    parentOrganization: { '@type': 'Organization', name: brand.legalName },
  };
}

function breadcrumbList(page: Page, index: PageIndex): Node | undefined {
  const crumbs = breadcrumbs(page.slug, index);
  if (crumbs.length < 2) return undefined;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, position) => ({ '@type': 'ListItem', position: position + 1, name: crumb.label, item: absoluteUrl(crumb.path) })),
  };
}

function faqPage(page: Page): Node | undefined {
  const items = page.sections.flatMap((block) => (block.type === 'faq' ? block.items : []));
  if (items.length === 0) return undefined;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: plainText(item.question),
      acceptedAnswer: { '@type': 'Answer', text: plainText(item.answer) },
    })),
  };
}

function service(page: Page): Node | undefined {
  const ref = registryRef(page.slug);
  if (ref?.kind !== 'service') return undefined;
  const config = siteConfig.services[ref.id];
  const price = siteConfig.prices[page.hero.priceFrom ?? config.priceFrom];
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(page.path)}#leistung`,
    name: config.label,
    serviceType: config.label,
    description: plainText(page.seo.description),
    url: absoluteUrl(page.path),
    provider: { '@id': BUSINESS_ID },
    areaServed: siteConfig.area.states.map((name) => ({ '@type': 'State', name })),
    ...(price.amount > 0
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: siteConfig.currency,
            price: price.amount.toFixed(2),
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              priceCurrency: siteConfig.currency,
              price: price.amount.toFixed(2),
              valueAddedTaxIncluded: false,
              ...('from' in price && price.from ? { minPrice: price.amount.toFixed(2) } : {}),
            },
          },
        }
      : {}),
  };
}

function article(page: Page, visuals: VisualManifest): Node | undefined {
  if (page.type !== 'article') return undefined;
  const image = shareImage(page, visuals);
  const publisher = { '@type': 'Organization', '@id': BUSINESS_ID, name: siteConfig.brand.name };
  return {
    '@type': 'Article',
    headline: plainText(page.hero.h1),
    description: plainText(page.seo.description),
    inLanguage: siteConfig.locale,
    mainEntityOfPage: absoluteUrl(page.path),
    ...(page.meta?.publishedAt ? { datePublished: page.meta.publishedAt } : {}),
    ...(page.meta?.updatedAt || page.meta?.publishedAt ? { dateModified: page.meta.updatedAt ?? page.meta.publishedAt } : {}),
    author: page.meta?.author ? { '@type': 'Person', name: page.meta.author } : publisher,
    publisher,
    ...(image ? { image: image.url } : {}),
  };
}

/** Alle Knoten einer Seite als ein @graph. undefined bei Seiten, die nicht indexiert werden (Danke, Fehlerseite). */
export function buildJsonLd(page: Page, index: PageIndex, visuals: VisualManifest): Node | undefined {
  if (isNoindex(page)) return undefined;
  const website: Node | undefined =
    page.slug === '' ? { '@type': 'WebSite', '@id': WEBSITE_ID, name: siteConfig.brand.name, url: `${siteConfig.url}/`, inLanguage: siteConfig.locale, publisher: { '@id': BUSINESS_ID } } : undefined;
  const graph = [business(), website, service(page), article(page, visuals), faqPage(page), breadcrumbList(page, index)].filter((node): node is Node => node !== undefined);
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Sicher für ein script Element: das Zeichen < wird ersetzt (Empfehlung der Next Doku). */
export function serializeJsonLd(data: Node): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
