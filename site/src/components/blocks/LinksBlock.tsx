import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import { relatedGroups } from '@/content/page-index';
import type { BlockOf, Page, PageIndex } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';

/**
 * Interne Verlinkung.
 * source manual: Liste aus den Inhalten, als Zeilen mit Linie oben.
 * source related: automatische Querverweise Leistung, Branche, Region aus site.config.ts, in Spalten.
 */
export function LinksBlock({ block, page, index }: { block: BlockOf<'links'>; page: Page; index: PageIndex }) {
  const related = block.source === 'related' ? relatedGroups(page.slug, index) : [];
  const items = block.items ?? [];
  if (related.length === 0 && items.length === 0) return null;
  return (
    <Section id={block.id} tone={block.tone ?? (block.source === 'related' ? 'muted' : undefined)} block="links" compact>
      <BlockHeader eyebrow={block.eyebrow} title={block.title ?? (block.source === 'related' ? 'Passend dazu' : undefined)} intro={block.intro} />
      {related.length > 0 ? (
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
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
      {items.length > 0 ? (
        <ul className={related.length > 0 ? 'mt-10 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3' : 'tf-ledger grid gap-x-10 md:grid-cols-2 lg:grid-cols-3'}>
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
    </Section>
  );
}
