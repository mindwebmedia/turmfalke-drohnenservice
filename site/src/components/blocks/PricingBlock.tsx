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
 * Preiskarten (design-system.md 8.5, ruhige Fassung): Name, Umfang, Preis, Inhalt. Karten als ruhige Flächen ohne Rand.
 * Keine gelben Buttons in den Karten: jede Karte hat einen dezenten Link, darunter steht EIN gemeinsamer Hauptbutton.
 * Keine hervorgehobene Karte und kein Band „beliebt“. Preise folgen dem Umschalter.
 */
export function PricingBlock({ block }: { block: BlockOf<'pricing'> }) {
  const main = block.cta ?? sharedCta(block.packages);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="pricing">
      <div className="flex flex-col items-center gap-6">
        <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center className="mb-0!" />
        <PriceModeToggle />
      </div>
      <ul className={cn('mt-head grid gap-4 lg:mx-auto lg:gap-5', block.packages.length > 1 && 'tf-cards-scroll', COLUMNS[block.packages.length] ?? 'md:grid-cols-2 lg:grid-cols-3')}>
        {block.packages.map((item, index) => {
          const scope = item.priceId ? getPrice(item.priceId).scope : undefined;
          return (
            <li key={index} data-highlight={item.highlight ? 'true' : undefined} className="tf-soft flex flex-col rounded-xl p-7 lg:p-8">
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
              <div className="mt-6">
                {item.priceId ? (
                  <PriceTag priceId={item.priceId} size="lg" />
                ) : item.priceText ? (
                  <p className="font-display text-[2rem] leading-none font-bold text-ink">
                    <Inline text={item.priceText} />
                  </p>
                ) : null}
              </div>
              <ul className="mt-6 mb-6 flex flex-col gap-2">
                {item.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex gap-2.5 text-base leading-snug text-ink">
                    <Icon name="check" size={18} stroke={2.25} className="mt-0.5 shrink-0 text-brand" />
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
      <BlockNote text={block.note} center />
      <BlockCtas cta={main} secondaryCta={block.secondaryCta} location="pricing" center />
    </Section>
  );
}
