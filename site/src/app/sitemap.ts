import type { MetadataRoute } from 'next';
import { getPages } from '@shell/content';
import { isNoindex } from '@/content/page-index';
import { absoluteUrl } from '@/seo/metadata';

export const dynamic = 'force-static';

/** Alle indexierbaren Seiten. Danke Seite, Fehlerseite und Seiten mit seo.noindex fehlen. */
export default function sitemap(): MetadataRoute.Sitemap {
  return getPages()
    .filter((page) => !isNoindex(page))
    .map((page) => ({
      url: absoluteUrl(page.path),
      ...(page.meta?.updatedAt || page.meta?.publishedAt ? { lastModified: page.meta.updatedAt ?? page.meta.publishedAt } : {}),
      changeFrequency: page.type === 'article' ? ('monthly' as const) : ('weekly' as const),
      priority: page.slug === '' ? 1 : page.type === 'service' ? 0.9 : page.type === 'legal' ? 0.2 : 0.7,
    }));
}
