import type { BlockOf } from '@/content/types';
import { headingId } from '@/lib/heading-id';
import { Label, Section, type Surface } from '@/components/layout/Section';
import { CtaLink, CtaRow } from '@/components/ui/CtaLink';
import { Inline } from '@/components/ui/Inline';
import { PhoneLink } from '@/components/ui/PhoneLink';

/**
 * Handlungsaufforderung (Fassung Flugmodus).
 *
 * Als letzter Block der Seite ist er der Abschluss: vollflächig in Signalgelb (PageView vergibt den Ton signal), links die
 * große Frage, rechts ein Satz, EIN Button (auf Gelb in Nachtviolett) und die Telefonnummer als schlichte Zeile.
 * Belege und zweite Aktion aus den Inhalten entfallen hier.
 *
 * Mitten auf der Seite ist er ein Zwischenruf: dunkle Karte mit Glühen in Ultraviolett, Überschrift, Text, Button,
 * zweite Aktion als Link mit Pfeil. Keine Telefonnummer.
 */
export function CtaBlock({ block, final = false }: { block: BlockOf<'cta'>; final?: boolean }) {
  // Der Ton kommt aus PageView (signal im Abschluss). Ohne Angabe steht der Abschluss trotzdem in Signalgelb.
  const tone: Surface = final ? 'signal' : 'default';
  // Im Abschluss steht genau ein Button: die Hauptaktion, wenn es sie gibt, sonst der erste Button der Inhalte.
  const main = block.secondary?.intent === 'calculator' && block.primary.intent !== 'calculator' ? block.secondary : block.primary;
  if (final) {
    return (
      <Section id={block.id} heading={block.title} tone={tone} block="cta" width="wide" className="lg:py-44">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-20" data-final="true">
          <h2 id={headingId(block.title)} data-reveal="lines" className="tf-final__title text-ink">
            <Inline text={block.title} hyphens />
          </h2>
          <div data-reveal className="flex flex-col items-start lg:pb-3">
            {block.text ? (
              <p className="max-w-[30rem] text-lead text-ink">
                <Inline text={block.text} />
              </p>
            ) : null}
            <div className="mt-8">
              <CtaLink cta={main} location="final" size="lg" variant={main.intent === 'calculator' ? undefined : 'secondary'} />
            </div>
            {block.showPhone === false ? null : (
              <PhoneLink location="final" icon={false} prefix="Lieber telefonieren?" underline className="mt-5 min-h-0 gap-1.5 py-1 text-ink [&>span:first-child]:text-ink-muted" />
            )}
          </div>
        </div>
      </Section>
    );
  }
  return (
    <Section id={block.id} heading={block.title} tone={tone} block="cta" compact>
      <div data-reveal className="tf-callout px-6 py-10 sm:px-10 lg:px-16 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            {block.eyebrow ? <Label text={block.eyebrow} className="mb-4" /> : null}
            <h2 id={headingId(block.title)} className="tf-h2-col text-ink">
              <Inline text={block.title} hyphens />
            </h2>
          </div>
          <div>
            {block.text ? (
              <p className="max-w-[32rem] text-lead text-ink-muted">
                <Inline text={block.text} />
              </p>
            ) : null}
            <CtaRow primary={block.primary} secondary={block.secondary} location="block" size="lg" className="mt-7" />
          </div>
        </div>
      </div>
    </Section>
  );
}
