import type { ReactNode } from 'react';
import { siteConfig, SERVICE_IDS, servicePath, type PriceId } from '@config';
import { AppLink } from '@shell/link';
import type { BlockOf } from '@/content/types';
import { getPrice, unitLabel } from '@/lib/pricing';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Price, PriceModeToggle, VatNote } from '@/components/ui/Price';
import { BlockCtas, BlockNote } from './shared';

function PriceRow({ id }: { id: PriceId }) {
  const price = getPrice(id);
  const unit = unitLabel(price.unit);
  return (
    <tr className="border-b border-line align-top">
      <th scope="row" className="py-3 pr-4 font-normal text-ink">
        <span className="font-medium">{price.label}</span>
        {price.scope ? <span className="block text-sm text-ink-subtle">{price.scope}</span> : null}
      </th>
      <td className="tf-num py-3 pl-2 text-right whitespace-nowrap text-ink">
        {price.amount === 0 ? (
          <span className="font-semibold">kostenlos</span>
        ) : (
          <>
            <span className="text-sm text-ink-muted">{price.kind === 'zuschlag' ? 'plus ' : price.from ? 'ab ' : ''}</span>
            <span className="font-semibold">
              <Price priceId={id} />
            </span>
            {unit ? <span className="block text-sm text-ink-muted">{unit}</span> : null}
          </>
        )}
      </td>
    </tr>
  );
}

function PriceGroup({ title, href, ids, extra }: { title: string; href?: string; ids: readonly PriceId[]; extra?: ReactNode }) {
  return (
    <div className="min-w-0 break-inside-avoid">
      <table className="w-full border-collapse text-left">
        <caption className="pb-2 text-left">
          <h3 className="text-[1.375rem] leading-snug text-ink">
            {href ? (
              <AppLink href={href} className="decoration-[1.5px] underline-offset-[0.2em] hover:text-link hover:underline">
                {title}
              </AppLink>
            ) : (
              title
            )}
          </h3>
        </caption>
        <tbody className="border-t border-line-strong">
          {extra}
          {ids.map((id) => (
            <PriceRow key={id} id={id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Vollständige Preistabelle aus site.config.ts mit Umschalter netto und brutto.
 * Der Steuerhinweis steht einmal über den Tabellen, nicht hinter jedem Preis. Beträge rechtsbündig in Tabellenziffern.
 */
export function PriceTableBlock({ block }: { block: BlockOf<'priceTable'> }) {
  const services = block.services ?? SERVICE_IDS;
  const travel = siteConfig.area.travel.flatMap((zone) => (zone.price ? [zone.price] : []));
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="priceTable">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <BlockHeader eyebrow={block.eyebrow} label="Preise" title={block.title} intro={block.intro} className="mb-0!" />
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <PriceModeToggle />
          <VatNote className="text-sm text-ink-subtle" />
        </div>
      </div>
      <div className="mt-head grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {services.map((id) => (
          <PriceGroup key={id} title={siteConfig.services[id].label} href={servicePath(id)} ids={siteConfig.services[id].prices} />
        ))}
        {block.showPartner ? <PriceGroup title="Partnerprogramm" href="/partner" ids={['partner-abo-basis', 'partner-abo-plus']} /> : null}
        {block.showTravel === false ? null : (
          <PriceGroup
            title={`Anfahrt ab ${siteConfig.area.base}, nach Fahrstrecke`}
            ids={travel}
            extra={
              <tr className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-medium text-ink">
                  {siteConfig.area.travel[0]?.label}
                </th>
                <td className="py-3 text-right font-semibold text-ink">inklusive</td>
              </tr>
            }
          />
        )}
      </div>
      <BlockNote text={block.note} />
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
    </Section>
  );
}
