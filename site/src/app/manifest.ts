import type { MetadataRoute } from 'next';
import { siteConfig } from '@config';

/**
 * Web App Manifest (/manifest.webmanifest). Icons aus 05_logo/final, abgelegt in public/:
 * icon-192.png und icon-512.png (weiß auf Ultraviolett, Ecken gerundet), icon-maskable-512.png (vollflächig).
 * Next setzt den Verweis im head selbst.
 */
export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.brand.name,
    short_name: siteConfig.brand.shortName,
    description: siteConfig.brand.claim,
    lang: siteConfig.language,
    start_url: '/',
    display: 'browser',
    background_color: '#0b0919',
    theme_color: '#0b0919',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
