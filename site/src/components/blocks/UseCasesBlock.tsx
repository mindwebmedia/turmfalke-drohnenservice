import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';
import { BlockCtas } from './shared';

/**
 * Karten (design-system.md 8.3, ruhige Fassung): Anwendungsfälle, Leistungen einer Branche, Einstiege.
 * Mit Bild: Bild oben, Text frei darunter. Ohne Bild: ruhige Fläche ohne Rand und ohne Icon.
 * Mit Link ist die ganze Karte ein Link: der Link sitzt im Titel und spannt sich über die Karte.
 */
export function UseCasesBlock({ block }: { block: BlockOf<'useCases'> }) {
  const count = block.items.length;
  const pictures = block.items.some((item) => item.visual);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="useCases">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
      <ul className={cn('grid sm:grid-cols-2', pictures ? 'gap-x-6 gap-y-10' : 'gap-4 lg:gap-5', count % 3 === 0 || count > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-2')}>
        {block.items.map((item, index) => {
          const href = item.href ? resolveHref(item.href) : undefined;
          return (
            <li key={index} className={cn('tf-card group relative flex flex-col', !item.visual && 'tf-soft rounded-lg p-6')}>
              {item.visual ? <Visual name={item.visual} ratio="3 / 2" sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" className="mb-4" /> : null}
              <div className="flex flex-1 flex-col gap-1.5">
                <h3 className="text-h3 text-ink">
                  {href ? (
                    <AppLink href={href} className="tf-cardlink decoration-2 underline-offset-[0.18em] group-hover:underline">
                      <Inline text={item.title} hyphens />
                    </AppLink>
                  ) : (
                    <Inline text={item.title} hyphens />
                  )}
                </h3>
                <p className="text-base text-ink-muted">
                  <Inline text={item.text} />
                </p>
                {href ? (
                  <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-3 text-base font-medium text-link">
                    <span className="decoration-[1.5px] underline-offset-[0.22em] group-hover:underline">{plainText(item.linkLabel ?? 'Mehr erfahren')}</span>
                    <Icon name="chevron-right" size={18} stroke={2.25} />
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
