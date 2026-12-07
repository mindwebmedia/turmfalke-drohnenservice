import { Suspense, type ReactNode } from 'react';
import { PriceModeProvider } from '@/lib/price-mode';
import { Footer } from './Footer';
import { Header } from './Header';
import { Motion } from './Motion';

/**
 * Rahmen jeder Seite in beiden Hüllen: Kopfzeile (mit Sprunglink), Inhalt, Fußzeile.
 * Es gibt keine feste Leiste und keinen schwebenden Knopf (Regel: kein dauerhaft sichtbarer CTA).
 */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <PriceModeProvider>
      <Header />
      <main id="inhalt" tabIndex={-1} className="outline-none">
        {children}
      </main>
      {/* Eigene Suspense Grenze: die Fußzeile wird nach dem Inhalt hydriert (kürzere Tasks am Handy). */}
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      {/* Bewegung (Einblendungen, Scrollfortschritt, Zahlen, Cursor Punkt): eine kleine Insel, zuletzt hydriert. */}
      <Suspense fallback={null}>
        <Motion />
      </Suspense>
    </PriceModeProvider>
  );
}
