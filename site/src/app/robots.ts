import type { MetadataRoute } from 'next';
import { siteConfig } from '@config';

export const dynamic = 'force-static';

/** Solange launch false ist, sperrt robots.txt alles. Danach ist alles erlaubt und die Sitemap wird genannt. */
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.launch) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
