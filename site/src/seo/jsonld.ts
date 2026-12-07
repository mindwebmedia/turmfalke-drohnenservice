/**
 * Strukturierte Daten (JSON-LD). Rein funktional, ohne Framework. Ein @graph je Seite, Knoten über @id verbunden.
 *
 *   Organization         die Marke (Name, Logo, Kontakt, Rechtsträger), auf jeder indexierbaren Seite
 *   ProfessionalService  das lokale Unternehmen in Ottweiler mit areaServed (Länder und Städte), OHNE Bewertungen.
 *                        Anschrift und geo nur so weit, wie site.config.ts sie bestätigt (heute: Ort, Land, Bundesland)
 *   WebSite              die Website, auf jeder Seite (Ziel von isPartOf)
 *   WebPage              die Seite selbst (AboutPage, ContactPage, CollectionPage je nach Typ) mit Brotkrumen und Bild
 *   Service              je Leistungsseite, mit offers (Pakete aus site.config.ts, netto: valueAddedTaxIncluded false)
 *   Article              Ratgeber, mit author, publisher, datePublished, dateModified, image
 *   FAQPage              wo ein Block faq steht. Google zeigt dafür seit 07.05.2026 keine Rich Results mehr,
 *                        das Markup bleibt gültig und beschreibt die Fragen für andere Suchsysteme
 *   BreadcrumbList       auf allen Seiten außer der Startseite
 *
 * Es werden nie Bewertungen, Sterne oder Auszeichnungen ausgegeben (Briefing Abschnitt 2).
 * Prüfung gegen das Vokabular von schema.org und gegen den sichtbaren Text: scripts/seo-audit.py (npm run seo).
 */
import { siteConfig, REGION_IDS, SERVICE_IDS, servicePath, type PriceId } from '@config';
import { plainText, plainTextAsShown } from '@/content/inline';
import { breadcrumbs, isNoindex, registryRef } from '@/content/page-index';
import type { Page, PageIndex } from '@/content/types';
import type { VisualManifest } from '@/shell/contract';
import { absoluteUrl, pageImage, pageLastModified, pageStand, shareImage } from './metadata';

export { pageStand };

type Node = Record<string, unknown>;

const ORG_ID = `${siteConfig.url}/#organisation`;
const BUSINESS_ID = `${siteConfig.url}/#unternehmen`;
const WEBSITE_ID = `${siteConfig.url}/#website`;
const LOGO = { path: '/icon-512.png', width: 512, height: 512 };

const pageId = (page: Page) => `${absoluteUrl(page.path)}#seite`;
const crumbsId = (page: Page) => `${absoluteUrl(page.path)}#brotkrumen`;

function areaServed(): Node[] {
  return [
    ...siteConfig.area.states.map((name) => ({ '@type': 'State', name })),
    ...REGION_IDS.filter((id) => siteConfig.regions[id].kind === 'stadt').map((id) => ({ '@type': 'City', name: siteConfig.regions[id].label })),
  ];
}

function logo(): Node {
  return { '@type': 'ImageObject', url: absoluteUrl(LOGO.path), width: LOGO.width, height: LOGO.height, caption: siteConfig.brand.name };
}

function organization(): Node {
  const { brand, contact } = siteConfig;
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: brand.name,
    alternateName: brand.shortName,
    url: `${siteConfig.url}/`,
    logo: logo(),
    slogan: brand.claim,
    email: contact.email,
    telephone: contact.phoneE164,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: contact.phoneE164,
      email: contact.email,
      areaServed: siteConfig.area.states.map((name) => ({ '@type': 'State', name })),
      availableLanguage: 'de',
    },
    parentOrganization: { '@type': 'Organization', name: brand.legalName },
    ...(siteConfig.profiles.length > 0 ? { sameAs: [...siteConfig.profiles] } : {}),
  };
}

function business(page: Page, visuals: VisualManifest): Node {
  const { address, contact, brand } = siteConfig;
  const home = visuals['hero-startseite'];
  return {
    '@type': 'ProfessionalService',
    '@id': BUSINESS_ID,
    name: brand.name,
    description: `Drohnendienstleistungen für Unternehmen und Hausbesitzer im Saarland und in Rheinland-Pfalz: Thermografie, Dachinspektion, Vermessung, 3D Modell, Baudokumentation und Luftaufnahmen. Basis ${siteConfig.area.base}.`,
    url: `${siteConfig.url}/`,
    telephone: contact.phoneE164,
    email: contact.email,
    logo: logo(),
    ...(home?.src ? { image: absoluteUrl(`/${home.src}`) } : {}),
    // Nur bestätigte Teile der Anschrift. Straße und Postleitzahl folgen nach Bestätigung (FAKTEN_OFFEN.md). Kein geo ohne Anschrift.
    address: {
      '@type': 'PostalAddress',
      ...(address.street ? { streetAddress: address.street } : {}),
      ...(address.postalCode ? { postalCode: address.postalCode } : {}),
      addressLocality: address.city,
      addressRegion: address.state,
      addressCountry: address.country,
    },
    areaServed: areaServed(),
    knowsAbout: SERVICE_IDS.map((id) => siteConfig.services[id].label),
    parentOrganization: { '@id': ORG_ID },
    ...(page.slug === ''
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Leistungen',
            itemListElement: SERVICE_IDS.map((id) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: siteConfig.services[id].label, url: absoluteUrl(servicePath(id)) },
            })),
          },
        }
      : {}),
    ...(siteConfig.profiles.length > 0 ? { sameAs: [...siteConfig.profiles] } : {}),
  };
}

function website(): Node {
  // name und alternateName: Google nutzt sie für den Namen der Website im Suchergebnis (Site names).
  return { '@type': 'WebSite', '@id': WEBSITE_ID, name: siteConfig.brand.name, alternateName: siteConfig.brand.shortName, url: `${siteConfig.url}/`, inLanguage: siteConfig.locale, publisher: { '@id': ORG_ID } };
}

/** Autor für Ratgeber und Leistungsseiten: eine Person aus der Konfiguration, sonst die Marke. */
function author(page: Page): Node {
  const person = page.meta?.author ? { name: page.meta.author } : siteConfig.editorial.author;
  return person
    ? { '@type': 'Person', name: person.name, ...('jobTitle' in person && person.jobTitle ? { jobTitle: person.jobTitle } : {}), url: absoluteUrl(siteConfig.editorial.aboutPath), worksFor: { '@id': ORG_ID } }
    : { '@id': ORG_ID };
}

function webPage(page: Page, visuals: VisualManifest, hasCrumbs: boolean): Node {
  const type = page.type === 'about' ? 'AboutPage' : page.type === 'contact' ? 'ContactPage' : page.type === 'hub' ? 'CollectionPage' : 'WebPage';
  const image = pageImage(page, visuals);
  const ref = registryRef(page.slug);
  return {
    '@type': type,
    '@id': pageId(page),
    url: absoluteUrl(page.path),
    name: plainText(page.seo.title),
    description: plainText(page.seo.description),
    inLanguage: siteConfig.locale,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ref?.kind === 'service' ? `${absoluteUrl(page.path)}#leistung` : BUSINESS_ID },
    publisher: { '@id': ORG_ID },
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image.url, width: image.width, height: image.height, caption: image.alt } } : {}),
    ...(hasCrumbs ? { breadcrumb: { '@id': crumbsId(page) } } : {}),
    ...(page.meta?.publishedAt ? { datePublished: page.meta.publishedAt } : {}),
    dateModified: pageLastModified(page),
  };
}

function breadcrumbList(page: Page, index: PageIndex): Node | undefined {
  const crumbs = breadcrumbs(page.slug, index);
  if (crumbs.length < 2) return undefined;
  return {
    '@type': 'BreadcrumbList',
    '@id': crumbsId(page),
    itemListElement: crumbs.map((crumb, position) => ({ '@type': 'ListItem', position: position + 1, name: crumb.label, item: absoluteUrl(crumb.path) })),
  };
}

function faqPage(page: Page): Node | undefined {
  const items = page.sections.flatMap((block) => (block.type === 'faq' ? block.items : []));
  if (items.length === 0) return undefined;
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(page.path)}#fragen`,
    isPartOf: { '@id': pageId(page) },
    inLanguage: siteConfig.locale,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: plainText(item.question),
      // Genau der sichtbare Text (mit „zzgl. USt.“ hinter dem ersten Preis), damit Daten und Seite übereinstimmen.
      acceptedAnswer: { '@type': 'Answer', text: plainTextAsShown(item.answer) },
    })),
  };
}

/** Einheit eines Preises als Text für UnitPriceSpecification.unitText. */
const UNIT_TEXT: Partial<Record<string, string>> = { monat: 'Monat', einsatztag: 'Einsatztag' };

function offer(id: PriceId, url: string): Node | undefined {
  const price = siteConfig.prices[id];
  if (price.amount <= 0 || price.kind === 'zuschlag') return undefined;
  const amount = price.amount.toFixed(2);
  const from = 'from' in price && price.from === true;
  const unit = UNIT_TEXT[price.unit];
  return {
    '@type': 'Offer',
    name: price.label,
    ...('scope' in price && price.scope ? { description: price.scope } : {}),
    url,
    price: amount,
    priceCurrency: siteConfig.currency,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: amount,
      priceCurrency: siteConfig.currency,
      // Alle Preise der Website sind Nettopreise für Unternehmen (Briefing Abschnitt 4).
      valueAddedTaxIncluded: false,
      ...(from ? { minPrice: amount } : {}),
      ...(unit ? { unitText: unit } : {}),
    },
    seller: { '@id': BUSINESS_ID },
  };
}

function service(page: Page, visuals: VisualManifest): Node | undefined {
  const ref = registryRef(page.slug);
  if (ref?.kind !== 'service') return undefined;
  const config = siteConfig.services[ref.id];
  const url = absoluteUrl(page.path);
  const offers = config.prices.map((id) => offer(id, url)).filter((node): node is Node => node !== undefined);
  const image = pageImage(page, visuals);
  return {
    '@type': 'Service',
    '@id': `${url}#leistung`,
    name: config.label,
    serviceType: config.label,
    description: plainText(page.seo.description),
    url,
    provider: { '@id': BUSINESS_ID },
    brand: { '@id': ORG_ID },
    areaServed: areaServed(),
    ...(image ? { image: image.url } : {}),
    ...(offers.length === 1 ? { offers: offers[0] } : offers.length > 1 ? { offers } : {}),
  };
}

function article(page: Page, visuals: VisualManifest): Node | undefined {
  if (page.type !== 'article') return undefined;
  // Google empfiehlt mehrere Seitenverhältnisse: Bild des ersten Bildschirms (3 zu 2) und Vorschaubild (1,91 zu 1).
  const images = [pageImage(page, visuals), shareImage(page, visuals)].filter((item): item is NonNullable<typeof item> => item !== undefined);
  const urls = [...new Set(images.map((item) => item.url))];
  const stand = pageStand(page);
  return {
    '@type': 'Article',
    '@id': `${absoluteUrl(page.path)}#artikel`,
    headline: plainText(page.hero.h1),
    description: plainText(page.seo.description),
    inLanguage: siteConfig.locale,
    mainEntityOfPage: { '@id': pageId(page) },
    isPartOf: { '@id': pageId(page) },
    articleSection: 'Ratgeber',
    ...(page.meta?.publishedAt ? { datePublished: page.meta.publishedAt } : {}),
    ...(stand ? { dateModified: stand } : {}),
    author: author(page),
    publisher: { '@id': ORG_ID },
    ...(urls.length > 0 ? { image: urls } : {}),
  };
}

/** Alle Knoten einer Seite als ein @graph. undefined bei Seiten, die nicht indexiert werden (Danke, Fehlerseite). */
export function buildJsonLd(page: Page, index: PageIndex, visuals: VisualManifest): Node | undefined {
  if (isNoindex(page)) return undefined;
  const crumbs = breadcrumbList(page, index);
  const graph = [
    organization(),
    business(page, visuals),
    website(),
    webPage(page, visuals, crumbs !== undefined),
    service(page, visuals),
    article(page, visuals),
    faqPage(page),
    crumbs,
  ].filter((node): node is Node => node !== undefined);
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Sicher für ein script Element: das Zeichen < wird ersetzt (Empfehlung der Next Doku). */
export function serializeJsonLd(data: Node): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
