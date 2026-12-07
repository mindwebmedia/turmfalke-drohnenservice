import { siteConfig } from '@config';
import { PAGE_TYPE_INFO } from '@/content/page-types';
import { plainText } from '@/content/inline';
import type { Crumb, Page } from '@/content/types';
import { cn } from '@/lib/cn';
import { getPrice } from '@/lib/pricing';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Label } from '@/components/layout/Section';
import { CtaRow } from '@/components/ui/CtaLink';
import { Inline } from '@/components/ui/Inline';
import { PriceTag } from '@/components/ui/Price';
import { PlanHeadRow, Visual, hasVisualFile } from '@/components/ui/Visual';
import { brandPlanHead } from '@/components/ui/VisualPlaceholder';
import { VISUAL_SLOTS } from '@/components/ui/visual-slots';
import { visualManifest } from '@shell/visuals';
import { Hud, ThermalLayer } from './Hud';
import { PageStamp } from './PageStamp';

/** Größe der H1 nach Länge: kurze Titel riesig, lange eine Stufe kleiner, damit der erste Bildschirm trägt. */
function h1Size(text: string, scene: boolean, compact: boolean): string {
  if (compact) return 'text-h2';
  if (scene) return 'text-h1';
  const length = plainText(text).length;
  if (length <= 30) return 'text-h1-lg';
  if (length <= 58) return 'text-h1-md';
  return 'text-h1-sm';
}

/** Bildzeile des Fotos im Sucher: was das Bild ist (Kennzeichnung aus visuals.json oder feste Zeile des Bildplatzes). */
function captionOf(name: string): string {
  const slot = VISUAL_SLOTS[name];
  if (slot?.caption) return slot.caption;
  const entry = visualManifest[name];
  if (hasVisualFile(name)) return slot?.foto?.art ?? entry?.label ?? 'Foto';
  const head = brandPlanHead(name);
  return head.art === 'Beispiel' ? 'Beispieldarstellung' : head.art === 'Grafik' ? 'Schematische Darstellung' : head.art;
}

/**
 * Erster Bildschirm jeder Seite (Fassung Flugmodus, 02_design/redesign-flugmodus.md). Enthält die einzige H1 der Seite.
 *
 * Dunkle Bühne. Links der Text: Etikett mit Punkt, riesige H1, ein Satz, „ab“ Preis (Leistungsseiten), Pillen. Das Foto sitzt
 * in einem Sucherrahmen mit Eckwinkeln und kleiner Anzeige (Hud, reiner Schmuck). Am Handy steht der Text vor dem Bild.
 *
 * Startseite (scene): angeheftete Scroll Szene. Die Bühne mit dem Foto bleibt rund 260 svh stehen (position sticky), der Text
 * liegt NICHT in der angehefteten Ebene und scrollt normal weg (Regel: kein dauerhaft sichtbarer CTA). Beim Scrollen öffnet
 * sich der Sucher zum Vollbild, das Wärmebild wischt über das Foto, der Modus springt auf THERMO, der Schriftzug zieht durch.
 * Alles hängt an einer Zahl --p (Scrollfortschritt, flug.css). Ohne Bewegung bleibt das ruhige Anfangsbild stehen.
 *
 * Seiten ohne Bild (Anfrage, Danke, Rechtliches): schmaler Kopf mit Etikett und H1.
 */
export function Hero({ page, crumbs }: { page: Page; crumbs: readonly Crumb[] }) {
  const { hero, meta } = page;
  const compact = PAGE_TYPE_INFO[page.type].compactHero;
  const withVisual = hero.visual !== undefined && !compact;
  const scene = page.type === 'home' && withVisual;
  const price = hero.priceFrom ? getPrice(hero.priceFrom) : undefined;
  const hasCta = Boolean(hero.primaryCta || hero.secondaryCta);
  const trustFollows = page.sections[0]?.type === 'trust';
  const bullets = !trustFollows && hero.bullets && hero.bullets.length > 0 ? hero.bullets : [];
  const photo = withVisual && hero.visual ? hasVisualFile(hero.visual) : false;
  return (
    <section
      data-hero
      data-tone="default"
      data-block="hero"
      data-variant={compact ? 'compact' : scene ? 'scene' : withVisual ? 'stage' : 'plain'}
      aria-labelledby="seitentitel"
      className="tf-hero bg-bg text-ink"
    >
      <div className="tf-hero__copy">
        <div className="tf-hero__text">
          {crumbs.length > 1 ? (
            <div className="mb-6 hidden lg:block">
              <Breadcrumbs crumbs={crumbs} />
            </div>
          ) : null}
          {hero.eyebrow ? <Label text={hero.eyebrow} className="mb-4 lg:mb-6" /> : null}
          <h1 id="seitentitel" className={cn('tf-h1 text-ink', h1Size(hero.h1, scene, compact))}>
            <Inline text={hero.h1} hyphens />
          </h1>
          {hero.sub ? (
            <p className="mt-5 max-w-[36rem] text-lead text-ink-muted lg:mt-7">
              <Inline text={hero.sub} />
            </p>
          ) : null}
          {page.type === 'article' && meta ? (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-subtle">
              <PageStamp stand={meta.updatedAt ?? meta.publishedAt} author={meta.author} />
              {meta.readingMinutes ? <span>Lesezeit: {meta.readingMinutes} Minuten</span> : null}
            </div>
          ) : null}
          {bullets.length > 0 ? (
            <ul className="tf-chips mt-6">
              {bullets.map((bullet, index) => (
                <li key={index}>
                  <span aria-hidden="true" className="tf-label__dot" />
                  <span>
                    <Inline text={bullet} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {hero.priceFrom && price ? (
            <p className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1" data-hero-price>
              <PriceTag priceId={hero.priceFrom} size="hero" from inline />
              <span className="text-sm text-ink-muted">
                {price.label}
                {price.scope ? `, ${price.scope}` : ''}
              </span>
            </p>
          ) : null}
          {hasCta ? (
            <CtaRow primary={hero.primaryCta} secondary={hero.secondaryCta} location="hero" size="lg" pills className={cn(hero.priceFrom ? 'mt-6' : 'mt-8', 'lg:mt-9')} />
          ) : null}
          {hero.note ? (
            <p className="mt-4 text-sm text-ink-subtle">
              <Inline text={hero.note} />
            </p>
          ) : null}
        </div>
      </div>
      {withVisual && hero.visual ? (
        <div className="tf-hero__pin" data-fx={scene ? 'pin' : undefined} data-scene={scene ? '' : undefined}>
          <figure className="tf-hero__stage">
            <div className="tf-hero__window">
              <div className="tf-hero__pan">
                <Visual
                  name={hero.visual}
                  priority
                  frame="bare"
                  ratio="auto"
                  sizes={scene ? '(min-width: 64rem) 100vw, 150vw' : '(min-width: 64rem) 54vw, 100vw'}
                  className="tf-hero__photo"
                  placeholderTone="nacht"
                />
                {scene && photo ? <ThermalLayer /> : null}
              </div>
              {scene ? <div aria-hidden="true" className="tf-hero__scan" /> : null}
              <div aria-hidden="true" className="tf-hero__shade" />
            </div>
            <Hud scene={scene} />
            {scene ? (
              <p aria-hidden="true" className="tf-hero__giant">
                {siteConfig.brand.shortName}
              </p>
            ) : null}
            <PlanHeadRow head={brandPlanHead(hero.visual)} text={captionOf(hero.visual)} className="tf-hero__caption" />
          </figure>
        </div>
      ) : null}
    </section>
  );
}
