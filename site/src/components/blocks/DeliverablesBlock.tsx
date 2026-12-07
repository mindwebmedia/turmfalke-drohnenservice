import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { PlanHeadRow, Visual } from '@/components/ui/Visual';
import { brandPlanHead } from '@/components/ui/VisualPlaceholder';
import { plainText } from '@/content/inline';
import { BlockCtas, BlockNote } from './shared';

/**
 * Was der Kunde bekommt: Bericht, Daten, Viewer. Ruhige Liste ohne Icons, das Format steht klein hinter dem Titel.
 * Mit Bild: Bild groß daneben (Desktop) oder darüber (Handy), darunter eine Zeile, was es ist.
 */
export function DeliverablesBlock({ block }: { block: BlockOf<'deliverables'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="deliverables">
      <div className={cn('grid gap-10', block.visual && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-16')}>
        <div className={cn(block.visual && 'lg:order-2')}>
          <BlockHeader eyebrow={block.eyebrow} label="Ergebnis" title={block.title} intro={block.intro} />
          <ul data-reveal="stagger" className="tf-rows flex flex-col">
            {block.items.map((item, index) => (
              <li key={index} className="flex flex-col gap-1.5">
                {/* Das Format steht neben der Überschrift, nicht in ihr: die H3 nennt nur das Ergebnis. */}
                <div className="flex flex-wrap items-baseline gap-x-2.5">
                  <h3 className="text-[1.5rem] text-ink lg:text-[1.75rem]">
                    <Inline text={item.title} hyphens />
                  </h3>
                  {item.format ? (
                    <span className="rounded-pill border border-line-strong px-2.5 py-0.5 font-sans text-xs font-semibold tracking-normal text-ink-muted">
                      <Inline text={item.format} />
                    </span>
                  ) : null}
                </div>
                {item.text ? (
                  <p className="max-w-[36rem] text-ink-muted">
                    <Inline text={item.text} />
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
        </div>
        {block.visual ? (
          block.note ? (
            <figure className="lg:order-1 lg:mt-3">
              <Visual name={block.visual} ratio="4 / 3" frame="bare" sizes="(min-width: 1024px) 34rem, 100vw" className="tf-rounded" placeholderTone="nacht" reveal />
              <PlanHeadRow head={brandPlanHead(block.visual)} text={plainText(block.note)} />
            </figure>
          ) : (
            <Visual name={block.visual} ratio="4 / 3" frame="plankopf" sizes="(min-width: 1024px) 34rem, 100vw" className="lg:order-1 lg:mt-3" placeholderTone="nacht" reveal />
          )
        ) : (
          <BlockNote text={block.note} />
        )}
      </div>
    </Section>
  );
}
