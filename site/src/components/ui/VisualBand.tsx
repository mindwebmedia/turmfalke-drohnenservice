import type { Surface } from '@/components/layout/Section';
import { Visual } from './Visual';

/**
 * Bildband: ein breites Bild als ruhige Pause zwischen zwei Abschnitten (Feld band eines Blocks).
 * Steht im Ton des folgenden Blocks direkt über dessen Kopf. Am Handy randlos im Format 4 zu 3, am Desktop 21 zu 9,
 * so breit wie das Bühnenbild im ersten Bildschirm (bis 1360 px, Go Live).
 * Darunter eine dezente Zeile, was das Bild ist. Ohne Datei zeigt der Platz das Marken Visual.
 * Flugmodus: Eckwinkel wie im Sucher, das Bild wandert beim Scrollen leicht gegen die Seite (Parallaxe über --p).
 */
export function VisualBand({ name, tone }: { name: string; tone: Surface }) {
  return (
    <div data-band data-fx="view" data-tone={tone} className="bg-bg pt-section pb-head">
      <div className="mx-auto max-w-wide px-gutter">
        <Visual name={name} frame="plankopf" sizes="(min-width: 1360px) 85rem, 100vw" className="tf-bleed tf-band tf-finder" placeholderTone="nacht" />
      </div>
    </div>
  );
}
