import { AppLink } from '@shell/link';
import type { Crumb } from '@/content/types';
import { cn } from '@/lib/cn';

/**
 * Brotkrumen (design-system.md 8.10): 14 px, Links unterstrichen, Schrägstrich als Trenner (für Vorleseprogramme verborgen).
 * Der letzte Eintrag ist die aktuelle Seite und kein Link.
 */
export function Breadcrumbs({ crumbs, className }: { crumbs: readonly Crumb[]; className?: string }) {
  if (crumbs.length < 2) return null;
  return (
    <nav aria-label="Brotkrumen" className={cn('text-xs text-ink-subtle', className)}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex min-h-6 items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
              ) : null}
              {last ? (
                <span aria-current="page" className="text-ink-muted">
                  {crumb.label}
                </span>
              ) : (
                <AppLink href={crumb.path} className="underline decoration-1 underline-offset-[0.2em] hover:text-ink hover:decoration-2">
                  {crumb.label}
                </AppLink>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
