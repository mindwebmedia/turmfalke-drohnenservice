import { PAGE_TYPE_INFO } from '@/content/page-types';
import type { Crumb, Page } from '@/content/types';
import { cn } from '@/lib/cn';
import { getPrice } from '@/lib/pricing';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { formatDate } from '@/components/blocks/shared';
import { CtaRow } from '@/components/ui/CtaLink';
import { Inline } from '@/components/ui/Inline';
import { PriceTag } from '@/components/ui/Price';
import { Visual } from '@/components/ui/Visual';

/**
 * Erster Bildschirm jeder Seite (Briefing Abschnitt 10, design-system.md 8.17, Apple Fassung).
 * Enthält die einzige H1 der Seite. Zentriert, sehr ruhig, klare Rangfolge:
 *
 *   kleine Zeile, große kurze H1, ein Satz darunter, „ab“ Preis (Leistungsseiten), Hauptbutton als gelbe Pille mit zweiter
 *   Aktion als Link mit Pfeil, eine kurze Zeile. Darunter, über die ganze Breite, ein großes Bild (Handy: randlos).
 *
 * Belege stehen als Vertrauensleiste direkt darunter. Nur wenn die Seite keine Vertrauensleiste hat,
 * erscheinen sie hier als ruhige Zeile. Keine Telefonzeile: die Nummer steht in Kopfzeile, Abschluss und Fußzeile.
 */
export function Hero({ page, crumbs }: { page: Page; crumbs: readonly Crumb[] }) {
  const { hero, meta } = page;
  const compact = PAGE_TYPE_INFO[page.type].compactHero;
  const withVisual = hero.visual !== undefined && !compact;
  const price = hero.priceFrom ? getPrice(hero.priceFrom) : undefined;
  const hasCta = Boolean(hero.primaryCta || hero.secondaryCta);
  const trustFollows = page.sections[0]?.type === 'trust';
  const bullets = !trustFollows && hero.bullets && hero.bullets.length > 0 ? hero.bullets : [];
  return (
    <section data-hero data-tone="default" data-block="hero" className={cn('bg-bg text-ink', compact ? 'pb-6 lg:pb-10' : 'pb-section-sm')}>
      <div className={cn('mx-auto max-w-page px-gutter', compact ? 'pt-10 lg:pt-16' : 'pt-10 lg:pt-20')}>
        <div className={cn(crumbs.length > 1 ? 'hidden lg:mb-10 lg:flex lg:justify-center' : 'hidden')}>
          <Breadcrumbs crumbs={crumbs} />
        </div>
        <div className="mx-auto flex max-w-[60rem] min-w-0 flex-col items-center text-center">
          {hero.eyebrow ? (
            <p className="mb-3 text-base font-semibold text-brand lg:mb-4 lg:text-lg">
              <Inline text={hero.eyebrow} />
            </p>
          ) : null}
          <h1 className={cn('tf-h1 text-ink', compact ? 'text-h2' : 'text-h1')}>
            <Inline text={hero.h1} hyphens />
          </h1>
          {hero.sub ? (
            <p className="mt-5 max-w-[42rem] text-lead text-ink-muted lg:mt-6">
              <Inline text={hero.sub} />
            </p>
          ) : null}
          {page.type === 'article' && meta ? (
            <p className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-ink-subtle">
              {meta.author ? <span>Von {meta.author}</span> : null}
              {meta.updatedAt || meta.publishedAt ? <span>Stand: {formatDate(meta.updatedAt ?? meta.publishedAt ?? '')}</span> : null}
              {meta.readingMinutes ? <span>Lesezeit: {meta.readingMinutes} Minuten</span> : null}
            </p>
          ) : null}
          {bullets.length > 0 ? (
            <ul className="mt-6 flex flex-col items-center gap-x-8 gap-y-2 text-ink md:flex-row md:flex-wrap md:justify-center">
              {bullets.map((bullet, index) => (
                <li key={index} className="flex items-center gap-2.5 leading-snug">
                  <span aria-hidden="true" className="tf-dot" />
                  <span>
                    <Inline text={bullet} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {hero.priceFrom && price ? (
            <p className="mt-7 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1" data-hero-price>
              <PriceTag priceId={hero.priceFrom} size="md" from inline />
              <span className="text-sm text-ink-muted">
                {price.label}
                {price.scope ? `, ${price.scope}` : ''}
              </span>
            </p>
          ) : null}
          {hasCta ? (
            <CtaRow
              primary={hero.primaryCta}
              secondary={hero.secondaryCta}
              location="hero"
              size="lg"
              center
              className={cn(hero.priceFrom ? 'mt-6' : 'mt-8', 'lg:mt-9')}
            />
          ) : null}
          {hero.note ? (
            <p className="mt-4 text-sm text-ink-subtle">
              <Inline text={hero.note} />
            </p>
          ) : null}
        </div>
        {withVisual && hero.visual ? (
          <Visual
            name={hero.visual}
            priority
            frame="plankopf"
            sizes="(min-width: 1280px) 68rem, 100vw"
            className="tf-bleed tf-stage mt-10 lg:mx-auto lg:mt-16 lg:max-w-[68rem]"
          />
        ) : null}
      </div>
    </section>
  );
}
