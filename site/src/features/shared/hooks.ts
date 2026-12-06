'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

/** Liefert einen Wert erst, wenn er sich eine Weile nicht geändert hat. Für Ansagen und Messpunkte beim Ziehen am Regler. */
export function useDebounced<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** true unter 768 px Breite. Die Anfragestrecke zeigt dann eine Frage je Bildschirm. */
export function useCompactLayout(): boolean {
  return useMediaQuery('(max-width: 47.99rem)');
}

/** true, wenn der Besucher weniger Bewegung wünscht. */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
