import { cn } from '@/lib/cn';

/**
 * Laufband (Flugmodus): eine Zeile mit kurzen Wörtern, die langsam nach links zieht. Reines CSS, kein Skript.
 * Das Band hält an, solange der Zeiger darauf liegt oder es den Fokus hat (es ist dafür mit der Tastatur erreichbar).
 * Die erste Liste ist der Inhalt, die zweite eine Kopie für den nahtlosen Lauf (aria-hidden).
 * Mit prefers-reduced-motion steht das Band still und lässt sich seitlich schieben.
 */
export function Marquee({ items, label, className }: { items: readonly string[]; label: string; className?: string }) {
  if (items.length === 0) return null;
  return (
    <div className={cn('tf-marquee', className)} role="group" aria-label={`${label}. Laufband, hält an bei Zeigen oder Fokus.`} tabIndex={0} data-marquee>
      <ul className="tf-marquee__track">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <ul className="tf-marquee__track" aria-hidden="true">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
