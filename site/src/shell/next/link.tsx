import Link from 'next/link';
import { parseHref } from '@/content/routes';
import type { AppLinkProps } from '../contract';

/**
 * AppLink der Next Hülle. Interne Ziele über next/link, alles andere als normales a Element.
 * Kein "use client": läuft in Server und Client Komponenten.
 */
export function AppLink({ href, children, ...rest }: AppLinkProps) {
  const target = parseHref(href);
  if (target.kind === 'internal') {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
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
