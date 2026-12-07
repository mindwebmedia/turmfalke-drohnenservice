import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Bento, BentoTile, bentoSpans, mobileHalves } from './Bento';
import { BlockNote } from './shared';

/** Kennzahlen mit Quelle als Kacheln im Bento Raster: große Zahl (zählt beim Eintritt einmal hoch), Beschriftung darunter, Quelle klein. */
export function StatsBlock({ block }: { block: BlockOf<'stats'> }) {
  const spans = bentoSpans(block.items.length);
  const halves = mobileHalves(block.items.map((item) => item.value), spans);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="stats">
      <BlockHeader eyebrow={block.eyebrow} label="Kennzahlen" title={block.title} intro={block.intro} center />
      <Bento>
        {block.items.map((item, index) => (
          <BentoTile
            key={index}
            span={spans[index] ?? 1}
            half={halves[index]}
            labelBelow
            label={<Inline text={item.label} />}
            value={item.value}
            renderValue={<Inline text={item.value} />}
            foot={
              <>
                Quelle:{' '}
                {item.sourceUrl ? (
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
                    <Inline text={item.source} />
                  </a>
                ) : (
                  <Inline text={item.source} />
                )}
              </>
            }
          />
        ))}
      </Bento>
      <BlockNote text={block.note} className="mt-8" />
    </Section>
  );
}
