import type { ReactNode } from 'react';
import { AppLink } from '@shell/link';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';
import { Inline } from './Inline';
import { Visual, hasVisualFile, shortTag, visualTag } from './Visual';

/**
 * Fotokachel (Go Live, 07.12.2026, Joel „mehr Apple like, viele schöne Bilder“).
 *
 * Das Bild füllt die ganze Kachel, Titel und eine kurze Zeile stehen unten links auf dem Bild. Die Schrift liegt auf einem
 * Schutzverlauf in Nachtviolett (--ds-scrim-*), der unter dem Text mindestens 72 % deckt: Weiß bleibt auch über hellen Fotos
 * lesbar (AA). Die Kennzeichnung des Bildes („Symbolbild, 3D Rendering“, „Beispiel“) steht als kleines Glasschild oben links.
 * Fehlt die Datei, steht das Marken Visual aus Code (nie ein leerer Kasten).
 *
 * Die ganze Kachel ist ein Link: der Link sitzt im Titel und spannt sich über die Kachel (tf-cardlink).
 * Größe und Lage im Raster setzt die Liste über data-cols und data-rows (photoGrid unten), die Kachel selbst ist neutral.
 */
export interface PhotoTileProps {
  visual?: string;
  href?: string;
  title: string;
  /** Kleine Zeile über dem Titel, zum Beispiel „Branche“ oder „Ratgeber“ in gemischten Listen. */
  kicker?: string;
  /** Ergebnis für den Kunden in einer kurzen Zeile direkt unter dem Titel, zum Beispiel „Schäden am Dach sehen, ohne Gerüst“. */
  sub?: string;
  /** Zeile unter dem Titel, zum Beispiel „ab 590 €“ oder ein Kurztext. */
  meta?: ReactNode;
  /** Link Zeile „Mehr erfahren ›“ unter dem Titel (für Kacheln mit Text statt Preis). */
  more?: string;
  /** Spalten und Reihen im Raster (Desktop), dazu die Lage am Handy. */
  cols?: number;
  rows?: number;
  mobileCols?: number;
  mobileRows?: number;
  /** Große Kachel: größerer Titel. */
  large?: boolean;
  sizes?: string;
  className?: string;
  /** Element der Kachel. li in Listen (Standard), div sonst. */
  as?: 'li' | 'div';
}

export function PhotoTile({ visual, href, title, kicker, sub, meta, more, cols = 1, rows = 1, mobileCols = 1, mobileRows = 1, large = false, sizes, className, as = 'li' }: PhotoTileProps) {
  const Tag = as;
  const tag = visual ? visualTag(visual) : undefined;
  const photo = visual ? hasVisualFile(visual) : false;
  return (
    <Tag
      className={cn('tf-ptile tf-card group', className)}
      data-cols={cols}
      data-rows={rows}
      data-mcols={mobileCols}
      data-mrows={mobileRows}
      data-photo={photo ? 'true' : 'false'}
      data-large={large || undefined}
    >
      {visual ? (
        <Visual name={visual} frame="bare" ratio="auto" sizes={sizes ?? (large ? '(min-width: 1024px) 42rem, 100vw' : '(min-width: 1024px) 21rem, 50vw')} className="tf-ptile__media" placeholderTone="nacht" />
      ) : (
        <div aria-hidden="true" className="tf-ptile__media tf-ptile__fill" />
      )}
      {tag ? (
        <span data-visual-label className="tf-ptile__tag" title={tag}>
          {shortTag(tag)}
        </span>
      ) : null}
      {href ? (
        <span aria-hidden="true" className="tf-ptile__go">
          <Icon name="arrow-up-right" size={20} stroke={2.25} />
        </span>
      ) : null}
      <div className="tf-ptile__body">
        {kicker ? <p className="tf-ptile__kicker">{kicker}</p> : null}
        <h3 className={cn('tf-ptile__title', large ? 'text-tile-lg' : 'text-tile')}>
          {href ? (
            <AppLink href={href} className="tf-cardlink">
              <Inline text={title} hyphens />
            </AppLink>
          ) : (
            <Inline text={title} hyphens />
          )}
        </h3>
        {sub ? <p className="tf-ptile__sub">{sub}</p> : null}
        {meta ? <div className="tf-ptile__meta">{meta}</div> : null}
        {more && href ? (
          <p aria-hidden="true" className="tf-ptile__more">
            <span>{more}</span>
            <Icon name="arrow-right" size={18} stroke={2.25} />
          </p>
        ) : null}
      </div>
    </Tag>
  );
}

export interface GridCell {
  cols: number;
  rows: number;
  mobileCols: number;
  mobileRows: number;
  large: boolean;
}

/**
 * Lage jeder Kachel im Fotoraster: Desktop vier Spalten, Handy zwei. Jede Reihe ist voll, die erste Kachel ist groß.
 *   1  eine breite Kachel
 *   2  zwei große
 *   3  groß, daneben zwei breite
 *   4  groß, eine breite, zwei kleine
 *   5  groß, vier kleine
 *   6  groß, vier kleine, eine breite Kachel über die ganze Reihe
 *   7  groß, vier kleine, zwei breite
 *   8  groß, vier kleine, zwei kleine, eine breite
 *   9  groß, vier kleine, vier kleine
 *   10 groß, vier kleine, zwei kleine, groß, zwei kleine (zwei Blöcke, gespiegelt)
 * Mehr als zehn: die Muster wiederholen sich. Am Handy: große Kacheln über beide Spalten, sonst halbe. Bleibt eine halbe
 * Kachel allein in ihrer Reihe, steht sie über die ganze Breite.
 */
const DESKTOP: Record<number, [number, number][]> = {
  1: [[4, 2]],
  2: [[2, 2], [2, 2]],
  3: [[2, 2], [2, 1], [2, 1]],
  4: [[2, 2], [2, 1], [1, 1], [1, 1]],
  5: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1]],
  6: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1], [4, 1]],
  7: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1], [2, 1], [2, 1]],
  8: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [2, 1]],
  9: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1]],
  10: [[2, 2], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [2, 2], [1, 1], [1, 1]],
};

export function photoGrid(count: number): GridCell[] {
  const desktop: [number, number][] = [];
  let left = count;
  while (left > 0) {
    const chunk = Math.min(left, 10);
    desktop.push(...(DESKTOP[chunk] ?? []));
    left -= chunk;
  }
  const cells: GridCell[] = desktop.map(([cols, rows]) => {
    const large = cols >= 2 && rows >= 2;
    return { cols, rows, mobileCols: large || cols >= 4 ? 2 : 1, mobileRows: large ? 2 : 1, large };
  });
  // Am Handy: halbe Kacheln paarweise. Eine halbe Kachel, die allein in ihrer Reihe stünde, wird breit.
  let open = 0;
  cells.forEach((cell, position) => {
    if (cell.mobileCols === 2) {
      if (open === 1) {
        const previous = cells[position - 1];
        if (previous) previous.mobileCols = 2;
      }
      open = 0;
      return;
    }
    open = open === 1 ? 0 : 1;
  });
  if (open === 1) {
    const last = cells[cells.length - 1];
    if (last) last.mobileCols = 2;
  }
  return cells;
}
