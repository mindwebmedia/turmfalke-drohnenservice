import type { BlockOf } from '@/content/types';
import { Section } from '@/components/layout/Section';
import { headingId } from '@/lib/heading-id';
import { Inline } from '@/components/ui/Inline';

/**
 * Vertrauensleiste (design-system.md 8.14, ruhige Fassung): drei kurze Belege in einer Zeile, jeder mit dem ruhigen Punkt.
 * Ohne Rahmen, ohne Icons, ohne Zusatztext. Mehr als drei Belege in den Inhalten: es stehen die ersten drei.
 * Keine Siegel, Sterne, Logos oder Zahlen.
 */
export function TrustBlock({ block }: { block: BlockOf<'trust'> }) {
  const items = block.items.slice(0, 3);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone ?? 'default'} block="trust" compact label={block.title ? undefined : 'Auf einen Blick'}>
      {block.title ? (
        <h2 id={headingId(block.title)} className="mb-4 text-h3 text-ink">
          <Inline text={block.title} hyphens />
        </h2>
      ) : null}
      <ul className="tf-trust">
        {items.map((item, index) => (
          <li key={index}>
            <span aria-hidden="true" className="tf-dot" />
            <span className="min-w-0">
              <Inline text={item.label} />
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
