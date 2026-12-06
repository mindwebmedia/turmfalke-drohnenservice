import type { Tone } from '@/content/types';
import { Visual } from './Visual';

/**
 * Bildband: ein breites Bild als ruhige Pause zwischen zwei Abschnitten (Feld band eines Blocks).
 * Steht im Ton des folgenden Blocks direkt über dessen Kopf. Am Handy randlos im Format 4 zu 3, am Desktop 21 zu 9.
 * Darunter eine dezente Zeile, was das Bild ist. Ohne Datei zeigt der Platz das Marken Visual.
 */
export function VisualBand({ name, tone }: { name: string; tone: Tone }) {
  return (
    <div data-band data-tone={tone} className="bg-bg pt-section pb-head">
      <div className="mx-auto max-w-page px-gutter">
        <Visual
          name={name}
          frame="plankopf"
          sizes="(min-width: 1280px) 75rem, 100vw"
          className="tf-bleed tf-band"
        />
      </div>
    </div>
  );
}
