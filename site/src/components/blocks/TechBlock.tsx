import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';
import { Bento, BentoTile, bentoSpans, isTextGroup, mobileHalves, textSpans } from './Bento';
import { BlockCtas, BlockNote } from './shared';

/**
 * Technik als Bühne (Apple Fassung): dunkler Abschnitt (PageView setzt den Ton), große zentrierte Überschrift, ein Satz,
 * großes Bild der Drohne, darunter die Kacheln im Bento Raster: entweder Zahlen mit ihrer Bedeutung oder, wenn alle Werte
 * Aussagen in Worten sind (was die Drohne kann und für wen), zwei Spalten mit der Aussage in großer Schrift.
 * Gruppen bekommen eine kleine H3 über ihren Kacheln. Quelle der Werte als Hinweis darunter, dann ein Link „Zur Technik ›“.
 */
export function TechBlock({ block }: { block: BlockOf<'tech'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="tech" width={block.visual ? 'wide' : 'page'}>
      <BlockHeader eyebrow={block.eyebrow} label="Technik" title={block.title} intro={block.intro} center />
      {block.visual ? (
        <Visual name={block.visual} ratio="16 / 9" frame="plankopf" sizes="(min-width: 1360px) 85rem, 100vw" className="tf-stage tf-finder mb-section-sm" reveal />
      ) : null}
      <div className="flex flex-col gap-12 lg:gap-16">
        {block.groups.map((group, index) => {
          const values = group.specs.map((spec) => spec.value);
          const text = isTextGroup(values);
          const spans = text ? textSpans(group.specs.length) : bentoSpans(group.specs.length);
          const halves = mobileHalves(values, spans);
          return (
            <div key={index}>
              {group.title ? (
                <h3 className="mb-5 text-h3 text-ink lg:mb-6">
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
                    text={text}
                  />
                ))}
              </Bento>
            </div>
          );
        })}
      </div>
      <BlockNote text={block.note} className="mt-8" />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} className="mt-6! lg:mt-8!" />
    </Section>
  );
}
