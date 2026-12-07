import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas } from './shared';

/**
 * Nutzenblock (Go Live, 07.12.2026): zentrierter Kapitelkopf, darunter kurze Aussagen in Spalten. Keine Icons, keine Karten,
 * keine Linien: große Titel und viel Weißraum tragen (Joel: „keine Icon Wüsten“). Das Feld icon bleibt in den Inhalten
 * für andere Ausgaben erhalten. Danach steht die Hauptaktion.
 */
export function BenefitsBlock({ block }: { block: BlockOf<'benefits'> }) {
  const count = block.items.length;
  const columns = count === 4 || count === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="benefits">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center />
      <ul data-reveal className={cn('mx-auto grid max-w-[64rem] gap-x-16 gap-y-12 sm:grid-cols-2 lg:gap-y-16', columns)}>
        {block.items.map((item, index) => (
          <li key={index} className="flex flex-col gap-3">
            <h3 className="text-h3 text-ink">
              <Inline text={item.title} hyphens />
            </h3>
            <p className="text-ink-muted lg:text-[1.1875rem] lg:leading-relaxed">
              <Inline text={item.text} />
            </p>
          </li>
        ))}
      </ul>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center />
    </Section>
  );
}
