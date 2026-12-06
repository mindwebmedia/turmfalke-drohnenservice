import type { MetadataRoute } from 'next';
import { siteConfig } from '@config';

export const dynamic = 'force-static';

/**
 * Solange launch false ist, sperrt robots.txt alles. Danach ist alles erlaubt und die Sitemap wird genannt.
 * Keine Sperre für KI Crawler: Inhalte sollen in Suche und KI Antworten zitiert werden können (research-seo-2026.md).
 */
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.launch) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
