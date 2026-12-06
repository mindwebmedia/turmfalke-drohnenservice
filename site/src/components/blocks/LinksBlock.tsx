import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import { relatedGroups, relatedTitle } from '@/content/page-index';
import type { BlockOf, Page, PageIndex } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { cn } from '@/lib/cn';

/**
 * Interne Verlinkung.
 * source manual: Liste aus den Inhalten, als Zeilen mit Linie oben.
 * source related: automatische Querverweise Leistung, Branche, Region aus site.config.ts, in Spalten.
 * Ratgeber zeigen unter ihrer Liste zusätzlich passende Leistungen und weitere Ratgeber (Hub und Spoke).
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
  return (
    <Section id={block.id} heading={title} tone={block.tone ?? (block.source === 'related' ? 'muted' : undefined)} block="links" compact>
      <BlockHeader eyebrow={block.eyebrow} title={title} intro={block.intro} />
      {items.length > 0 ? (
        <ul className="tf-ledger grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="border-b border-line">
              <AppLink href={resolveHref(item.href)} className="group flex h-full min-h-tap flex-col gap-0.5 py-4">
                <span className="font-semibold text-ink decoration-[1.5px] underline-offset-[0.2em] group-hover:text-link group-hover:underline">{plainText(item.label)}</span>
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
      {related.length > 0 ? (
        <div className={cn('grid gap-x-10 gap-y-8 md:grid-cols-2', related.length > 2 && 'lg:grid-cols-3', items.length > 0 && 'mt-10')}>
          {related.map((group) => (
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
