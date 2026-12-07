import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';

/** Ausgangslage des Kunden, dann die Überleitung zur Lösung. Ruhige Spalten ohne Linien und ohne Icons, Bild groß daneben. */
export function ProblemBlock({ block }: { block: BlockOf<'problem'> }) {
  const withVisual = Boolean(block.visual);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="problem">
      <div className={cn('grid gap-10', withVisual && 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-16')}>
        <div>
          <BlockHeader eyebrow={block.eyebrow} label="Ausgangslage" title={block.title} intro={block.intro} />
          <ul data-reveal="stagger" className={cn('grid gap-x-10', withVisual ? 'tf-rows' : 'gap-y-4 sm:grid-cols-2 lg:grid-cols-3')}>
            {block.items.map((item, index) => (
              <li key={index} className={cn('flex flex-col gap-1.5', !withVisual && 'tf-glow p-6 lg:p-8')}>
                <h3 className="text-[1.5rem] text-ink lg:text-[1.75rem]">
                  <Inline text={item.title} hyphens />
                </h3>
                <p className="text-ink-muted">
                  <Inline text={item.text} />
                </p>
              </li>
            ))}
          </ul>
          {block.conclusion ? (
            <p className="mt-10 flex max-w-[40rem] items-start gap-3 text-xl font-semibold text-ink">
              <span aria-hidden="true" className="tf-dot mt-2.5" />
              <span>
                <Inline text={block.conclusion} />
              </span>
            </p>
          ) : null}
        </div>
        {block.visual ? <Visual name={block.visual} ratio="4 / 5" frame="plankopf" sizes="(min-width: 1024px) 30rem, 100vw" className="tf-finder lg:sticky lg:top-24 lg:mt-2" reveal /> : null}
      </div>
    </Section>
  );
}
