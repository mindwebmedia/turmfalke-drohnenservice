import type { PriceId } from '@config';
import { AppLink } from '@shell/link';
import { listPages } from '@/content/page-index';
import type { BlockOf, PageIndex, PageSummary } from '@/content/types';
import { cn } from '@/lib/cn';
import { getPrice, isPriceId } from '@/lib/pricing';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Icon } from '@/components/ui/Icon';
import { PriceTag, VatNote } from '@/components/ui/Price';
import { Visual } from '@/components/ui/Visual';
import { BlockCtas } from './shared';

/**
 * Automatische Liste aller Leistungen, Branchen, Regionen oder Ratgeber (ruhige Fassung).
 *
 *   Leistungen mit Preis   kompaktes Verzeichnis in zwei Spalten: Name, Umfang, „ab“ Preis. Keine Icons, keine Tabelle.
 *   layout list ohne Preis schlichte Linkliste in Spalten, nur Namen.
 *   Karten                 Bild oben (Bild des ersten Bildschirms der Zielseite), Titel, Kurztext, Preis. Ohne Rand.
 *
 * Ohne Angabe von layout: bis sechs Einträge als Karten, darüber als Liste. layout cards bleibt immer bei Karten.
 */
export function PageListBlock({ block, index }: { block: BlockOf<'pageList'>; index: PageIndex }) {
  const items = listPages(index, block.source);
  if (items.length === 0) return null;
  const showPrice = block.source === 'services' && block.showPrice !== false;
  const list = block.layout === 'list' || (block.layout === undefined && items.length > 6);
  // Viele Karten (zehn Leistungen): am Handy und Tablet zum Wischen, am Desktop fünf in einer Reihe.
  const rail = !list && items.length > 6;
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="pageList">
      <BlockHeader eyebrow={block.eyebrow} title={block.title} intro={block.intro} center={!list || !showPrice} />
      {list && showPrice ? (
        <>
          <ul className="grid gap-x-12 md:grid-cols-2">
            {items.map((item) => (
              <PriceRow key={item.path} item={item} />
            ))}
          </ul>
          <VatNote className="mt-4 block text-sm text-ink-subtle" />
        </>
      ) : null}
      {list && !showPrice ? (
        <ul data-reveal className="mx-auto grid max-w-[60rem] gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.path} className="flex min-h-12 items-center py-1.5">
              <AppLink href={item.path} className="group text-lg leading-snug font-medium text-link">
                <span className="decoration-[1.5px] underline-offset-[0.2em] group-hover:underline">
                  <Inline text={item.label} hyphens />
                </span>
                <Icon name="chevron-right" size={18} stroke={2.25} className="ml-1 inline-block align-[-0.15em] transition-transform duration-120 group-hover:translate-x-0.5" />
              </AppLink>
            </li>
          ))}
        </ul>
      ) : null}
      {list ? null : (
        <ul
          className={cn(
            'grid gap-x-6 gap-y-10 sm:grid-cols-2',
            rail ? 'tf-rail lg:grid-cols-5 lg:gap-x-5' : items.length % 3 === 0 || items.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-2',
          )}
        >
          {items.map((item) => (
            <Card key={item.path} item={item} showPrice={showPrice} small={rail} />
          ))}
        </ul>
      )}
      {!list && showPrice ? <VatNote className="mt-8 block text-center text-sm text-ink-subtle" /> : null}
      <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} center={!list} />
    </Section>
  );
}

function priceOf(item: PageSummary): PriceId | undefined {
  return item.priceFrom && isPriceId(item.priceFrom) ? item.priceFrom : undefined;
}

/** Zeile des Leistungsverzeichnisses: Name und Umfang links, „ab“ Preis rechts. Die ganze Zeile ist ein Link. */
function PriceRow({ item }: { item: PageSummary }) {
  const price = priceOf(item);
  const scope = price ? getPrice(price).scope : undefined;
  return (
    <li className="border-b border-line">
      <AppLink href={item.path} className="group flex min-h-14 items-baseline justify-between gap-x-6 py-3.5 md:min-h-16 md:py-4">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-lg leading-snug font-semibold text-ink decoration-[1.5px] underline-offset-[0.2em] group-hover:underline">
            <Inline text={item.label} hyphens />
          </span>
          {scope ? <span className="hidden text-sm text-ink-subtle md:block">{scope}</span> : null}
        </span>
        {price ? <PriceTag priceId={price} size="sm" showVat={false} from inline className="shrink-0 justify-end text-right" /> : null}
      </AppLink>
    </li>
  );
}

/** Karte mit Bild oben. Die ganze Karte ist ein Link (der Link sitzt im Titel und spannt sich über die Karte). */
function Card({ item, showPrice, small = false }: { item: PageSummary; showPrice: boolean; small?: boolean }) {
  const price = showPrice ? priceOf(item) : undefined;
  return (
    <li className="tf-card group relative flex flex-col">
      {item.visual ? (
        <Visual
          name={item.visual}
          ratio={small ? '1 / 1' : '3 / 2'}
          sizes={small ? '(min-width: 1024px) 15rem, 18rem' : '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw'}
          className="mb-4"
        />
      ) : null}
      <div className="flex flex-1 flex-col gap-1.5">
        <h3 className={cn('text-ink', small ? 'text-[1.375rem] leading-tight' : 'text-h3')}>
          <AppLink href={item.path} className="tf-cardlink decoration-2 underline-offset-[0.18em] group-hover:underline">
            <Inline text={item.label} hyphens />
          </AppLink>
        </h3>
        {small ? null : <p className="text-base text-ink-muted">{item.teaser}</p>}
        {price ? (
          <div className="mt-2">
            <PriceTag priceId={price} size="sm" showVat={false} from inline />
          </div>
        ) : null}
      </div>
    </li>
  );
}
