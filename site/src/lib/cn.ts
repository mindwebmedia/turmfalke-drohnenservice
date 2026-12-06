/** Fügt Klassennamen zusammen und lässt leere Werte weg. */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
