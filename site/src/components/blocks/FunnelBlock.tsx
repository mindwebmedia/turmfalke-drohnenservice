import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Funnel } from '@/features/funnel';

/**
 * Anfragestrecke. Die Bedienung liegt in src/features/funnel (Interaktiv Agent).
 * Die Strecke wird nachgeladen und liest Parameter aus der Adresse. Die Seite selbst bleibt statisch.
 */
export function FunnelBlock({ block }: { block: BlockOf<'funnel'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="funnel" compact label="Anfrage in vier Schritten">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
      <Funnel block={block} />
    </Section>
  );
}
