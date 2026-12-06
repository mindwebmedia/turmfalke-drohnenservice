import { plainText } from '@/content/inline';

/**
 * Stabile id einer Überschrift aus ihrem Text, zum Beispiel „Was kostet eine PV Thermografie?“ wird
 * „titel-was-kostet-eine-pv-thermografie“. Section setzt damit aria-labelledby, BlockHeader dieselbe id an die H2.
 * So hat jeder Abschnitt im main einen Namen (Bereiche für Vorleseprogramme, Gliederung für Suchmaschinen).
 * Rein funktional, ohne React.
 */
export function headingId(text: string, prefix = 'titel'): string {
  const slug = plainText(text)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/, '');
  return `${prefix}-${slug || 'abschnitt'}`;
}
