import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { ContentNodes } from '@/components/ui/ContentNodes';
import { BlockCtas } from './shared';

/**
 * Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen (Fassung Flugmodus).
 * Am Desktop steht die große Überschrift links und bleibt beim Lesen stehen, der Text läuft rechts in Lesebreite.
 * Am Handy untereinander. Die Aktionen stehen unter dem Text.
 */
export function RichTextBlock({ block }: { block: BlockOf<'richText'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="richText">
      <div className="grid gap-x-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <BlockHeader eyebrow={block.eyebrow} title={block.title} className="lg:sticky lg:top-28" />
        </div>
        <div className="min-w-0 max-w-[46rem]">
          <ContentNodes nodes={block.content} className="text-lg lg:text-[1.1875rem]" tableCaption={block.title} />
          <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
        </div>
      </div>
    </Section>
  );
}
