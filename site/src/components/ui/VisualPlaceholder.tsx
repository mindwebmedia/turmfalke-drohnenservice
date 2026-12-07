import { VISUAL_FUNCTIONS, hoehenlinien, type VisualOptions } from './brand-visuals';
import { parseSvg, renderSvgStatic, type SvgNode } from './svg-tree';
import { VISUAL_SLOTS, type PlanHead } from './visual-slots';

/**
 * Marken Visual für Bildplätze ohne Foto (02_design/art-direction.md, Abschnitt 4 und 5).
 * Erzeugt das SVG aus Code, deterministisch je Bildplatz: Funktion und Optionen aus visual-slots.ts,
 * seed ist der Name des Bildplatzes. Keine Datei, keine Anfrage, nur Tokens als Farben.
 *
 * In der Next Hülle läuft das beim Bau auf dem Server (statisches SVG im HTML), in der Vorschau einmal je Bildplatz im Browser.
 */

const cache = new Map<string, SvgNode>();

function svgFor(name: string, tone?: 'hell' | 'nacht'): SvgNode {
  const key = tone ? `${name}|${tone}` : name;
  const hit = cache.get(key);
  if (hit) return hit;
  const slot = VISUAL_SLOTS[name];
  const opts: VisualOptions = { seed: name, ...(slot?.opts ?? {}), ...(tone ? { tone } : {}) };
  const make = slot?.fn ? VISUAL_FUNCTIONS[slot.fn] : undefined;
  const svg = make ? make(opts) : hoehenlinien({ seed: name, labels: false, ...(tone ? { tone } : {}) });
  const tree = parseSvg(svg);
  cache.set(key, tree);
  return tree;
}

/** Plankopf des Marken Visuals eines Bildplatzes. Ohne Eintrag: „Grafik“. */
export function brandPlanHead(name: string): PlanHead {
  const slot = VISUAL_SLOTS[name];
  return { art: slot?.art ?? 'Grafik', motiv: slot?.motiv ?? 'Höhenlinien um einen Punkt', sicht: slot?.sicht ?? 'Grafik' };
}

/** true, wenn der Bildplatz statt eines Bilds eine Kachel mit Initialen zeigt (Porträt fehlt). */
export function initialsFor(name: string): string | undefined {
  const slot = VISUAL_SLOTS[name];
  return slot?.quelle === 'initialen' ? slot.initialen : undefined;
}

interface VisualPlaceholderProps {
  name: string;
  /** Zugänglicher Name. Ohne Angabe: Art und Motiv aus dem Plankopf. */
  label?: string;
  /** true: reiner Schmuck, für Vorleseprogramme verborgen (Abschlussblock). */
  decorative?: boolean;
  /** Ton erzwingen, zum Beispiel nacht auf Fotokacheln (Text auf dunklem Grund). Standard: Ton des Bildplatzes. */
  tone?: 'hell' | 'nacht';
  className?: string;
}

export function VisualPlaceholder({ name, label, decorative = false, tone, className }: VisualPlaceholderProps) {
  const initials = initialsFor(name);
  if (initials) {
    return (
      <div role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : (label ?? 'Porträt folgt')} aria-hidden={decorative || undefined} className="tf-initials absolute inset-0">
        <span aria-hidden="true">{initials}</span>
      </div>
    );
  }
  const head = brandPlanHead(name);
  const props: Record<string, unknown> = {
    className: ['tf-viz absolute inset-0 size-full', className].filter(Boolean).join(' '),
    'data-brand-visual': VISUAL_SLOTS[name]?.fn ?? 'hoehenlinien',
    focusable: 'false',
  };
  if (decorative) {
    props.role = undefined;
    props['aria-label'] = undefined;
    props['aria-hidden'] = 'true';
  } else {
    props['aria-label'] = label ?? `${head.art}: ${head.motiv}`;
  }
  // Inhalt als fertiger SVG Text (renderSvgStatic): weniger Seitendaten und weniger Arbeit beim Hydrieren am Handy.
  return renderSvgStatic(svgFor(name, tone), `v-${name}${tone ? `-${tone}` : ''}-`, props);
}
