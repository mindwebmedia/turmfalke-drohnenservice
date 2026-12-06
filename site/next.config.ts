import type { NextConfig } from 'next';
import { siteConfig } from './site.config';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Kein ESLint im Projekt eingerichtet. Typen prüft der Build, Inhalte prüft `npm run validate`.
  eslint: { ignoreDuringBuilds: true },
  images: {
    // Nur die Next Hülle liefert AVIF und WebP über den Bildoptimierer. Die Vorschau nutzt die Dateien direkt.
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    // Vor dem Livegang zusätzlich zum Meta Tag: noindex per Kopfzeile für jede Antwort.
    if (siteConfig.launch) return [];
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
};

export default nextConfig;
