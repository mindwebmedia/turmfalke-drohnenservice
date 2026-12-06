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
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center />
      <div className="mx-auto max-w-[64rem]">
        <Viewer block={block} />
      </div>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center />
    </Section>
  );
}
