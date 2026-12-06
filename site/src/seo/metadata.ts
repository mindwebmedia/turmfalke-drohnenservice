/**
 * SEO Angaben einer Seite. Rein funktional, ohne Framework.
 * Die Next Hülle macht daraus Metadata (src/app/[[...slug]]/page.tsx), die Vorschau nur den Titel.
 */
import { siteConfig } from '@config';
import { plainText } from '@/content/inline';
import { isNoindex } from '@/content/page-index';
import type { Page } from '@/content/types';
import type { VisualManifest } from '@/shell/contract';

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
  image?: { url: string; width: number; height: number; alt: string };
  publishedAt?: string;
  updatedAt?: string;
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path === '/' ? '/' : path}`;
}

/** Bild für die Vorschau beim Teilen: seo.ogImage, sonst hero.visual, sonst og-standard. Nur wenn die Datei existiert. */
export function shareImage(page: Page, visuals: VisualManifest): SeoData['image'] {
  for (const name of [page.seo.ogImage, page.hero.visual, 'og-standard']) {
    const entry = name ? visuals[name] : undefined;
    if (entry?.src && entry.width && entry.height) {
      return { url: absoluteUrl(`/${entry.src}`), width: entry.width, height: entry.height, alt: entry.alt ?? '' };
    }
  }
  return undefined;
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
