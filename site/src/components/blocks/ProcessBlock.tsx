import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas, BlockNote } from './shared';

/** Spalten am Desktop je Zahl der Schritte: die Reihe füllt die Breite, nichts bleibt leer. */
const ROW_COLUMNS: Record<number, string> = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

/**
 * Ablauf in Schritten (design-system.md 8.19, ruhige Fassung): nummerierte Liste, weil die Reihenfolge eine echte Folge ist.
 * Kleiner Punkt mit Ziffer, feine Linie zum nächsten Schritt, Dauer als leise Zeile.
 * Bis vier Schritte stehen am Desktop nebeneinander unter dem Kopf (kurz und ruhig), mehr Schritte untereinander neben dem Kopf.
 */
export function ProcessBlock({ block }: { block: BlockOf<'process'> }) {
  const row = block.steps.length <= 4;
  const steps = (
    <ol className={cn('tf-steps flex flex-col gap-8', row ? cn('tf-steps--row lg:grid lg:gap-8', ROW_COLUMNS[block.steps.length]) : 'max-w-[38rem]')}>
      {block.steps.map((step, index) => (
        <li key={index} className={cn('grid grid-cols-[2rem_minmax(0,1fr)] gap-x-5', row && 'lg:flex lg:flex-col lg:gap-4')}>
          <span aria-hidden="true" className="relative z-[1] inline-flex size-8 items-center justify-center rounded-pill bg-brand font-display text-base leading-none font-bold text-on-brand">
            {index + 1}
          </span>
          <div className="flex flex-col gap-1 pt-0.5">
            <h3 className="text-[1.3125rem] leading-snug text-ink">
              <span className="sr-only">Schritt {index + 1}: </span>
              <Inline text={step.title} hyphens />
            </h3>
            <p className="text-ink-muted">
              <Inline text={step.text} />
            </p>
            {step.duration ? (
              <p className="text-sm font-medium text-ink-subtle">
                <Inline text={step.duration} />
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
  if (row) {
    return (
      <Section id={block.id} heading={block.title} tone={block.tone} block="process">
        <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center />
        {steps}
        <BlockNote text={block.note} center className="mt-10" />
        <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center />
      </Section>
    );
  }
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="process">
      <div className="tf-split">
        <div className="tf-split__head">
          <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} />
        </div>
        <div className="tf-split__body">{steps}</div>
        {block.note || block.cta || block.secondaryCta ? (
          <div className="tf-split__foot">
            <BlockNote text={block.note} />
            <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
