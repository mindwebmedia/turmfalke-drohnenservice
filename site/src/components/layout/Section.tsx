import type { ReactNode } from 'react';
import type { Tone } from '@/content/types';
import { cn } from '@/lib/cn';
import { headingId } from '@/lib/heading-id';
import { Inline } from '@/components/ui/Inline';

/** Ton einer Fläche: die drei Töne der Inhalte, dazu Signalgelb (vergibt nur die Gestaltung, nie die Inhalte). */
export type Surface = Tone | 'signal';

interface SectionProps {
  id?: string;
  /** Hintergrund des Blocks. Setzt data-tone, die Farben wechseln über tokens.css. */
  tone?: Surface;
  /** page = volle Inhaltsbreite, narrow = Lesebreite, wide = Fotoraster und Bühnen bis 1440 px. */
  width?: 'page' | 'narrow' | 'wide';
  /** Weniger Abstand oben und unten. */
  compact?: boolean;
  /** Name des Blocks, zum Beispiel "faq". Für Tests und Gestaltung (data-block). */
  block?: string;
  /** Name des Abschnitts ohne sichtbare Überschrift (aria-label). Nur, wenn es keine Überschrift gibt. */
  label?: string;
  /**
   * Text der Überschrift des Abschnitts (meist block.title). Daraus entsteht aria-labelledby auf die H2 mit derselben id
   * (headingId). BlockHeader setzt die id selbst, eigene Überschriften setzen id={headingId(title)}.
   */
  heading?: string;
  className?: string;
  children: ReactNode;
}

/** Rahmen jedes Blocks: Abstand, Breite, Ton (Flugmodus: dunkel, dazu einzelne Abschnitte hell oder in Signalgelb). */
export function Section({ id, tone = 'default', width = 'page', compact = false, block, label, heading, className, children }: SectionProps) {
  const labelledBy = heading ? headingId(heading) : undefined;
  return (
    <section
      id={id}
      data-tone={tone}
      data-block={block}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      className={cn('tf-section relative bg-bg text-ink', compact ? 'py-section-sm' : 'py-section', className)}
    >
      <div className={cn('relative mx-auto w-full px-gutter', width === 'narrow' ? 'max-w-narrow' : width === 'wide' ? 'max-w-wide' : 'max-w-page')}>{children}</div>
    </section>
  );
}

/** Etikett: ein Punkt in der Signalfarbe, dahinter ein kurzes Wort. Steht über Kapiteln und im ersten Bildschirm. */
export function Label({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn('tf-label', className)}>
      <span aria-hidden="true" className="tf-label__dot" />
      <span>
        <Inline text={text} />
      </span>
    </p>
  );
}

interface BlockHeaderProps {
  eyebrow?: string;
  /** Etikett der Gestaltung, wenn die Inhalte kein eigenes nennen (ein Wort, zum Beispiel „Ablauf“). */
  label?: string;
  title?: string;
  intro?: string;
  /** Breiter Kapitelkopf über die ganze Zeile: H2 links, Satz rechts daneben. Für Blöcke, die etwas zeigen. */
  center?: boolean;
  className?: string;
}

/**
 * Kopf eines Blocks (Flugmodus): kleines Etikett mit Punkt, große H2 linksbündig, ein Satz. Breite Kapitel (center) setzen
 * den Satz am Desktop rechts neben die H2, schmale Spalten stapeln. Die H2 steigt beim Scrollen zeilenweise hinter einer
 * Maske hervor (data-reveal="lines", nur mit Skript und ohne reduzierte Bewegung, sonst steht sie einfach da).
 */
export function BlockHeader({ eyebrow, label, title, intro, center = false, className }: BlockHeaderProps) {
  if (!eyebrow && !title && !intro) return null;
  // Sagt die Überschrift schon dasselbe wie die Überzeile (zum Beispiel „Leistungen“), entfällt die Überzeile.
  const base = eyebrow ?? label;
  const tag = base && title && base.trim().toLowerCase() === title.trim().toLowerCase() ? undefined : base;
  return (
    <header className={cn('tf-head mb-head', center ? 'tf-head--wide' : 'max-w-[46rem]', className)}>
      <div className="min-w-0">
        {tag ? <Label text={tag} className="mb-4 lg:mb-6" /> : null}
        {title ? (
          <h2 id={headingId(title)} data-reveal="lines" className={cn('text-ink', center ? 'text-h2' : 'tf-h2-col')}>
            <Inline text={title} hyphens />
          </h2>
        ) : null}
      </div>
      {intro ? (
        <p data-reveal className={cn('text-lead text-ink-muted', center ? 'tf-head__intro' : 'mt-5 lg:mt-6')}>
          <Inline text={intro} />
        </p>
      ) : null}
    </header>
  );
}
