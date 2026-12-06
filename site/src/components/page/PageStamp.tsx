import { siteConfig } from '@config';
import { AppLink } from '@shell/link';
import { cn } from '@/lib/cn';
import { formatDate } from '@/components/blocks/shared';

/**
 * Stand und Herausgeber einer Seite (E-E-A-T: wer steht dahinter, wie aktuell ist es). Eine ruhige Zeile mit time datetime
 * und einem Link auf die Seite über die Menschen hinter der Marke. Autor aus der Konfiguration (site.config.ts editorial),
 * solange dort niemand steht, die Marke. Leistungsseiten: am Seitenende. Ratgeber: im ersten Bildschirm (Hero).
 */
export function PageStamp({ stand, author, className, center = false }: { stand?: string; author?: string; className?: string; center?: boolean }) {
  const name = author ?? siteConfig.editorial.author?.name ?? siteConfig.brand.name;
  return (
    <p data-page-stamp className={cn('flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-subtle', center && 'justify-center', className)}>
      {stand ? (
        <span>
          Stand: <time dateTime={stand}>{formatDate(stand)}</time>
        </span>
      ) : null}
      <span>
        Von{' '}
        <AppLink href={siteConfig.editorial.aboutPath} data-author className="underline decoration-1 underline-offset-[0.2em] hover:text-ink">
          {name}
        </AppLink>
      </span>
    </p>
  );
}
