import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { SimpleTable } from '@/components/ui/ContentNodes';
import { BlockCtas, BlockNote } from './shared';

/** Vergleichstabelle, zum Beispiel Drohne gegen Gerüst. */
export function CompareBlock({ block }: { block: BlockOf<'compare'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="compare">
      <BlockHeader eyebrow={block.eyebrow} label="Vergleich" title={block.title} intro={block.intro} center />
      <div data-reveal className="tf-glow p-5 sm:p-8 lg:p-10">
      <SimpleTable
        caption={block.title}
        captionHidden
        head={[block.criterionLabel ?? 'Kriterium', ...block.columns]}
        rows={block.rows.map((row) => [row.label, ...row.values])}
        highlight={block.highlightColumn === undefined ? undefined : block.highlightColumn + 1}
      />
      </div>
      <BlockNote text={block.note} />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
