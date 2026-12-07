import { ShellImage } from '@shell/image';
import { visualManifest } from '@shell/visuals';
import { cn } from '@/lib/cn';
import { VisualPlaceholder, brandPlanHead, initialsFor } from './VisualPlaceholder';
import { VISUAL_SLOTS, type PlanHead } from './visual-slots';

/**
 * Rahmung eines Bilds (design-system.md 8.16, ruhige Fassung):
 *   plankopf  große Bilder (erster Bildschirm, Blöcke mit Bild, Bildbänder): darunter EINE dezente Zeile, was das Bild ist
 *             („Beispieldarstellung“, „Schematische Darstellung“, „Symbolbild, mit KI erzeugt“). Keine Tabellenleiste.
 *   tag       kleine Bilder in Karten: Kennzeichnung unten links im Bild, auf eigener deckender Fläche
 *   bare      ohne Kennzeichnung, die umgebende Komponente kennzeichnet selbst (Viewer)
 * Bilder stehen ohne Rand, mit großen weichen Ecken (Apple Fassung). Das Bild trägt die Fläche, nicht der Rahmen.
 * Klassen für große Bilder: tf-bleed (am Handy randlos), tf-stage (Bühnenbild, Handy 4 zu 3, Desktop 16 zu 9, Zeile mittig).
 */
export type VisualFrame = 'plankopf' | 'tag' | 'bare';

interface VisualProps {
  /** Name des Bildplatzes aus content/visuals.json. Gesucht wird public/images/<name>.webp. */
  name: string;
  /** Seitenverhältnis als CSS Wert, zum Beispiel "3 / 2". Standard: Verhältnis des Bildplatzes. */
  ratio?: string;
  /** Angabe für responsive Bilder, zum Beispiel "(min-width: 1024px) 50vw, 100vw". */
  sizes?: string;
  /** true für das größte Bild im ersten Bildschirm. */
  priority?: boolean;
  className?: string;
  /** Überschreibt den Alternativtext aus content/visuals.json. */
  alt?: string;
  /** Rahmung, Standard tag. */
  frame?: VisualFrame;
  /** Text der Kennzeichnung im Bild (frame tag). Standard: Art des Bildes. Blöcke setzen hier ihr Feld badge. */
  tag?: string;
  /** Ton des Marken Visuals, solange die Datei fehlt. Standard seit der Fassung Flugmodus: nacht (die Seite ist dunkel). */
  placeholderTone?: 'hell' | 'nacht';
  /** true: das Bild öffnet sich beim Scrollen (data-reveal img, nur mit Skript und ohne reduzierte Bewegung). */
  reveal?: boolean;
}

/** Kurzer Satz, was ein Bild ist. Beispielwerte und Grafiken bekommen ein Wort, Fotos ihre Kennzeichnung aus visuals.json. */
export function captionFor(head: PlanHead): string {
  if (head.art === 'Beispiel') return 'Beispieldarstellung';
  if (head.art === 'Grafik') return 'Schematische Darstellung';
  return head.art;
}

/**
 * Eine dezente Zeile unter dem Bild statt Plankopf mit Feldern. Der Name bleibt für Prüfungen (data-plankopf).
 * Immer figcaption: Wer die Zeile nutzt, setzt sie als direktes Kind in ein figure (Bildunterschrift für Suche und Vorleser).
 */
export function PlanHeadRow({ head, text, className }: { head: PlanHead; text?: string; className?: string }) {
  return (
    <figcaption data-plankopf className={cn('tf-caption', className)}>
      {text ?? captionFor(head)}
    </figcaption>
  );
}

/**
 * Kennzeichnung eines Bildplatzes als kurzer Text für ein Schild im Bild (Fotokacheln, frame tag): die Kennzeichnung aus
 * visuals.json (zum Beispiel „Symbolbild, 3D Rendering“) oder bei Marken Visuals „Beispiel“. Reine Grafiken ohne Zahlen
 * bekommen kein Schild (undefined), Porträts mit Initialen auch nicht.
 */
export function visualTag(name: string): string | undefined {
  const entry = visualManifest[name];
  const hasFile = entry?.src !== undefined && entry.width !== undefined && entry.height !== undefined;
  if (!hasFile && initialsFor(name) !== undefined) return undefined;
  const slot = VISUAL_SLOTS[name];
  const head: PlanHead = hasFile ? (slot?.foto ?? { art: entry.label ?? 'Foto', motiv: entry.alt ?? '', sicht: 'Luftbild' }) : brandPlanHead(name);
  return head.art === 'Grafik' ? undefined : head.art;
}

/**
 * Kurze Kennzeichnung für kleine Flächen (Fotokacheln): eine Zeile, gleiche Aussage.
 *   „Symbolbild, mit KI erzeugt“ → „KI Symbolbild“, „Symbolbild, 3D Rendering“ → „3D Rendering“. Alles andere bleibt.
 * Die ausführliche Fassung steht unter großen Bildern (Bildzeile).
 */
export function shortTag(label: string): string {
  if (/\bKI\b/.test(label)) return 'KI Symbolbild';
  if (/3D Rendering/.test(label)) return '3D Rendering';
  return label;
}

/** true, wenn für den Bildplatz eine Bilddatei vorliegt (sonst steht das Marken Visual). */
export function hasVisualFile(name: string): boolean {
  const entry = visualManifest[name];
  return entry?.src !== undefined && entry.width !== undefined && entry.height !== undefined;
}

/**
 * Bildplatz. Zeigt public/images/<name>.webp, wenn die Datei in der Bildliste steht (erzeugt von `npm run gen`).
 * Sonst erscheint das Marken Visual aus Code. Es gibt nie eine Anfrage nach einer fehlenden Datei.
 * Fotos tragen ihre Kennzeichnung aus content/visuals.json (label, zum Beispiel „Symbolbild, mit KI erzeugt“).
 */
export function Visual({ name, ratio, sizes = '(min-width: 1024px) 50vw, 100vw', priority = false, className, alt, frame = 'tag', tag, placeholderTone, reveal = false }: VisualProps) {
  const entry = visualManifest[name];
  const hasFile = entry?.src !== undefined && entry.width !== undefined && entry.height !== undefined;
  const slot = VISUAL_SLOTS[name];
  const initials = !hasFile && initialsFor(name) !== undefined;
  const head: PlanHead = hasFile
    ? (slot?.foto ?? { art: entry.label ?? 'Foto', motiv: entry.alt ?? '', sicht: 'Luftbild' })
    : brandPlanHead(name);
  // Alternativtext eines Marken Visuals: aus visuals.json nur bei Bildplätzen, die dauerhaft aus Code kommen.
  const brandLabel = alt ?? (slot?.quelle === 'code' && entry?.alt ? entry.alt : undefined);
  // Mit Bildunterschrift ist der Rahmen ein figure (Bild und Zeile gehören zusammen), sonst ein div.
  const Frame = frame === 'plankopf' && !initials ? 'figure' : 'div';
  return (
    <Frame className={cn('tf-frame', frame === 'bare' && 'tf-frame--bare', className)} data-visual={name} data-file={hasFile ? 'true' : 'false'}>
      <div className="tf-frame__media" data-reveal={reveal ? 'img' : undefined} style={{ aspectRatio: ratio ?? entry?.ratio ?? '3 / 2' }}>
        {hasFile ? (
          <ShellImage
            src={entry.src!}
            alt={alt ?? entry.alt ?? ''}
            width={entry.width!}
            height={entry.height!}
            sizes={sizes}
            priority={priority}
            className="tf-photo absolute inset-0 size-full object-cover"
          />
        ) : (
          <VisualPlaceholder name={name} label={brandLabel} tone={placeholderTone ?? 'nacht'} />
        )}
        {frame === 'tag' && !initials && (tag || head.art !== 'Grafik') ? (
          <span data-visual-label className="tf-tag" title={tag ?? head.art}>
            {shortTag(tag ?? head.art)}
          </span>
        ) : null}
      </div>
      {frame === 'plankopf' && !initials ? <PlanHeadRow head={head} text={slot?.caption} /> : null}
    </Frame>
  );
}
