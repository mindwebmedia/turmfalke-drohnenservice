/**
 * Mengen im Rechner und in der Anfragestrecke: Stufen des Reglers, Lesen und Schreiben von Zahlen.
 * Rein funktional. Die Grenzen und die Schnellwahl stehen in siteConfig.services[...].calc.quantity.
 */
import type { CalcQuantity } from '@config';

/**
 * Stufen des Reglers. Die Bereiche sind groß (10 bis 20.000 kWp), ein gleichmäßiger Regler wäre unten zu grob.
 * Deshalb wächst die Schrittweite mit der Größe: bis zum Zehnfachen der Grundstufe in Grundstufen,
 * danach je Zehnerpotenz in halben Potenzen (100, 150, 200 ... 1.000, 1.500 ...).
 * Die enthaltene Menge, die Grenze des Einstiegspakets, die Schwelle zum Tagessatz, der Startwert und die Schnellwahl sind immer eine Stufe.
 */
export function buildTicks(quantity: CalcQuantity): number[] {
  const { min, max, step } = quantity;
  const ticks = new Set<number>();
  let value = min;
  let guard = 0;
  while (value < max && guard < 2000) {
    ticks.add(value);
    const decade = 10 ** Math.floor(Math.log10(Math.max(value / step, 1)));
    value = round(value + (decade >= 10 ? (step * decade) / 2 : step));
    guard += 1;
  }
  ticks.add(max);
  for (const extra of [quantity.included, quantity.default, quantity.dayRate?.from, quantity.entry?.upTo, ...(quantity.presets ?? []).map((preset) => preset.value)]) {
    if (extra !== undefined && extra >= min && extra <= max) ticks.add(extra);
  }
  return [...ticks].sort((a, b) => a - b);
}

/** Stufe, die einer Menge am nächsten liegt. */
export function nearestTickIndex(ticks: readonly number[], value: number): number {
  let best = 0;
  for (let index = 1; index < ticks.length; index += 1) {
    if (Math.abs((ticks[index] ?? 0) - value) < Math.abs((ticks[best] ?? 0) - value)) best = index;
  }
  return best;
}

/**
 * Liest eine Zahl in deutscher Schreibweise. Großzügig: „1.500“, „1 500“, „1500“, „2,5“, „2.5“, „300 m²“.
 * undefined, wenn keine Zahl größer als null darin steht.
 */
export function parseQuantity(text: string): number | undefined {
  const cleaned = text.replace(/\s| /g, '').replace(/[^\d.,]/g, '');
  if (cleaned === '') return undefined;
  let normalized: string;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) normalized = cleaned.replace(/\./g, '').replace(',', '.');
  else if (cleaned.includes(',')) normalized = cleaned.replace(/\./g, '').replace(',', '.');
  else normalized = cleaned;
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? round(value) : undefined;
}

/** 1500 wird „1.500“, 2.5 wird „2,5“. */
export function formatQuantity(value: number): string {
  const [int = '0', dec] = String(round(value)).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${dec ? `,${dec}` : ''}`;
}

/** „250 kWp“, mit geschütztem Leerzeichen. */
export function quantityText(value: number, unit: string): string {
  return `${formatQuantity(value)} ${unit}`;
}

/** Eintrag der Schnellwahl, der genau zu dieser Menge gehört. */
export function matchPreset(quantity: CalcQuantity, value: number | undefined): NonNullable<CalcQuantity['presets']>[number] | undefined {
  return value === undefined ? undefined : quantity.presets?.find((preset) => preset.value === value);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
