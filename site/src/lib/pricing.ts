/**
 * Preislogik. Rein funktional, ohne Framework. Daten kommen aus site.config.ts.
 *
 * Schnittstelle für den Interaktiv Agenten:
 *   estimate({ service, variant, quantity, options, travelZone }) liefert einen Richtpreis (netto)
 *   mit Positionen. Brutto: toGross(). Anzeige: formatEuro().
 */
import { siteConfig, type PriceId, type PriceItem, type PriceUnit, type ServiceId, type CalcModel } from '@config';

export type PriceMode = 'netto' | 'brutto';

/** Art des Ergebnisses. festpreis: steht fest. richtpreis: „ab“ oder Vorschlag. tagessatz: je Einsatztag. kostenlos: 0 €. */
export type EstimateKind = 'festpreis' | 'richtpreis' | 'tagessatz' | 'kostenlos';

export interface EstimateInput {
  service: ServiceId;
  /** id aus calc.variants, zum Beispiel „14-taegig“. */
  variant?: string;
  /** Menge in der Einheit von calc.quantity (kWp, m², Hektar). */
  quantity?: number;
  /** ids aus calc.options, zum Beispiel ["waermebild"]. */
  options?: readonly string[];
  /** id aus siteConfig.area.travel, zum Beispiel „zone-2“. */
  travelZone?: string;
}

export interface EstimateLine {
  label: string;
  /** Nettobetrag der Position in Euro. */
  amount: number;
  priceId?: PriceId;
}

export interface Estimate {
  service: ServiceId;
  kind: EstimateKind;
  /** Summe netto in Euro. Bei tagessatz: Preis je Einsatztag. */
  net: number;
  unit: PriceUnit;
  /** true: Anzeige mit „ab“. */
  from: boolean;
  /** true: mindestens ein Vorschlagspreis (Stern im Briefing) steckt im Ergebnis. */
  proposed: boolean;
  lines: EstimateLine[];
  notes: string[];
}

export function getPrice(id: PriceId): PriceItem {
  return siteConfig.prices[id];
}

export function isPriceId(value: string): value is PriceId {
  return Object.prototype.hasOwnProperty.call(siteConfig.prices, value);
}

export function isServiceId(value: string): value is ServiceId {
  return Object.prototype.hasOwnProperty.call(siteConfig.services, value);
}

export function getCalcModel(service: ServiceId): CalcModel {
  return siteConfig.services[service].calc;
}

/** Brutto aus Netto, auf Cent gerundet. */
export function toGross(net: number): number {
  return Math.round(net * (1 + siteConfig.vatRate) * 100) / 100;
}

export function amountFor(net: number, mode: PriceMode): number {
  return mode === 'brutto' ? toGross(net) : net;
}

/** 690 wird „690 €“, 821.1 wird „821,10 €“, 2500 wird „2.500 €“. Mit geschütztem Leerzeichen vor dem Eurozeichen. */
export function formatEuro(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const whole = Number.isInteger(rounded);
  const [int = '0', dec] = rounded.toFixed(whole ? 0 : 2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${grouped}${dec ? `,${dec}` : ''} €`;
}

/** Text hinter dem Preis. Leer bei einmaligen Preisen. */
export function unitLabel(unit: PriceUnit): string {
  switch (unit) {
    case 'monat':
      return 'im Monat';
    case 'einsatztag':
      return 'je Einsatztag';
    case 'kwp':
      return 'je kWp';
    case 'm2':
      return 'je m²';
    case 'hektar':
      return 'je Hektar';
    default:
      return '';
  }
}

export function vatLabel(mode: PriceMode): string {
  return mode === 'brutto' ? 'inkl. USt.' : 'zzgl. USt.';
}

/** Reiner Text für Titel, Beschreibung und strukturierte Daten: immer netto, nur der Betrag. */
export function priceText(id: PriceId): string {
  return formatEuro(getPrice(id).amount);
}

/**
 * Richtpreis einer Leistung aus den Daten in site.config.ts.
 * Unbekannte Varianten oder Optionen werden ignoriert, Mengen auf den erlaubten Bereich begrenzt.
 */
export function estimate(input: EstimateInput): Estimate {
  const model = getCalcModel(input.service);
  const lines: EstimateLine[] = [];
  const notes: string[] = model.note ? [model.note] : [];

  const variant = model.variants?.find((item) => item.id === input.variant);
  let baseId: PriceId = variant?.price ?? model.base;

  const quantity = model.quantity;
  const amount = quantity ? clamp(input.quantity ?? quantity.default, quantity.min, quantity.max) : undefined;
  const dayRate = quantity?.dayRate && amount !== undefined && amount >= quantity.dayRate.from ? quantity.dayRate.price : undefined;
  if (dayRate) baseId = dayRate;
  const entry = quantity?.entry && !dayRate && amount !== undefined && amount <= quantity.entry.upTo ? quantity.entry.price : undefined;
  if (entry) baseId = entry;

  const base = getPrice(baseId);
  lines.push({ label: base.scope ? `${base.label} (${base.scope})` : base.label, amount: base.amount, priceId: baseId });

  if (quantity && amount !== undefined && !dayRate && amount > quantity.included) {
    const extra = getPrice(quantity.extra);
    const extraUnits = amount - quantity.included;
    lines.push({
      label: `${formatNumber(extraUnits)} ${quantity.unit} über ${formatNumber(quantity.included)} ${quantity.unit}`,
      amount: round2(extraUnits * extra.amount),
      priceId: quantity.extra,
    });
  }

  for (const option of model.options ?? []) {
    if (input.options?.includes(option.id)) {
      lines.push({ label: option.label, amount: getPrice(option.price).amount, priceId: option.price });
    }
  }

  const zone = siteConfig.area.travel.find((item) => item.id === input.travelZone);
  if (zone?.price) {
    lines.push({ label: getPrice(zone.price).label, amount: getPrice(zone.price).amount, priceId: zone.price });
  }

  const net = round2(lines.reduce((sum, line) => sum + line.amount, 0));
  const proposed = lines.some((line) => (line.priceId ? getPrice(line.priceId).proposed === true : false));
  const from = base.from === true;
  const kind: EstimateKind = net === 0 ? 'kostenlos' : base.unit === 'einsatztag' ? 'tagessatz' : from || proposed ? 'richtpreis' : 'festpreis';

  return { service: input.service, kind, net, unit: base.unit, from, proposed, lines, notes };
}

function clamp(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatNumber(value: number): string {
  const [int = '0', dec] = String(round2(value)).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${dec ? `,${dec}` : ''}`;
}
