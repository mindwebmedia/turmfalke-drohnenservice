import { AppLink } from '@shell/link';
import { plainText } from '@/content/inline';
import type { BlockOf } from '@/content/types';
import { Section } from '@/components/layout/Section';
import { ContentNodes } from '@/components/ui/ContentNodes';
import { Inline } from '@/components/ui/Inline';
import { formatDate } from './shared';

/**
 * Ratgeber: Kurzantwort am Anfang, Inhaltsverzeichnis, Abschnitte, Quellenliste.
 * Am Desktop steht das Inhaltsverzeichnis rechts neben dem Text und läuft mit. Text in Lesebreite.
 */
export function ArticleBodyBlock({ block }: { block: BlockOf<'articleBody'> }) {
  const sections = block.sections.map((section, index) => ({ ...section, anchor: section.id ?? `abschnitt-${index + 1}` }));
  const toc = block.toc !== false && sections.length > 1;
  return (
    <Section id={block.id} tone={block.tone} block="articleBody" compact label="Ratgeber">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,40rem)_minmax(0,16rem)] lg:justify-between lg:gap-16">
        <article className="flex min-w-0 flex-col gap-10 lg:row-start-1">
          <aside aria-label={plainText(block.summary.title ?? 'Kurz gesagt')} className="tf-soft rounded-xl p-6 sm:p-8">
            <p className="mb-1.5 flex items-center gap-2.5 text-sm font-semibold text-brand">
              <span aria-hidden="true" className="tf-dot" />
              <Inline text={block.summary.title ?? 'Kurz gesagt'} />
            </p>
            <p className="text-lg text-ink lg:text-xl lg:leading-normal">
              <Inline text={block.summary.text} />
            </p>
          </aside>

          {toc ? (
            <nav aria-label="Inhalt" className="lg:hidden">
              <p className="mb-1 text-sm font-semibold text-ink-subtle">Inhalt</p>
              <TocList sections={sections} />
            </nav>
          ) : null}

          {sections.map((section) => (
            <section key={section.anchor} id={section.anchor} aria-labelledby={`${section.anchor}-titel`} className="flex flex-col gap-5">
              <h2 id={`${section.anchor}-titel`} className="text-[clamp(1.875rem,1.35rem+1.9vw,2.75rem)] leading-[1.06] text-ink">
                <Inline text={section.title} hyphens />
              </h2>
              <ContentNodes nodes={section.content} className="text-lg" tableCaption={section.title} />
            </section>
          ))}

          {block.sources && block.sources.length > 0 ? (
            <section aria-labelledby="quellen-titel" className="border-t border-line pt-6">
              <h2 id="quellen-titel" className="mb-3 text-h3 text-ink">Quellen zu diesem Ratgeber</h2>
              <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-ink-muted marker:text-ink-subtle">
                {block.sources.map((source, index) => (
                  <li key={index}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="link break-words">
                      <Inline text={source.label} />
                    </a>
                    {source.publisher ? (
                      <>
                        , <Inline text={source.publisher} />
                      </>
                    ) : null}
                    {source.accessed ? `, abgerufen am ${formatDate(source.accessed)}` : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>
        {toc ? (
          <nav aria-label="Inhalt des Artikels" className="hidden lg:sticky lg:top-[calc(var(--ds-header-h)+2rem)] lg:row-start-1 lg:block">
            <p className="mb-1 text-sm font-semibold text-ink-subtle">Inhalt</p>
            <TocList sections={sections} />
          </nav>
        ) : null}
      </div>
    </Section>
  );
}

function TocList({ sections }: { sections: { anchor: string; title: string }[] }) {
  return (
    <ol className="tf-ledger flex flex-col">
      {sections.map((section, index) => (
        <li key={section.anchor} className="border-b border-line">
          <AppLink href={`#${section.anchor}`} className="flex min-h-11 w-full items-baseline gap-3 py-2.5 text-left text-base leading-snug text-ink underline-offset-[0.2em] hover:text-link hover:underline">
            <span aria-hidden="true" className="tf-num w-5 shrink-0 font-display font-bold text-brand">
              {index + 1}
            </span>
            {plainText(section.title)}
          </AppLink>
        </li>
      ))}
    </ol>
  );
}
