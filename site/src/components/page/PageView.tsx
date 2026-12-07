import { Fragment, Suspense } from 'react';
import { IS_PREVIEW } from '@shell/env';
import { breadcrumbs, hasAutoLinks } from '@/content/page-index';
import type { Block, Crumb, Page, PageIndex } from '@/content/types';
import { PREVIEW_NOTICE } from '@/lib/lead';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import type { Surface } from '@/components/layout/Section';
import { CtaEmphasisProvider } from '@/components/ui/cta-emphasis';
import { VisualBand } from '@/components/ui/VisualBand';
import { BlockRenderer } from './BlockRenderer';
import { Hero } from './Hero';
import { PageStamp } from './PageStamp';
import { pageStand } from '@/seo/metadata';

/**
 * Leistungs, Branchen und Regionsseiten bekommen automatische Querverweise.
 * Sie stehen vor dem Abschlussblock, außer die Seite setzt selbst einen Block links mit source related.
 */
function withAutoLinks(page: Page): Block[] {
  const sections = [...page.sections];
  if (!hasAutoLinks(page)) return sections;
  if (sections.some((block) => block.type === 'links' && block.source === 'related')) return sections;
  const related: Block = { type: 'links', source: 'related' };
  const last = sections[sections.length - 1];
  if (last?.type === 'cta') sections.splice(sections.length - 1, 0, related);
  else sections.push(related);
  return sections;
}

/** true, wenn der Block einen Button „Preis berechnen“ zeigt (Preiskarten zählen als ein gemeinsamer Button). */
function hasMainAction(block: Block): boolean {
  if (block.type === 'cta') return block.primary.intent === 'calculator' || block.secondary?.intent === 'calculator';
  if (block.type === 'pricing' && block.packages.some((item) => item.cta?.intent === 'calculator')) return true;
  if (!('cta' in block)) return false;
  return block.cta?.intent === 'calculator' || block.secondaryCta?.intent === 'calculator';
}

/**
 * Höchstens drei Hauptbuttons (Pillen) je Seite: erster Bildschirm, EIN Block in der Seitenmitte, Abschlussblock.
 * Für die Mitte zählt zuerst ein Preisblock (dort fällt die Entscheidung), sonst der Block mit Hauptaktion,
 * der der Mitte der Seite am nächsten steht. Nie der Block direkt unter dem ersten Bildschirm.
 */
function middleAction(sections: readonly Block[], finalIndex: number): number {
  const candidates = sections.map((block, index) => (index > 0 && index !== finalIndex && hasMainAction(block) ? index : -1)).filter((index) => index >= 0);
  if (candidates.length === 0) return -1;
  const pricing = candidates.find((index) => sections[index]?.type === 'pricing');
  if (pricing !== undefined) return pricing;
  const middle = (sections.length - 1) / 2;
  return candidates.reduce((best, index) => (Math.abs(index - middle) < Math.abs(best - middle) ? index : best));
}

/** Helle Abschnitte (Silbergrau): dort, wo verglichen und entschieden wird. Höchstens ein Drittel der Seite. */
const LIGHT_BLOCKS: ReadonlySet<Block['type']> = new Set(['pricing', 'priceTable', 'deliverables', 'promise', 'compare', 'team']);
/** Bühne (Nachtviolett): Technik, Demo, Kennzahlen, Fragen, Rechner, Strecke, Kontakt. */
const STAGE_BLOCKS: ReadonlySet<Block['type']> = new Set(['tech', 'viewer', 'stats', 'faq', 'calculator', 'funnel', 'contact']);

/**
 * Flächen (Fassung Flugmodus, 02_design/redesign-flugmodus.md): Die Seite ist dunkel (Nachtgrund). Der Wechsel dunkel,
 * Signalgelb, hell gibt den Rhythmus. Die Töne der Inhalte sind dafür nur noch ein Hinweis, verteilt wird hier:
 *
 *   signal    der Abschlussblock und die drei Riesenwörter der Startseite (trust mit layout words)
 *   muted     hell: Preise, Ergebnis, Vergleich, Zusagen, Team. Nie zwei helle hintereinander, nie direkt nach Gelb,
 *             zusammen höchstens ein Drittel der Abschnitte
 *   contrast  Bühne in Nachtviolett: Technik, Demo, Kennzahlen, Fragen, Rechner, Strecke, Kontakt
 *   default   alles andere auf Nachtgrund
 */
function surfaces(sections: readonly Block[], finalIndex: number): Surface[] {
  const maxLight = Math.max(1, Math.floor((sections.length + 1) / 3));
  let light = 0;
  const tones: Surface[] = [];
  sections.forEach((block, position) => {
    const previous = tones[position - 1];
    let tone: Surface = 'default';
    if (position === finalIndex || (block.type === 'trust' && block.layout === 'words')) tone = 'signal';
    else if (LIGHT_BLOCKS.has(block.type) && previous !== 'muted' && previous !== 'signal' && light < maxLight) {
      tone = 'muted';
      light += 1;
    } else if (STAGE_BLOCKS.has(block.type)) tone = 'contrast';
    tones.push(tone);
  });
  return tones;
}

/**
 * Eine Seite aus den Inhalten: erster Bildschirm und Blöcke. Wird von beiden Hüllen verwendet. Keine Importe aus next/*.
 *
 * Regeln, die hier für alle Seiten gelten: Gewicht der Hauptaktion je Block (CtaEmphasisProvider),
 * Töne (surfaces), Bildbänder (Feld band) und ein Rechner direkt nach einem Preisblock steht zugeklappt (nur einer bleibt groß).
 * Es gibt keine feste Leiste und keinen anderen dauerhaft sichtbaren Button: Hauptaktionen stehen nur im Inhalt.
 */
export function PageView({ page, index }: { page: Page; index: PageIndex }) {
  const crumbs = page.options?.breadcrumbs === false ? [] : breadcrumbs(page.slug, index);
  const sections = withAutoLinks(page);
  const finalIndex = sections[sections.length - 1]?.type === 'cta' ? sections.length - 1 : -1;
  const middle = middleAction(sections, finalIndex);
  const tones = surfaces(sections, finalIndex);
  return (
    <div data-page-type={page.type} data-page-slug={page.slug === '' ? 'index' : page.slug}>
      <Hero page={page} crumbs={crumbs} />
      {IS_PREVIEW && page.type === 'thanks' ? (
        <div className="mx-auto max-w-page px-gutter">
          <p role="note" data-preview-notice className="rounded-lg bg-warning-soft p-4 font-semibold text-ink">
            {PREVIEW_NOTICE} Diese Seite zeigt, was Kunden nach dem Absenden sehen.
          </p>
        </div>
      ) : null}
      {sections.map((raw, position) => {
        const last = position === sections.length - 1;
        const previous = sections[position - 1];
        const afterPricing = raw.type === 'calculator' && previous?.type === 'pricing';
        // Der Ton kommt aus der Verteilung oben, auch Signalgelb (kein Wert der Inhalte, deshalb die Umwandlung).
        const block = { ...raw, tone: tones[position] } as unknown as Block;
        const emphasis = position === middle || position === finalIndex ? 'action' : 'quiet';
        return (
          <Fragment key={position}>
            {/* Am Handy stehen die Brotkrumen am Ende der Seite, vor dem Abschlussblock (design-system.md 8.17). */}
            {crumbs.length > 1 && (last ? block.type === 'cta' : false) ? <MobileCrumbs crumbs={crumbs} /> : null}
            {block.band ? <VisualBand name={block.band} tone={tones[position] ?? 'default'} /> : null}
            {/*
              Jeder Block ist eine eigene Suspense Grenze. Das HTML steht vollständig da (nichts wartet), aber React hydriert
              die Blöcke einzeln in kurzen Schritten statt in einem langen Task. Das senkt am Handy die Total Blocking Time.
            */}
            <Suspense fallback={null}>
              <CtaEmphasisProvider value={emphasis}>
                <BlockRenderer block={block} page={page} index={index} last={last} collapsed={afterPricing} />
              </CtaEmphasisProvider>
            </Suspense>
            {crumbs.length > 1 && last && block.type !== 'cta' ? <MobileCrumbs crumbs={crumbs} /> : null}
          </Fragment>
        );
      })}
      {page.type === 'service' ? (
        <div data-tone="default" className="bg-bg">
          <div className="mx-auto max-w-page px-gutter pb-10">
            <PageStamp stand={pageStand(page)} author={page.meta?.author} center />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MobileCrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <div data-crumbs className="bg-bg lg:hidden">
      <div className="mx-auto max-w-page px-gutter py-4">
        <Breadcrumbs crumbs={crumbs} />
      </div>
    </div>
  );
}
