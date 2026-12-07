import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas, BlockNote, cardClass } from './shared';

const COLUMNS: Record<number, string> = {
  1: 'max-w-[36rem]',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

/** Serviceversprechen. Nur Zusagen, die bestätigt sind. Die Bedingung steht sichtbar unter jeder Zusage. */
export function PromiseBlock({ block }: { block: BlockOf<'promise'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="promise">
      <BlockHeader eyebrow={block.eyebrow} label="Zusagen" title={block.title} intro={block.intro} center />
      <ul data-reveal="stagger" className={cn('grid gap-4 lg:gap-5', COLUMNS[block.items.length], block.items.length === 1 && 'mx-auto')}>
        {block.items.map((item, index) => (
          <li key={index} className={cn(cardClass, 'flex flex-col gap-2')}>
            <h3 className="text-h3 text-ink">
              <Inline text={item.title} hyphens />
            </h3>
            <p className="text-base text-ink-muted">
              <Inline text={item.text} />
            </p>
            {item.condition ? (
              <p className="mt-auto pt-3 text-sm text-ink-subtle">
                <Inline text={item.condition} />
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <BlockNote text={block.note} />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
