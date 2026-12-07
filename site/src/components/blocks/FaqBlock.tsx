import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline, Paragraphs } from '@/components/ui/Inline';
import { BlockCtas } from './shared';

/**
 * Häufige Fragen (Go Live, 07.12.2026). Natives details Element: funktioniert ohne Skript und mit der Tastatur.
 * Kapitelkopf zentriert, darunter die Fragen in einer ruhigen Spalte (Lesebreite plus Rand für das Plus).
 * Feine Linien bleiben hier, weil sie die Fragen trennen. Die erste Frage ist offen.
 * Die Antworten stehen im HTML und sind damit für Suchmaschinen lesbar.
 */
export function FaqBlock({ block }: { block: BlockOf<'faq'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="faq">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center />
      <div className="tf-faq mx-auto flex max-w-[50rem] flex-col border-b border-line">
        {block.items.map((item, index) => (
          <details key={index} open={index === 0} className="group border-t border-line">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-ink">
              <h3 className="font-sans text-lg leading-snug font-semibold tracking-normal lg:text-xl">
                <Inline text={item.question} />
              </h3>
              <span className="inline-flex size-8 shrink-0 items-center justify-center text-brand">
                <Icon name="plus" size={24} className="tf-faq__plus" />
                <Icon name="minus" size={24} className="tf-faq__minus" />
              </span>
            </summary>
            <div className="flex max-w-[44rem] flex-col gap-3 pr-2 pb-6 text-ink-muted lg:text-[1.1875rem] lg:leading-relaxed">
              <Paragraphs text={item.answer} />
            </div>
          </details>
        ))}
      </div>
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center />
    </Section>
  );
}
