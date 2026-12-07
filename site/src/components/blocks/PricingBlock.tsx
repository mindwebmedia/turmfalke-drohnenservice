import type { BlockOf, Cta } from '@/content/types';
import { cn } from '@/lib/cn';
import { getPrice } from '@/lib/pricing';
import { BlockHeader, Section } from '@/components/layout/Section';
import { CtaLink } from '@/components/ui/CtaLink';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { PriceModeToggle, PriceTag } from '@/components/ui/Price';
import { BlockCtas, BlockNote } from './shared';

const COLUMNS: Record<number, string> = {
  1: 'max-w-[30rem]',
  2: 'md:grid-cols-2 lg:max-w-[52rem]',
  3: 'md:grid-cols-2 lg:grid-cols-3',
};

/**
 * Gemeinsamer Hauptbutton unter den Karten, wenn der Block selbst keinen nennt: Ziel der Pakete.
 * Führen alle Pakete in dieselbe Leistung, geht der Button mit dieser Leistung in die Strecke, sonst ohne.
 */
function sharedCta(packages: BlockOf<'pricing'>['packages']): Cta | undefined {
  const ctas = packages.map((item) => item.cta).filter((cta): cta is Cta => cta?.intent === 'calculator');
  const first = ctas[0];
  if (!first) return undefined;
  const parse = (href: string) => {
    const [path = '', query = ''] = href.split('?');
    return { path, service: new URLSearchParams(query).get('leistung') };
  };
  const target = parse(first.href);
  const same = ctas.every((cta) => {
    const other = parse(cta.href);
    return other.path === target.path && other.service === target.service;
  });
  const href = same && target.service ? `${target.path}?leistung=${target.service}` : target.path;
  return { ...first, href };
}

/**
 * Preiskarten (Fassung Flugmodus): Name, Umfang, großer Preis, Inhalt. Kräftige Karten in Nachtviolett (auf dem hellen
 * Abschnitt), der Preis zählt beim Eintritt einmal hoch, beim Zeigen hebt sich die Karte.
 * Keine Hauptbuttons in den Karten: jede Karte hat einen dezenten Link, darunter steht EIN gemeinsamer Hauptbutton.
 * Keine hervorgehobene Karte und kein Band „beliebt“. Preise folgen dem Umschalter.
 */
export function PricingBlock({ block }: { block: BlockOf<'pricing'> }) {
  const main = block.cta ?? sharedCta(block.packages);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="pricing">
      <BlockHeader eyebrow={block.eyebrow} label="Preise" title={block.title} intro={block.intro} center className="mb-8! lg:mb-10!" />
      <PriceModeToggle />
      <ul data-reveal="stagger" className={cn('mt-8 grid gap-4 lg:mt-10 lg:gap-5', block.packages.length > 1 && 'tf-cards-scroll', COLUMNS[block.packages.length] ?? 'md:grid-cols-2 lg:grid-cols-3')}>
        {block.packages.map((item, index) => {
          const scope = item.priceId ? getPrice(item.priceId).scope : undefined;
          return (
            <li key={index} data-tone="contrast" data-highlight={item.highlight ? 'true' : undefined} className="tf-price p-7 lg:p-9">
              <h3 className="text-h3 text-ink">
                <Inline text={item.name} hyphens />
              </h3>
              {item.description ? (
                <p className="mt-1.5 text-base text-ink-muted">
                  <Inline text={item.description} />
                </p>
              ) : scope ? (
                <p className="mt-1.5 text-base text-ink-muted">{scope}</p>
              ) : null}
              <div className="mt-8" data-count>
                {item.priceId ? (
                  <PriceTag priceId={item.priceId} size="lg" />
                ) : item.priceText ? (
                  <p className="font-display text-[2.5rem] leading-none font-heading text-ink">
                    <Inline text={item.priceText} />
                  </p>
                ) : null}
              </div>
              <ul className="mt-7 mb-7 flex flex-col gap-2.5 border-t border-line pt-6">
                {item.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex gap-2.5 text-base leading-snug text-ink">
                    <Icon name="check" size={18} stroke={2.5} className="mt-0.5 shrink-0 text-signal" />
                    <span>
                      <Inline text={feature} />
                    </span>
                  </li>
                ))}
              </ul>
              {item.note ? (
                <p className="-mt-2 mb-5 text-sm text-ink-subtle">
                  <Inline text={item.note} />
                </p>
              ) : null}
              {item.cta ? (
                <div className="mt-auto">
                  <CtaLink cta={item.cta} location="pricing" variant={item.cta.intent === 'phone' ? 'secondary' : 'link'} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <BlockNote text={block.note} />
      <BlockCtas cta={main} secondaryCta={block.secondaryCta} location="pricing" />
    </Section>
  );
}
