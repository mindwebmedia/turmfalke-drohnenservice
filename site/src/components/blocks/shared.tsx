import type { IconName } from '@/content/icon-map';
import type { Cta } from '@/content/types';
import { cn } from '@/lib/cn';
import type { TrackLocation } from '@/lib/track';
import { CtaRow } from '@/components/ui/CtaLink';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';

/**
 * Buttons am Ende eines Blocks (design-system.md 8.22): groß, unter dem Inhalt. center: zentriert unter einem zentrierten Kopf.
 * Ob die Hauptaktion als Pille oder als Link mit Pfeil erscheint, entscheidet die Seite (CtaEmphasisProvider in PageView).
 */
export function BlockCtas({ cta, secondaryCta, location = 'block', className, center = false }: { cta?: Cta; secondaryCta?: Cta; location?: TrackLocation; className?: string; center?: boolean }) {
  if (!cta && !secondaryCta) return null;
  return (
    <div className={cn('mt-10 lg:mt-12', className)}>
      <CtaRow primary={cta} secondary={secondaryCta} location={location} size="lg" center={center} />
    </div>
  );
}

/** Icon frei stehend in Ultraviolett, ohne getönte Kachel (design-system.md 6). */
export function IconBadge({ name, className, size = 30 }: { name: IconName; className?: string; size?: number }) {
  return <Icon name={name} size={size} className={cn('shrink-0 text-brand', className)} />;
}

/** Kleiner Hinweis unter einem Block. */
export function BlockNote({ text, className, center = false }: { text?: string; className?: string; center?: boolean }) {
  if (!text) return null;
  return (
    <p className={cn('mt-6 max-w-[44rem] text-sm text-ink-subtle', center && 'mx-auto text-center', className)}>
      <Inline text={text} />
    </p>
  );
}

/** Karte als ruhige Fläche ohne Rand und ohne Schatten, große weiche Ecken (design-system.md 8.3, Apple Fassung). */
export const cardClass = 'tf-soft rounded-xl p-6 lg:p-8';

/** Datum JJJJ-MM-TT als TT.MM.JJJJ. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}
