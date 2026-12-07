import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import { kindLabel, relatedGroups, relatedTitle, summaryForHref } from '@/content/page-index';
import type { BlockOf, Page, PageIndex, PageSummary } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { PhotoTile } from '@/components/ui/PhotoTile';
import { cn } from '@/lib/cn';

/** Gruppen mit Orten: bleiben eine schlichte Liste (Orte haben kein eigenes Motiv, das die Wahl erleichtert). */
const PLACE_GROUPS = /Region|Einsatzgebiet|Orte/;
/** Höchstzahl der Fotokarten: zwei Reihen am Desktop. Weitere Ziele stehen als Textlinks darunter (kein Link geht verloren). */
const MAX_CARDS = 8;

/** Bilder, die auf der Seite schon stehen (Inhalte und Karten der Anwendungsfälle). Sie erscheinen im Fotostreifen nicht ein zweites Mal. */
function visualsOnPage(page: Page, index: PageIndex): Set<string> {
  const used = new Set<string>();
  const text = JSON.stringify({ hero: page.hero, sections: page.sections });
  for (const match of text.matchAll(/"(?:visual|band|visible|thermal|poster)":"([^"]+)"/g)) if (match[1]) used.add(match[1]);
  for (const block of page.sections) {
    if (block.type !== 'useCases') continue;
    for (const item of block.items) {
      const target = item.href ? summaryForHref(index, resolveHref(item.href)) : undefined;
      if (!item.visual && target?.visual) used.add(target.visual);
    }
  }
  return used;
}

interface Card {
  path: string;
  title: string;
  text?: string;
  kicker?: string;
  visual: string;
}

/**
 * Interne Verlinkung (Go Live, 07.12.2026).
 *
 * Ziele mit eigenem Bild (Leistungen, Branchen, Ratgeber) stehen als Fotostreifen: Fotokacheln im Hochformat mit kleiner
 * Zeile für die Art der Seite, Titel und Kurztext auf dem Bild. Am Handy zum Wischen, am Desktop vier nebeneinander.
 * Orte und alles, was über zwei Reihen hinausgeht, folgen als ruhige Textlinks in Spalten.
 *
 * source manual: Liste aus den Inhalten. source related: automatische Querverweise aus site.config.ts.
 * Ratgeber zeigen zusätzlich passende Leistungen und weitere Ratgeber (Hub und Spoke).
 * Ohne Titel in den Inhalten nennt die Überschrift das Thema der Seite (relatedTitle), nie nur „Passend dazu“.
 */
export function LinksBlock({ block, page, index }: { block: BlockOf<'links'>; page: Page; index: PageIndex }) {
  const items = block.items ?? [];
  // Ziele, die schon in der Liste aus den Inhalten stehen, erscheinen in den Gruppen nicht ein zweites Mal.
  const manual = new Set(items.map((item) => resolveHref(item.href).split(/[?#]/)[0]));
  const related = (block.source === 'related' || page.type === 'article' ? relatedGroups(page.slug, index) : [])
    .map((group) => ({ ...group, items: group.items.filter((item) => !manual.has(item.path)) }))
    .filter((group) => group.items.length > 0);
  if (related.length === 0 && items.length === 0) return null;
  const title = block.title ?? (block.source === 'related' ? relatedTitle(page.slug) : undefined);

  // Fotokarten: zuerst die Einträge aus den Inhalten, dann die Gruppen ohne Orte.
  const cards: Card[] = [];
  const seen = new Set<string>();
  const used = visualsOnPage(page, index);
  const textItems: { href: string; label: string; text?: string }[] = [];
  for (const item of items) {
    const href = resolveHref(item.href);
    const target: PageSummary | undefined = summaryForHref(index, href);
    if (target?.visual && !used.has(target.visual) && cards.length < MAX_CARDS && !seen.has(target.path)) {
      seen.add(target.path);
      cards.push({ path: href, title: plainText(item.label), text: item.text, kicker: kindLabel(target), visual: target.visual });
    } else {
      textItems.push({ href, label: plainText(item.label), text: item.text });
    }
  }
  const textGroups = related.map((group) => ({
    title: group.title,
    items: group.items.filter((item) => {
      if (PLACE_GROUPS.test(group.title) || !item.visual || used.has(item.visual) || cards.length >= MAX_CARDS || seen.has(item.path)) return true;
      seen.add(item.path);
      cards.push({ path: item.path, title: item.label, kicker: kindLabel(item), visual: item.visual });
      return false;
    }),
  })).filter((group) => group.items.length > 0);

  return (
    <Section id={block.id} heading={title} tone={block.tone ?? (block.source === 'related' ? 'muted' : undefined)} block="links" compact width={cards.length > 0 ? 'wide' : 'page'}>
      <BlockHeader eyebrow={block.eyebrow} title={title} intro={block.intro} />
      {cards.length > 0 ? (
        <ul className="tf-pstrip" data-count={Math.min(cards.length, 4)}>
          {cards.map((card) => (
            <PhotoTile
              key={card.path}
              visual={card.visual}
              href={card.path}
              title={card.title}
              kicker={card.kicker}
              meta={card.text ? <span className="line-clamp-3"><Inline text={card.text} /></span> : undefined}
              sizes="(min-width: 1024px) 21rem, (min-width: 768px) 33vw, 72vw"
            />
          ))}
        </ul>
      ) : null}
      {textItems.length > 0 ? (
        <ul className={cn('tf-ledger grid gap-x-10 md:grid-cols-2 lg:grid-cols-3', cards.length > 0 && 'mt-10')}>
          {textItems.map((item, itemIndex) => (
            <li key={itemIndex} className="border-b border-line">
              <AppLink href={item.href} className="group flex h-full min-h-tap flex-col gap-0.5 py-4">
                <span className="font-semibold text-ink decoration-[1.5px] underline-offset-[0.2em] group-hover:text-link group-hover:underline">{item.label}</span>
                {item.text ? (
                  <span className="text-sm text-ink-muted">
                    <Inline text={item.text} />
                  </span>
                ) : null}
              </AppLink>
            </li>
          ))}
        </ul>
      ) : null}
      {textGroups.length > 0 ? (
        <div className={cn('grid gap-x-10 gap-y-8 md:grid-cols-2', textGroups.length > 2 && 'lg:grid-cols-3', (cards.length > 0 || textItems.length > 0) && 'mt-12')}>
          {textGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="mb-2 font-sans text-sm font-semibold tracking-normal text-ink-subtle">{group.title}</h3>
              <ul className={group.items.length > 6 ? 'grid grid-cols-2 gap-x-6' : 'flex flex-col'}>
                {group.items.map((item) => (
                  <li key={item.path}>
                    <AppLink href={item.path} className="flex min-h-11 items-center py-1.5 font-medium text-ink underline-offset-[0.2em] hover:text-link hover:underline">
                      {item.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      ) : null}
    </Section>
  );
}
