import type { BlockOf } from '@/content/types';
import { Section } from '@/components/layout/Section';
import { ContentNodes } from '@/components/ui/ContentNodes';
import { Inline } from '@/components/ui/Inline';
import { formatDate } from './shared';

/** Rechtstext für Impressum und Datenschutz, linksbündig in Lesebreite. */
export function LegalTextBlock({ block }: { block: BlockOf<'legalText'> }) {
  return (
    <Section id={block.id} tone={block.tone} block="legalText" compact>
      <div className="flex max-w-[44rem] flex-col gap-10">
        {block.sections.map((section, index) => (
          <section key={index} className="flex flex-col gap-4 border-t border-line pt-6">
            <h2 className="text-h3 text-ink">
              <Inline text={section.title} hyphens />
            </h2>
            <ContentNodes nodes={section.content} />
          </section>
        ))}
        {block.updatedAt ? <p className="text-sm text-ink-subtle">Stand: {formatDate(block.updatedAt)}</p> : null}
      </div>
    </Section>
  );
}
