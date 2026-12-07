import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Viewer } from '@/features/viewer';
import { BlockCtas } from './shared';

/**
 * Interaktive Demo. Die Darstellung liegt in src/features/viewer (Interaktiv Agent).
 * Apple Fassung: Kopf zentriert, die Demo groß darunter (höchstens 64rem breit), Aktion zentriert.
 */
export function ViewerBlock({ block }: { block: BlockOf<'viewer'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="viewer">
      <BlockHeader eyebrow={block.eyebrow} label="Beispiel" title={block.title} intro={block.intro} center />
      <div data-reveal className="mx-auto max-w-[68rem]">
        <Viewer block={block} />
      </div>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
