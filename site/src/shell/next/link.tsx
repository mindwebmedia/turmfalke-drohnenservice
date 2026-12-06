import { parseHref } from '@/content/routes';
import type { AppLinkProps } from '../contract';

/**
 * AppLink der Next Hülle: immer ein normales a Element mit href, auch für interne Ziele.
 *
 * Bewusst ohne next/link (SEO Lead, 06.12.2026): Die Seiten sind statisch, ein Seitenwechsel lädt fertiges HTML.
 * next/link hydriert jeden Link als Client Komponente und lädt die Daten sichtbarer Ziele vorab (Prefetch). Auf der
 * Startseite mit rund 150 Links kostete das am Handy über eine Sekunde Hauptthread (Lighthouse Total Blocking Time).
 * Ein a Element ist für Google ohnehin der verlässlichste Link (Link Best Practices).
 * Kein "use client": läuft in Server und Client Komponenten.
 */
export function AppLink({ href, children, ...rest }: AppLinkProps) {
  const target = parseHref(href);
  if (target.kind === 'external') {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
