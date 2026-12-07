import type { ReactNode } from 'react';
import type { Tone } from '@/content/types';
import { cn } from '@/lib/cn';
import { headingId } from '@/lib/heading-id';
import { Inline } from '@/components/ui/Inline';

interface SectionProps {
  id?: string;
  /** Hintergrund des Blocks. Setzt data-tone, die Farben wechseln über tokens.css. */
  tone?: Tone;
  /** page = volle Inhaltsbreite, narrow = Lesebreite, wide = Fotoraster und Bühnen bis 1360 px (Go Live). */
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

/** Rahmen jedes Blocks: Abstand, Breite, Ton. Viel Weißraum, keine Linien zwischen den Blöcken (Apple Fassung). */
export function Section({ id, tone = 'default', width = 'page', compact = false, block, label, heading, className, children }: SectionProps) {
  const labelledBy = heading ? headingId(heading) : undefined;
  return (
    <section
      id={id}
      data-tone={tone}
      data-block={block}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      className={cn('bg-bg text-ink', compact ? 'py-section-sm' : 'py-section', className)}
    >
      <div className={cn('mx-auto w-full px-gutter', width === 'narrow' ? 'max-w-narrow' : width === 'wide' ? 'max-w-wide' : 'max-w-page')}>{children}</div>
    </section>
  );
}

interface BlockHeaderProps {
  eyebrow?: string;
  title?: string;
  intro?: string;
  /** Zentriert (Apple Fassung): für Blöcke, die etwas zeigen (Technik, Kacheln, Preise, Ablauf, Abschluss). */
  center?: boolean;
  className?: string;
}

/**
 * Kopf eines Blocks (design-system.md 8.22, Apple Fassung): kleine Zeile in Ultraviolett, große kurze H2, ein Satz darunter.
 * Links für Blöcke mit Lesetext (Fragen, Text, Formulare), zentriert für Blöcke, die etwas zeigen.
 * Blendet sich beim Scrollen dezent ein (data-reveal, nur ohne reduzierte Bewegung).
 */
export function BlockHeader({ eyebrow, title, intro, center = false, className }: BlockHeaderProps) {
  if (!eyebrow && !title && !intro) return null;
  return (
    <header data-reveal className={cn('mb-head', center ? 'tf-chapter' : 'max-w-[44rem]', className)}>
      {eyebrow ? (
        <p className="mb-3 text-base font-semibold text-brand">
          <Inline text={eyebrow} />
        </p>
      ) : null}
      {title ? (
        <h2 id={headingId(title)} className="text-h2 text-ink">
          <Inline text={title} hyphens />
        </h2>
      ) : null}
      {intro ? (
        <p className={cn('mt-4 text-lead text-ink-muted lg:mt-6', center && 'mx-auto max-w-[42rem]')}>
          <Inline text={intro} />
        </p>
      ) : null}
    </header>
  );
}
