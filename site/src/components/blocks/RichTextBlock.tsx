import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { ContentNodes } from '@/components/ui/ContentNodes';
import { BlockCtas } from './shared';

/**
 * Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen (Go Live, 07.12.2026).
 * Eine ruhige Lesespalte in der Mitte der Seite: Überschrift oben, Text darunter in Lesebreite. Kein leerer Rand neben
 * einer schmalen Spalte, keine Überschrift, die in einer Randspalte über drei Zeilen läuft.
 */
export function RichTextBlock({ block }: { block: BlockOf<'richText'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="richText">
      <div className="mx-auto max-w-[46rem]">
        <BlockHeader eyebrow={block.eyebrow} title={block.title} />
        <ContentNodes nodes={block.content} className="text-lg lg:text-[1.1875rem]" tableCaption={block.title} />
        <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
      </div>
    </Section>
  );
}
