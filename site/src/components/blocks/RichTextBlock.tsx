import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { ContentNodes } from '@/components/ui/ContentNodes';
import { BlockCtas } from './shared';

/** Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen. Am Desktop Überschrift links, Text rechts in Lesebreite. */
export function RichTextBlock({ block }: { block: BlockOf<'richText'> }) {
  const head = block.title || block.eyebrow;
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="richText">
      <div className={head ? 'tf-split' : undefined}>
        {head ? (
          <div className="tf-split__head">
            <BlockHeader eyebrow={block.eyebrow} title={block.title} />
          </div>
        ) : null}
        <div className={head ? 'tf-split__body' : undefined}>
          <ContentNodes nodes={block.content} className="max-w-[40rem] text-lg" tableCaption={block.title} />
        </div>
        {block.cta || block.secondaryCta ? (
          <div className={head ? 'tf-split__foot' : undefined}>
            <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
