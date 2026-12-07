import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { BlockCtas, BlockNote } from './shared';

/** Spalten am Desktop je Zahl der Schritte: die Reihe füllt die Breite, nichts bleibt leer. */
const ROW_COLUMNS: Record<number, string> = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

const two = (value: number) => String(value).padStart(2, '0');

/**
 * Ablauf in Schritten (Fassung Flugmodus): nummerierte Liste, weil die Reihenfolge eine echte Folge ist.
 * Jeder Schritt steht unter einer feinen Linie mit Punkt, darüber die Riesenziffer als Kontur in der Signalfarbe
 * (füllt sich beim Zeigen), darunter Titel, ein Satz und die Dauer. Die Schritte kommen beim Scrollen nacheinander.
 * Bis vier Schritte nebeneinander, mehr Schritte in zwei Spalten.
 */
export function ProcessBlock({ block }: { block: BlockOf<'process'> }) {
  const row = block.steps.length <= 4;
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="process">
      <BlockHeader eyebrow={block.eyebrow} label="Ablauf" title={block.title} intro={block.intro} center />
      <ol data-reveal="stagger" className={cn('grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:gap-x-10', row ? ROW_COLUMNS[block.steps.length] : 'lg:grid-cols-3')}>
        {block.steps.map((step, index) => (
          <li key={index} className="tf-step flex flex-col gap-5">
            <span aria-hidden="true" className="tf-stepnum">
              {two(index + 1)}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="text-[1.625rem] text-ink lg:text-[1.875rem]">
                <span className="sr-only">Schritt {index + 1}: </span>
                <Inline text={step.title} hyphens />
              </h3>
              <p className="text-ink-muted">
                <Inline text={step.text} />
              </p>
              {step.duration ? (
                <p className="mt-1 inline-flex w-fit items-center gap-2 rounded-pill border border-line px-3 py-1 text-sm font-semibold text-ink">
                  <span aria-hidden="true" className="tf-label__dot" />
                  <span data-count>
                    <Inline text={step.duration} />
                  </span>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <BlockNote text={block.note} className="mt-12" />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
