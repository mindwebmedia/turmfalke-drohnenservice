import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { siteConfig } from '@config';
import { SiteLayout } from '@/components/layout/SiteLayout';
import '@/styles/globals.css';

/**
 * Wurzel der Next Hülle. Mit Payload CMS 3 wandert dieser Ordner später nach src/app/(frontend),
 * Payload selbst liegt dann in src/app/(payload) (siehe ARCHITECTURE.md).
 *
 * Schriften: die beiden latin Dateien aus den npm Paketen, selbst gehostet über next/font/local. Next lädt sie vor
 * (preload im head), setzt font-display swap und rechnet eine Ersatzschrift auf Basis von Arial mit passenden Maßen aus,
 * damit beim Wechsel nichts springt. tokens.css liest die Familien über --ds-font-sans-next und --ds-font-display-next.
 * Die Werte müssen als Literale dastehen (Vorgabe von next/font). unicode-range: Teilmenge latin wie in fonts.css.
 */
const sofiaSans = localFont({
  src: '../../node_modules/@fontsource-variable/sofia-sans/files/sofia-sans-latin-wght-normal.woff2',
  weight: '1 1000',
  style: 'normal',
  display: 'swap',
  preload: true,
  variable: '--ds-font-sans-next',
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

const sofiaSansCondensed = localFont({
  src: '../../node_modules/@fontsource-variable/sofia-sans-condensed/files/sofia-sans-condensed-latin-wght-normal.woff2',
  weight: '1 1000',
  style: 'normal',
  display: 'swap',
  preload: true,
  variable: '--ds-font-display-next',
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.brand.name,
  // Bildmarke aus 05_logo/final: ICO für ältere Browser und die Suche, SVG (mit dunklem Modus), PNG für iOS.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: { telephone: false },
  // Vor dem Livegang: noindex für alles. Seiten setzen ihre robots Angabe zusätzlich selbst.
  robots: siteConfig.launch ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0919', // Nachtgrund (Fassung Flugmodus): Leiste des Browsers am Handy folgt der dunklen Seite
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={siteConfig.language} className={`${sofiaSans.variable} ${sofiaSansCondensed.variable}`}>
      <body>
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}
