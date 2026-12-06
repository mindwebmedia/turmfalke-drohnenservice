/**
 * Schalter der Punktwolke an einer Stelle (RESEARCH.md T1 bis T4, 02_design/design-system.md 8.21).
 *
 *   load         „click“: erst das Standbild, die 3D Szene lädt nach Klick auf „Punktwolke laden“ (Wunsch Design 8.21).
 *                „near“: lädt, sobald der Block in die Nähe des sichtbaren Bereichs kommt.
 *   autoRotate   Drehung von selbst. Design 8.21: keine. Bei „prefers-reduced-motion“ immer aus.
 *   reveal       einmaliger Aufbau der Punkte nach dem Laden (Antwort auf den Klick), 1,2 s. Bei weniger Bewegung aus.
 *   pixelRatio   Obergrenze der Pixeldichte. Handys haben bis zu dreifache Dichte, also neunfache Arbeit (T1).
 *   points       Punktzahl je Szene.
 */
export const POINTCLOUD = {
  load: 'click' as 'click' | 'near',
  autoRotate: false,
  reveal: true,
  revealMs: 1200,
  modeMs: 450,
  pixelRatio: { compact: 1.5, wide: 2 },
  points: { compact: 60_000, wide: 110_000 },
} as const;

/** Unter dieser Breite oder mit grobem Zeiger gilt das Gerät als Handy. */
export const COMPACT_QUERY = '(max-width: 47.99rem), (pointer: coarse)';

/** Ansichten der Punktwolke. Foto: Farben der Oberflächen. Wärme: berechnete Temperatur. Höhe: Höhe über dem tiefsten Punkt. */
export const VIEW_MODES = [
  { id: 'foto', label: 'Foto' },
  { id: 'waerme', label: 'Wärme' },
  { id: 'hoehe', label: 'Höhe' },
] as const;
export type ViewMode = (typeof VIEW_MODES)[number]['id'];

/** Fester Wortlaut der Kennzeichnung im Bild. */
export const POINTCLOUD_LABEL = 'Demo, berechnete Szene';
export const THERMAL_LABEL = 'Beispieldarstellung';

/** Motiv je Szene, für Plankopf und Beschreibung. Die Szenen selbst stehen in scenes.ts (nachgeladen). */
export const SCENE_MOTIV: Readonly<Record<string, string>> = {
  halle: 'Gewerbehalle mit Hof',
  wohnhaus: 'Wohnhaus mit PV Anlage',
  gelaende: 'Baugelände mit Erdhaufen',
  neubau: 'Baulücke mit geplantem Neubau',
  dach: 'Dach eines Mehrfamilienhauses',
};
