import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas } from './shared';

/**
 * Nutzenblock (Fassung Flugmodus): breiter Kapitelkopf, darunter die Aussagen als Karten auf dunklem Grund mit feiner Linie.
 * Beim Zeigen glüht die Karte in Ultraviolett. Keine Icons, keine Nummern (die Aussagen sind keine Reihenfolge).
 * Die Karten kommen beim Scrollen nacheinander. Danach steht die Hauptaktion.
 */
export function BenefitsBlock({ block }: { block: BlockOf<'benefits'> }) {
  const count = block.items.length;
  const columns = count === 4 || count === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="benefits">
      <BlockHeader eyebrow={block.eyebrow} label="Vorteile" title={block.title} intro={block.intro} center />
      <ul data-reveal="stagger" className={cn('grid gap-4 sm:grid-cols-2 lg:gap-5', columns)}>
        {block.items.map((item, index) => (
          <li key={index} className="tf-glow flex flex-col gap-3 p-6 lg:p-9">
            <h3 className="text-h3 text-ink">
              <Inline text={item.title} hyphens />
            </h3>
            <p className="text-ink-muted lg:text-[1.1875rem] lg:leading-relaxed">
              <Inline text={item.text} />
            </p>
          </li>
        ))}
      </ul>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
