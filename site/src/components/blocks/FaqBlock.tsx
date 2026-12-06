import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Icon } from '@/components/ui/Icon';
import { Inline, Paragraphs } from '@/components/ui/Inline';
import { BlockCtas } from './shared';

/**
 * Häufige Fragen (design-system.md 8.13). Natives details Element: funktioniert ohne Skript und mit der Tastatur.
 * Die erste Frage ist offen. Plus und Minus in Ultraviolett. Am Desktop Blockkopf links, Fragen rechts.
 * Die Antworten stehen im HTML und sind damit für Suchmaschinen lesbar.
 */
export function FaqBlock({ block }: { block: BlockOf<'faq'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="faq">
      <div className="tf-split">
        <div className="tf-split__head">
          <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
        </div>
        <div className="tf-faq tf-split__body flex flex-col border-b border-line">
          {block.items.map((item, index) => (
            <details key={index} open={index === 0} className="group border-t border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-ink">
                <h3 className="font-sans text-lg leading-snug font-semibold tracking-normal">
                  <Inline text={item.question} />
                </h3>
                <span className="inline-flex size-8 shrink-0 items-center justify-center text-brand">
                  <Icon name="plus" size={24} className="tf-faq__plus" />
                  <Icon name="minus" size={24} className="tf-faq__minus" />
                </span>
              </summary>
              <div className="flex max-w-narrow flex-col gap-3 pr-2 pb-5 text-ink-muted lg:pr-12">
                <Paragraphs text={item.answer} />
              </div>
            </details>
          ))}
        </div>
        {block.cta || block.secondaryCta ? (
          <div className="tf-split__foot">
            <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
