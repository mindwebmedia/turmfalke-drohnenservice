import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { plainText } from '@/content/inline';

/**
 * Kacheln im Bento Raster (Apple Fassung): große Zahl, kurze Beschriftung, ein Satz Bedeutung.
 * Desktop vier Spalten, Handy zwei. Die Breite jeder Kachel folgt einem festen Muster, damit jede Reihe voll ist.
 * Lange Werte (Text statt Zahl) stehen am Handy über die ganze Breite und etwas kleiner. Keine Linien, nur Flächen.
 */

/** Spalten je Kachel im Raster mit vier Spalten. Jede Reihe ergibt 4. */
const PATTERNS: Record<number, number[]> = {
  1: [4],
  2: [2, 2],
  3: [2, 1, 1],
  4: [1, 1, 1, 1],
  5: [2, 1, 1, 2, 2],
  6: [2, 1, 1, 1, 1, 2],
  7: [2, 1, 1, 1, 1, 2, 4],
  8: [2, 1, 1, 1, 1, 2, 2, 2],
};

export function bentoSpans(count: number): number[] {
  if (count <= 8) return PATTERNS[count] ?? [];
  return [...PATTERNS[8]!, ...bentoSpans(count - 8)];
}

/**
 * Halbe Kacheln am Handy: nur kurze Zahlen (höchstens 8 Zeichen, zum Beispiel „±2 °C“, „IP55“), immer paarweise.
 * Bleibt eine übrig, steht die letzte über die ganze Breite (keine Lücke im Raster).
 */
export function mobileHalves(values: readonly string[], _spans: readonly number[]): boolean[] {
  const half = values.map((value) => plainText(value).length <= 8);
  const count = half.filter(Boolean).length;
  if (count % 2 === 1) half[half.lastIndexOf(true)] = false;
  return half;
}

/** Größe der Zahl nach Länge des Werts und Breite der Kachel: kurze Zahlen groß, Text kleiner. */
function valueSize(value: string, span: number): 'xl' | 'lg' | 'md' {
  const length = plainText(value).length;
  if (length <= 7 || (span >= 2 && length <= 18)) return 'xl';
  if (length <= 18) return 'lg';
  return 'md';
}

/**
 * Gruppe aus Aussagen statt Zahlen (zum Beispiel „Schäden am Dach sehen, ohne Gerüst“): jeder Wert ist ein kurzer Satz.
 * Solche Gruppen stehen in zwei gleich breiten Spalten, die Aussage in großer Schrift (Größe txt), ohne Zählanimation.
 */
export function isTextGroup(values: readonly string[]): boolean {
  return values.length > 0 && values.every((value) => plainText(value).length > 18);
}

/** Spalten für eine Gruppe aus Aussagen: je zwei von vier, eine einzelne letzte Kachel über die ganze Breite. */
export function textSpans(count: number): number[] {
  return Array.from({ length: count }, (_, index) => (count % 2 === 1 && index === count - 1 ? 4 : 2));
}

export function Bento({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl data-reveal="stagger" className={cn('tf-bento', className)}>
      {children}
    </dl>
  );
}

interface TileProps {
  span: number;
  /** true: am Handy eine halbe Kachel (siehe mobileHalves). Sonst über die ganze Breite. */
  half?: boolean;
  label: ReactNode;
  /** true: Beschriftung unter der Zahl (Kennzahlen). Sonst als kleine Zeile darüber (Technikdaten). */
  labelBelow?: boolean;
  value: string;
  renderValue: ReactNode;
  note?: ReactNode;
  foot?: ReactNode;
  /** true: der Wert ist eine Aussage in Worten (siehe isTextGroup). */
  text?: boolean;
}

export function BentoTile({ span, half = false, label, labelBelow = false, value, renderValue, note, foot, text = false }: TileProps) {
  const size = text ? 'txt' : valueSize(value, span);
  return (
    <div className="tf-tile" data-span={span} data-size={size} data-mobile={half ? 'half' : 'full'} data-label-below={labelBelow || undefined}>
      <dt className="tf-tile__label">{label}</dt>
      <dd className="tf-tile__value" data-count={text ? undefined : true}>
        {renderValue}
      </dd>
      {note ? <dd className="tf-tile__note">{note}</dd> : null}
      {foot ? <dd className="tf-tile__foot">{foot}</dd> : null}
    </div>
  );
}
