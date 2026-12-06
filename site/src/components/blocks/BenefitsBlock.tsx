import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas, IconBadge } from './shared';

/** Nutzenblock: kleine Icons frei stehend, ohne Karten und ohne Linien. Danach steht die Hauptaktion. */
export function BenefitsBlock({ block }: { block: BlockOf<'benefits'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="benefits">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
      <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {block.items.map((item, index) => (
          <li key={index} className="flex flex-col gap-2">
            <IconBadge name={item.icon} size={24} className="mb-1" />
            <h3 className="text-[1.3125rem] leading-snug text-ink">
              <Inline text={item.title} hyphens />
            </h3>
            <p className="text-ink-muted">
              <Inline text={item.text} />
            </p>
          </li>
        ))}
      </ul>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
