/**
 * SEO Angaben einer Seite. Rein funktional, ohne Framework.
 * Die Next Hülle macht daraus Metadata (src/app/[[...slug]]/page.tsx), die Vorschau nur den Titel.
 */
import { siteConfig } from '@config';
import { plainText } from '@/content/inline';
import { isNoindex } from '@/content/page-index';
import type { Page } from '@/content/types';
import type { VisualManifest } from '@/shell/contract';
import { OG_SIZE, ogImagePath } from './og';

export interface SeoData {
  title: string;
  description: string;
  /** Pfad der Seite, zum Beispiel /leistungen/pv-thermografie. */
  path: string;
  /** Vollständige Adresse. */
  canonical: string;
  /** true: nicht indexieren. Vor dem Livegang (launch false) gilt das für jede Seite. */
  noindex: boolean;
  type: 'website' | 'article';
  image?: { url: string; width: number; height: number; alt: string; type?: string };
  publishedAt?: string;
  updatedAt?: string;
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path === '/' ? '/' : path}`;
}

/**
 * Vorschaubild der Seite in 1200 × 630 px (public/og, erzeugt von scripts/gen-og.ts in npm run gen). Nur indexierbare
 * Seiten haben eines. Titel im Bild: H1 der Seite, auf der Startseite der Claim.
 */
export function ogCard(page: Page): SeoData['image'] {
  if (isNoindex(page)) return undefined;
  const text = page.type === 'home' ? siteConfig.brand.claim : plainText(page.hero.h1);
  return {
    url: absoluteUrl(`/${ogImagePath(page.slug)}`),
    ...OG_SIZE,
    alt: `Logo von ${siteConfig.brand.name} mit dem Titel „${text}“`,
    type: 'image/png',
  };
}

/**
 * Bild für die Vorschau beim Teilen: seo.ogImage (eigener Bildplatz aus den Inhalten), sonst das erzeugte Vorschaubild
 * der Seite, sonst hero.visual, sonst og-standard. Bildplätze nur, wenn die Datei existiert.
 */
export function shareImage(page: Page, visuals: VisualManifest): SeoData['image'] {
  const own = page.seo.ogImage ? visuals[page.seo.ogImage] : undefined;
  if (own?.src && own.width && own.height) {
    return { url: absoluteUrl(`/${own.src}`), width: own.width, height: own.height, alt: own.alt ?? '' };
  }
  const card = ogCard(page);
  if (card) return card;
  for (const name of [page.hero.visual, 'og-standard']) {
    const entry = name ? visuals[name] : undefined;
    if (entry?.src && entry.width && entry.height) {
      return { url: absoluteUrl(`/${entry.src}`), width: entry.width, height: entry.height, alt: entry.alt ?? '' };
    }
  }
  return undefined;
}

/** Bild der Seite selbst (seo.ogImage oder erster Bildschirm), ohne Ersatzbild. Für primaryImageOfPage und Service.image. */
export function pageImage(page: Page, visuals: VisualManifest): SeoData['image'] {
  for (const name of [page.seo.ogImage, page.hero.visual]) {
    const entry = name ? visuals[name] : undefined;
    if (entry?.src && entry.width && entry.height) {
      return { url: absoluteUrl(`/${entry.src}`), width: entry.width, height: entry.height, alt: entry.alt ?? '' };
    }
  }
  return undefined;
}

/**
 * Alle Bilder, die eine Seite zeigt und die als Datei vorliegen: jeder Bildplatz, den die Inhalte der Seite nennen
 * (erster Bildschirm, Bildbänder, Blöcke), dazu die Bilder der Karten in Listen (Hubs). Für image:image in der Sitemap.
 */
export function pageImages(page: Page, visuals: VisualManifest, listed: readonly string[] = []): string[] {
  const names = new Set<string>();
  const walk = (value: unknown): void => {
    if (typeof value === 'string') {
      if (visuals[value]?.src) names.add(value);
    } else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(page.hero);
  walk(page.sections);
  listed.forEach(walk);
  return [...names].map((name) => absoluteUrl(`/${visuals[name]?.src ?? ''}`));
}

/** Stand einer Seite: meta.updatedAt, sonst meta.publishedAt, bei Leistungsseiten sonst der Stand aus der Konfiguration. */
export function pageStand(page: Page): string | undefined {
  return page.meta?.updatedAt ?? page.meta?.publishedAt ?? (page.type === 'service' ? siteConfig.editorial.stand : undefined);
}

/**
 * Letzte Änderung einer Seite für Sitemap (lastmod) und WebPage.dateModified: Stand der Seite, sonst der Stand der
 * Inhalte aus der Konfiguration (editorial.stand). Wer eine Seite inhaltlich ändert, setzt meta.updatedAt.
 */
export function pageLastModified(page: Page): string {
  return pageStand(page) ?? siteConfig.editorial.stand;
}

export function buildSeo(page: Page, visuals: VisualManifest): SeoData {
  const image = shareImage(page, visuals);
  return {
    title: plainText(page.seo.title),
    description: plainText(page.seo.description),
    path: page.path,
    canonical: absoluteUrl(page.path),
    noindex: !siteConfig.launch || isNoindex(page),
    type: page.type === 'article' ? 'article' : 'website',
    ...(image ? { image } : {}),
    ...(page.meta?.publishedAt ? { publishedAt: page.meta.publishedAt } : {}),
    ...(page.meta?.updatedAt ? { updatedAt: page.meta.updatedAt } : {}),
  };
}
