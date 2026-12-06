import { Suspense, type ReactNode } from 'react';
import { PriceModeProvider } from '@/lib/price-mode';
import { Footer } from './Footer';
import { Header } from './Header';

/**
 * Rahmen jeder Seite in beiden Hüllen: Kopfzeile (mit Sprunglink), Inhalt, Fußzeile.
 * Die feste Leiste auf dem Handy hängt an der Seite (PageView), weil sie je Seite an oder aus ist.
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
    </PriceModeProvider>
  );
}
