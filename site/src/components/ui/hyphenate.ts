/**
 * Weiche Trennstellen in langen Wörtern von Überschriften und Kartentiteln (design-system.md 4.4).
 * Ein Wort bricht nur an seiner Fuge und nur, wenn es sonst überliefe (U+00AD, der Browser setzt dann den Strich).
 * Der Text der Inhalte bleibt unverändert, die Stellen setzt nur die Ausgabe.
 */
const SHY = '­';

const BREAKS: readonly [string, string][] = [
  ['Baustellen', 'dokumentation'],
  ['Baustellen', 'überwachung'],
  ['Wildschaden', 'dokumentation'],
  ['Gebäude', 'thermografie'],
  ['Industrie', 'inspektion'],
  ['Fassaden', 'inspektion'],
  ['Dach', 'inspektion'],
  ['Drohnen', 'vermessung'],
  ['Drohnen', 'service'],
  ['Volumen', 'berechnung'],
  ['Bau', 'dokumentation'],
  ['Photovoltaik', 'anlage'],
  ['Immobilien', 'wirtschaft'],
  ['Jagd', 'genossenschaft'],
  ['Haus', 'verwaltung'],
  ['Sachverständigen', 'gutachten'],
  ['Fernpiloten', 'zeugnis'],
  ['Prioritäten', 'liste'],
  ['Wärmebild', 'kamera'],
  ['Kaisers', 'lautern'],
  ['Land', 'wirtschaft'],
  ['Luft', 'aufnahmen'],
  ['Einsatz', 'gebiet'],
  ['Thermo', 'grafie'],
];

const PATTERN = new RegExp(BREAKS.map(([a, b]) => `${a}(?=${b})`).join('|'), 'g');

/** Text mit weichen Trennstellen an den Fugen aus der Liste. */
export function hyphenate(text: string): string {
  return text.replace(PATTERN, (match) => `${match}${SHY}`);
}
