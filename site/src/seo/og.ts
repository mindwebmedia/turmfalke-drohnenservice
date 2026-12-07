/**
 * Vorschaubilder beim Teilen (Open Graph, Twitter). Erzeugt von scripts/gen-og.ts nach public/og, je indexierbarer Seite
 * ein PNG mit 1200 × 630 px. Rein funktional, ohne Framework.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Dateiname des Vorschaubilds einer Seite: Startseite „startseite.png“, sonst der Slug mit Bindestrich statt Schrägstrich. */
export function ogImageName(slug: string): string {
  return `${slug === '' ? 'startseite' : slug.replace(/\//g, '--')}.png`;
}

/** Pfad relativ zu public/, zum Beispiel „og/leistungen--pv-thermografie.png“. */
export function ogImagePath(slug: string): string {
  return `og/${ogImageName(slug)}`;
}
