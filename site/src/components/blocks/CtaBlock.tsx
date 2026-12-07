import type { BlockOf } from '@/content/types';
import { cn } from '@/lib/cn';
import { headingId } from '@/lib/heading-id';
import { Section } from '@/components/layout/Section';
import { CtaLink, CtaRow } from '@/components/ui/CtaLink';
import { Inline } from '@/components/ui/Inline';
import { PhoneLink } from '@/components/ui/PhoneLink';

/**
 * Handlungsaufforderung (Apple Fassung): zentriert, große kurze Überschrift, ein Satz, darunter die Aktion.
 *
 * Als letzter Block der Seite ist er der Abschlussblock (design-system.md 8.18): hell, viel Weißraum, EIN Button
 * (Pille in der Aktionsfarbe, wenn es die Hauptaktion ist), darunter die Telefonnummer als schlichte Zeile. Belege und zweite Aktion
 * aus den Inhalten entfallen hier.
 *
 * Mitten auf der Seite ist er ein ruhiger Zwischenruf auf Papierviolett: Überschrift, Text, Button, zweite Aktion als
 * Link mit Pfeil. Keine Telefonnummer.
 */
export function CtaBlock({ block, final = false }: { block: BlockOf<'cta'>; final?: boolean }) {
  const tone = final ? (block.tone === 'muted' ? 'muted' : 'default') : block.tone === 'contrast' || !block.tone ? 'muted' : block.tone;
  // Im Abschluss steht genau ein Button: die Hauptaktion, wenn es sie gibt, sonst der erste Button der Inhalte.
  const main = block.secondary?.intent === 'calculator' && block.primary.intent !== 'calculator' ? block.secondary : block.primary;
  return (
    <Section id={block.id} heading={block.title} tone={tone} block="cta" compact={!final} className={cn(final && 'lg:py-40')}>
      <div data-reveal className="mx-auto flex max-w-[44rem] flex-col items-center text-center" data-final={final ? 'true' : undefined}>
        {block.eyebrow && !final ? (
          <p className="mb-3 text-base font-semibold text-brand">
            <Inline text={block.eyebrow} />
          </p>
        ) : null}
        <h2 id={headingId(block.title)} className="text-h2 text-ink">
          <Inline text={block.title} hyphens />
        </h2>
        {block.text ? (
          <p className="mt-5 max-w-[38rem] text-lead text-ink-muted">
            <Inline text={block.text} />
          </p>
        ) : null}
        {final ? (
          <>
            <div className="mt-9">
              <CtaLink cta={main} location="final" size="lg" variant={main.intent === 'calculator' ? undefined : 'secondary'} />
            </div>
            {block.showPhone === false ? null : (
              <PhoneLink location="final" icon={false} prefix="Lieber telefonieren?" underline className="mt-5 min-h-0 justify-center gap-1.5 py-1 text-ink [&>span:first-child]:text-ink-muted" />
            )}
          </>
        ) : (
          <CtaRow primary={block.primary} secondary={block.secondary} location="block" size="lg" center className="mt-8" />
        )}
      </div>
    </Section>
  );
}
