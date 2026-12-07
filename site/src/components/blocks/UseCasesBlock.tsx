import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import { summaryForHref } from '@/content/page-index';
import type { BlockOf, PageIndex } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';
import { BlockCtas } from './shared';

/**
 * Karten (Go Live, 07.12.2026): Anwendungsfälle, Leistungen einer Branche, Einstiege.
 *
 * Jede Karte zeigt ein großes Bild mit großen Ecken, darunter Titel, ein Satz und „Mehr erfahren ›“. Ohne eigenes Bild in
 * den Inhalten nimmt die Karte das Bild aus dem ersten Bildschirm der verlinkten Seite (eine Branchenseite zeigt so ihre
 * Leistungen mit Bild). Ohne Link und ohne Bild: ruhige Fläche ohne Rand und ohne Icon.
 * Mit Link ist die ganze Karte ein Link: der Link sitzt im Titel und spannt sich über die Karte.
 * Kopf zentriert (das Kapitel zeigt etwas), zwei Karten nebeneinander bei 2 und 4 Einträgen, sonst drei.
 */
export function UseCasesBlock({ block, index }: { block: BlockOf<'useCases'>; index: PageIndex }) {
  const items = block.items.map((item) => {
    const href = item.href ? resolveHref(item.href) : undefined;
    const target = href ? summaryForHref(index, href) : undefined;
    return { ...item, href, picture: item.visual ?? target?.visual };
  });
  const count = items.length;
  const pictures = items.some((item) => item.picture);
  const two = count === 2 || count === 4;
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="useCases" width={pictures ? 'wide' : 'page'}>
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center={pictures} />
      <ul className={cn('grid sm:grid-cols-2', pictures ? 'gap-x-5 gap-y-12 lg:gap-x-6' : 'gap-4 lg:gap-5', two ? '' : 'lg:grid-cols-3')}>
        {items.map((item, position) => (
          <li key={position} className={cn('tf-card group relative flex flex-col', !item.picture && 'tf-soft rounded-xl p-6 lg:p-8')}>
            {item.picture ? (
              <Visual
                name={item.picture}
                ratio={two ? '16 / 10' : '4 / 3'}
                sizes={two ? '(min-width: 1360px) 41rem, (min-width: 640px) 50vw, 100vw' : '(min-width: 1360px) 27rem, (min-width: 640px) 50vw, 100vw'}
                className="tf-zoom mb-5 lg:mb-6"
              />
            ) : null}
            <div className={cn('flex flex-1 flex-col gap-2', item.picture && 'px-1')}>
              <h3 className="text-h3 text-ink">
                {item.href ? (
                  <AppLink href={item.href} className="tf-cardlink decoration-2 underline-offset-[0.18em] group-hover:underline">
                    <Inline text={item.title} hyphens />
                  </AppLink>
                ) : (
                  <Inline text={item.title} hyphens />
                )}
              </h3>
              <p className="max-w-[34rem] text-base text-ink-muted lg:text-[1.1875rem] lg:leading-relaxed">
                <Inline text={item.text} />
              </p>
              {item.href ? (
                <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-2 text-[1.1875rem] font-medium text-link">
                  <span className="decoration-[1.5px] underline-offset-[0.22em] group-hover:underline">{plainText(item.linkLabel ?? 'Mehr erfahren')}</span>
                  <Icon name="chevron-right" size={18} stroke={2.25} />
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center={pictures} />
    </Section>
  );
}
