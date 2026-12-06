import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';
import { BlockCtas, BlockNote } from './shared';

/** Beispielergebnisse. Jede Karte trägt die Kennzeichnung „Beispiel“ im Bild, solange es kein Kundenprojekt ist. */
export function ExamplesBlock({ block }: { block: BlockOf<'examples'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="examples">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
      <ul className={cn('grid gap-x-6 gap-y-10 sm:grid-cols-2', block.items.length % 3 === 0 || block.items.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-2')}>
        {block.items.map((item, index) => {
          const href = item.href ? resolveHref(item.href) : undefined;
          const badge = plainText(item.badge ?? 'Beispiel');
          return (
            <li key={index} className={cn('tf-card group relative flex flex-col', !item.visual && 'tf-soft rounded-lg p-6')}>
              {item.visual ? (
                <Visual name={item.visual} ratio="3 / 2" tag={badge} className="mb-4" sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" />
              ) : (
                <span className="mb-3 w-fit text-sm font-medium text-ink-subtle">{badge}</span>
              )}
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
                {item.facts && item.facts.length > 0 ? (
                  <dl className="mt-2 flex flex-col border-t border-line text-sm">
                    {item.facts.map((fact, factIndex) => (
                      <div key={factIndex} className="flex justify-between gap-3 border-b border-line py-2">
                        <dt className="text-ink-subtle">
                          <Inline text={fact.label} />
                        </dt>
                        <dd className="text-right font-semibold text-ink">
                          <Inline text={fact.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {href ? (
                  <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-3 text-base font-medium text-link">
                    <span className="decoration-[1.5px] underline-offset-[0.22em] group-hover:underline">{plainText(item.linkLabel ?? 'Zur Leistung')}</span>
                    <Icon name="chevron-right" size={18} stroke={2.25} />
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <BlockNote text={block.note} />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
