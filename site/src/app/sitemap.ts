import type { MetadataRoute } from 'next';
import { getPageIndex, getPages } from '@shell/content';
import { visualManifest } from '@shell/visuals';
import { isNoindex, listPages, type ListSource } from '@/content/page-index';
import { absoluteUrl, pageImages, pageLastModified } from '@/seo/metadata';

export const dynamic = 'force-static';

/**
 * Alle indexierbaren Seiten mit letzter Änderung (lastmod, pageLastModified) und ihren Bildern (image:image, Google Bilder Sitemap). Danke Seite, Fehlerseite und Seiten mit
 * seo.noindex fehlen. Bilder: jeder Bildplatz der Seite mit Datei, auf Übersichten zusätzlich die Bilder der Karten.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const index = getPageIndex();
  return getPages()
    .filter((page) => !isNoindex(page))
    .map((page) => {
      const sources = page.sections.flatMap((block) => (block.type === 'pageList' ? [block.source as ListSource] : []));
      const listed = sources.flatMap((source) => listPages(index, source).map((item) => item.visual ?? ''));
      const images = pageImages(page, visualManifest, listed);
      return {
        url: absoluteUrl(page.path),
        lastModified: pageLastModified(page),
        changeFrequency: page.type === 'article' ? ('monthly' as const) : ('weekly' as const),
        priority: page.slug === '' ? 1 : page.type === 'service' ? 0.9 : page.type === 'legal' ? 0.2 : 0.7,
        ...(images.length > 0 ? { images } : {}),
      };
    });
}
