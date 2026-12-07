import type { PriceId } from '@config';
import { AppLink } from '@shell/link';
import { listPages } from '@/content/page-index';
import type { BlockOf, PageIndex, PageSummary } from '@/content/types';
import { getPrice, isPriceId } from '@/lib/pricing';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Icon } from '@/components/ui/Icon';
import { PriceTag, VatNote } from '@/components/ui/Price';
import { PhotoTile, photoGrid } from '@/components/ui/PhotoTile';
import { BlockCtas } from './shared';

/**
 * Automatische Liste aller Leistungen, Branchen, Regionen oder Ratgeber (Go Live, 07.12.2026).
 *
 *   Standard und layout cards  Fotoraster im Bento Stil: jede Seite als Fotokachel mit dem Bild ihres ersten Bildschirms,
 *                              Titel und „ab“ Preis auf dem Bild, die erste Kachel groß (PhotoTile.tsx, photoGrid).
 *   layout list mit Preis      kompaktes Verzeichnis in zwei Spalten: Name, Umfang, „ab“ Preis.
 *   layout list ohne Preis     schlichte Linkliste in Spalten, nur Namen.
 */
export function PageListBlock({ block, index }: { block: BlockOf<'pageList'>; index: PageIndex }) {
  const items = listPages(index, block.source);
  if (items.length === 0) return null;
  const showPrice = block.source === 'services' && block.showPrice !== false;
  const list = block.layout === 'list';
  const cells = photoGrid(items.length);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="pageList" width={list ? 'page' : 'wide'}>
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
        <ul className="tf-pgrid">
          {items.map((item, position) => {
            const cell = cells[position]!;
            const price = showPrice ? priceOf(item) : undefined;
            return (
              <PhotoTile
                key={item.path}
                visual={item.visual}
                href={item.path}
                title={item.label}
                large={cell.large}
                cols={cell.cols}
                rows={cell.rows}
                mobileCols={cell.mobileCols}
                mobileRows={cell.mobileRows}
                meta={
                  price ? (
                    <PriceTag priceId={price} size="sm" showVat={false} from inline />
                  ) : cell.large ? (
                    <span className="line-clamp-2 max-w-[30rem]">{item.teaser}</span>
                  ) : undefined
                }
                more={price ? undefined : 'Mehr erfahren'}
              />
            );
          })}
        </ul>
      )}
      {!list && showPrice ? <VatNote className="mt-6 block text-center text-sm text-ink-subtle" /> : null}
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
