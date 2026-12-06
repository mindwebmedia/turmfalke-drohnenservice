import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { headingId } from '@/lib/heading-id';
import { Inline } from '@/components/ui/Inline';
import { Calculator } from '@/features/calculator';

/**
 * Preisrechner. Die Bedienung liegt in src/features/calculator (Interaktiv Agent).
 * collapsed: Der Rechner folgt direkt auf einen Preisblock. Dann steht er als eine ruhige Zeile zum Aufklappen
 * (natives details, geht ohne Skript und mit der Tastatur), damit nur einer der beiden Blöcke groß ist.
 */
export function CalculatorBlock({ block, collapsed = false }: { block: BlockOf<'calculator'>; collapsed?: boolean }) {
  if (collapsed) {
    return (
      <Section id={block.id} heading={block.title} tone={block.tone} block="calculator">
        <details className="tf-disclosure group border-y border-line">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 flex-col gap-1">
              <h2 id={headingId(block.title)} className="text-h3 text-ink">
                <Inline text={block.title} hyphens />
              </h2>
              {block.intro ? (
                <span className="text-base text-ink-muted">
                  <Inline text={block.intro} />
                </span>
              ) : null}
            </span>
            <span className="inline-flex size-10 shrink-0 items-center justify-center text-brand">
              <Icon name="chevron-down" size={26} className="transition-transform duration-200 group-open:rotate-180" />
            </span>
          </summary>
          <div className="pt-4 pb-8">
            <Calculator block={block} />
          </div>
        </details>
      </Section>
    );
  }
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="calculator">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
      <Calculator block={block} />
    </Section>
  );
}
