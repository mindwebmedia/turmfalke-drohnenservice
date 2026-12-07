import { siteConfig, SERVICE_IDS } from '@config';
import type { BlockOf } from '@/content/types';
import { Label, Section } from '@/components/layout/Section';
import { headingId } from '@/lib/heading-id';
import { plainText } from '@/content/inline';
import { Inline } from '@/components/ui/Inline';
import { Marquee } from '@/components/ui/Marquee';

/**
 * Vertrauensleiste (Fassung Flugmodus). Keine Siegel, Sterne, Logos oder Zahlen.
 *
 *   strip (Standard)  bis zu drei kurze Belege als Chips mit Punkt, direkt unter dem ersten Bildschirm.
 *   words             Startseite: vollflächiger Abschnitt in Signalgelb. Je Beleg ein Riesenwort (Feld word), das sich beim
 *                     Scrollen von der Kontur zur Fläche füllt, daneben Beleg und Ergänzung aus den Inhalten, dazwischen
 *                     Linien. Darunter das Laufband mit den Leistungen.
 */
export function TrustBlock({ block }: { block: BlockOf<'trust'> }) {
  if (block.layout === 'words') return <TrustWords block={block} />;
  const items = block.items.slice(0, 3);
  return (
    <Section id={block.id} heading={block.title} tone={block.tone ?? 'default'} block="trust" compact label={block.title ? undefined : 'Auf einen Blick'}>
      {block.title ? (
        <h2 id={headingId(block.title)} className="mb-4 text-h3 text-ink">
          <Inline text={block.title} hyphens />
        </h2>
      ) : null}
      <ul className="tf-chips">
        {items.map((item, index) => (
          <li key={index}>
            <span aria-hidden="true" className="tf-label__dot" />
            <span className="min-w-0">
              <Inline text={item.label} />
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TrustWords({ block }: { block: BlockOf<'trust'> }) {
  const items = block.items.slice(0, 3);
  return (
    <>
      <Section id={block.id} heading={block.title} tone={block.tone ?? 'default'} block="trust" label={block.title ? undefined : 'Auf einen Blick'} width="wide">
        {block.title ? (
          <h2 id={headingId(block.title)} className="mb-head text-h2 text-ink">
            <Inline text={block.title} hyphens />
          </h2>
        ) : (
          <Label text="Auf einen Blick" className="mb-8 lg:mb-10" />
        )}
        <ul>
          {items.map((item, index) => {
            const word = item.word ? plainText(item.word) : undefined;
            return (
              <li key={index} className="tf-words__row" data-fx="view">
                {word ? (
                  <p className="tf-words__word" data-text={word} data-long={word.length > 8 ? '' : undefined}>
                    {word}
                  </p>
                ) : null}
                <div className="tf-words__text">
                  <p className="font-display text-[1.625rem] leading-[1.05] font-heading tracking-tight text-ink lg:text-[1.875rem]">
                    <Inline text={item.label} />
                  </p>
                  {item.text ? (
                    <p className="mt-2 text-lg text-ink-muted">
                      <Inline text={item.text} />
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Section>
      <Marquee label="Leistungen" items={SERVICE_IDS.map((id) => siteConfig.services[id].label)} />
    </>
  );
}
