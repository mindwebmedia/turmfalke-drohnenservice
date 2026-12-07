import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline, Paragraphs } from '@/components/ui/Inline';
import { BlockCtas } from './shared';

/**
 * Häufige Fragen (Fassung Flugmodus). Natives details Element: funktioniert ohne Skript und mit der Tastatur.
 * Große Zeilen: die Frage in der Überschriftenschrift, rechts ein Plus im Kreis, das beim Öffnen in die Signalfarbe
 * wechselt. Kräftige Linien trennen die Fragen. Die erste Frage ist offen.
 * Die Antworten stehen im HTML und sind damit für Suchmaschinen lesbar.
 */
export function FaqBlock({ block }: { block: BlockOf<'faq'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="faq">
      <div className="grid gap-x-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <BlockHeader eyebrow={block.eyebrow} label="Fragen" title={block.title} intro={block.intro} className="lg:sticky lg:top-28 lg:self-start" />
        <div className="tf-faq flex flex-col">
          {block.items.map((item, index) => (
            <details key={index} open={index === 0} className="group">
              <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-5 py-5 text-ink lg:py-7">
                <h3 className="tf-faq__q">
                  <Inline text={item.question} />
                </h3>
                <span className="tf-faq__toggle">
                  <Icon name="plus" size={24} stroke={2} className="tf-faq__plus" />
                  <Icon name="minus" size={24} stroke={2} className="tf-faq__minus" />
                </span>
              </summary>
              <div className="flex max-w-[44rem] flex-col gap-3 pr-2 pb-8 text-ink-muted lg:text-[1.1875rem] lg:leading-relaxed">
                <Paragraphs text={item.answer} />
              </div>
            </details>
          ))}
        </div>
      </div>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
