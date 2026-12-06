/**
 * localStorage nur für Komfort und immer abgesichert.
 * In der Vorschau und im privaten Modus kann der Zugriff scheitern. Dann passiert einfach nichts.
 */
export function readStored(key: string): string | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
  } catch {
    // Speicher nicht verfügbar. Die Auswahl gilt dann nur bis zum Neuladen.
  }
}
