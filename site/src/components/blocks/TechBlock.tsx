import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';
import { Bento, BentoTile, bentoSpans, mobileHalves } from './Bento';
import { BlockCtas, BlockNote } from './shared';

/**
 * Technik als Bühne (Apple Fassung): dunkler Abschnitt (PageView setzt den Ton), große zentrierte Überschrift, ein Satz,
 * großes Bild der Drohne, darunter die Werte als Kacheln im Bento Raster mit großen Zahlen und ihrer Bedeutung.
 * Gruppen bekommen eine kleine H3 über ihren Kacheln. Quelle der Werte als Hinweis darunter, dann ein Link „Zur Technik ›“.
 */
export function TechBlock({ block }: { block: BlockOf<'tech'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="tech">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center />
      {block.visual ? (
        <Visual
          name={block.visual}
          ratio="16 / 9"
          frame="plankopf"
          sizes="(min-width: 1280px) 75rem, 100vw"
          className="tf-stage mb-section-sm"
        />
      ) : null}
      <div className="flex flex-col gap-12 lg:gap-16">
        {block.groups.map((group, index) => {
          const spans = bentoSpans(group.specs.length);
          const halves = mobileHalves(group.specs.map((spec) => spec.value), spans);
          return (
            <div key={index}>
              {group.title ? (
                <h3 data-reveal className="mb-5 text-h3 text-ink lg:mb-6">
                  <Inline text={group.title} hyphens />
                </h3>
              ) : null}
              <Bento>
                {group.specs.map((spec, specIndex) => (
                  <BentoTile
                    key={specIndex}
                    span={spans[specIndex] ?? 1}
                    half={halves[specIndex]}
                    label={<Inline text={spec.label} />}
                    value={spec.value}
                    renderValue={<Inline text={spec.value} />}
                    note={spec.note ? <Inline text={spec.note} /> : undefined}
                  />
                ))}
              </Bento>
            </div>
          );
        })}
      </div>
      <BlockNote text={block.note} center className="mt-8" />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center className="mt-6! lg:mt-8!" />
    </Section>
  );
}
