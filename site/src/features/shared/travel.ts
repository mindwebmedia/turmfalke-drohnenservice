/**
 * Anfahrtszone aus Postleitzahl oder Ort. Rein funktional, ohne React.
 *
 * Zonen und Zuschläge stehen in siteConfig.area.travel (Briefing Abschnitt 4):
 *   bis 50 km ab Ottweiler inklusive, bis 100 km Zuschlag Zone 2, bis 150 km Zuschlag Zone 3, darüber „auf Anfrage“.
 * Die Kilometer kommen aus der erzeugten Tabelle plz-table.generated.ts (Luftlinie mal 1,3, gerundet).
 * Es sind Schätzwerte. Die Oberfläche zeigt sie immer als „etwa“ und der Festpreis wird vor dem Flug bestätigt.
 */
import { siteConfig, type PriceId } from '@config';
import { amountFor, formatEuro, getPrice, type PriceMode } from '@/lib/pricing';

/** Die Tabelle wird nachgeladen (use-travel.ts) und hier nur hineingereicht. So bleibt dieses Modul klein und testbar. */
export interface PlzTable {
  /** Schlüssel: die ersten drei Ziffern. Wert: je Postleitzahl vier Zeichen (zwei Ziffern, dann Kilometer zur Basis 36). */
  km: Readonly<Record<string, string>>;
  /** Kernorte: normalisierter Name, Hauptpostleitzahl und Anzeige. */
  places: Readonly<Record<string, { postalCode: string; label: string }>>;
}

export type TravelStatus =
  /** Nichts eingegeben. */
  | { status: 'empty' }
  /** Postleitzahl ist da, die Tabelle lädt noch. */
  | { status: 'loading' }
  /** Nur Ziffern, aber nicht genau fünf. */
  | { status: 'incomplete'; digits: string }
  /** Ortsname ohne Postleitzahl, den die Tabelle nicht kennt. Keine Schätzung. */
  | { status: 'place'; text: string }
  /** Innerhalb der drei Zonen. priceId null heißt: Anfahrt inklusive. */
  | { status: 'zone'; zoneId: string; km: number; postalCode: string; placeLabel?: string; priceId: PriceId | null }
  /** Bekannte Postleitzahl, aber weiter als die letzte Zone. */
  | { status: 'beyond'; km: number; postalCode: string; placeLabel?: string }
  /** Fünf Ziffern, die nicht in der Tabelle stehen: weiter als die Tabelle reicht oder unbekannt. */
  | { status: 'unknown'; postalCode: string };

const ZONES = siteConfig.area.travel;

/** Größte Entfernung, für die es einen festen Zuschlag gibt (heute 150 km). */
export const MAX_ZONE_KM = Math.max(...ZONES.map((zone) => zone.toKm));

/** Zone zu einer Entfernung. 50 km gehören noch zur ersten Zone, 100 km zur zweiten. undefined: weiter als die letzte Zone. */
export function zoneForKm(km: number): (typeof ZONES)[number] | undefined {
  if (!Number.isFinite(km) || km < 0) return undefined;
  return ZONES.find((zone) => km <= zone.toKm);
}

/**
 * Erste Folge von genau fünf Ziffern („66564“, „D-66564 Ottweiler“, „Hauptstraße 12, 66564 Ottweiler“).
 * Findet sich keine, zählen Ziffern mit Leerzeichen dazwischen als eine Folge („66 564“).
 * Ohne Lookbehind geschrieben: ältere Safari Versionen kennen das nicht.
 */
export function extractPostalCode(input: string): string | undefined {
  const fiveDigits = (text: string) => (text.match(/\d+/g) ?? []).find((group) => group.length === 5);
  return fiveDigits(input) ?? fiveDigits(input.replace(/(\d)\s+(?=\d)/g, '$1'));
}

/** Ortsname für den Vergleich: klein, Umlaute ausgeschrieben, nur Buchstaben. „St. Wendel“ und „Sankt Wendel“ werden gleich. */
export function normalizePlace(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z]/g, '')
    .replace(/^sankt/, 'st')
    .replace(/(.{4,})saar$/, '$1');
}

/** Geschätzte Straßenkilometer ab Ottweiler. undefined: Postleitzahl steht nicht in der Tabelle. */
export function lookupKm(table: PlzTable, postalCode: string): number | undefined {
  if (!/^\d{5}$/.test(postalCode)) return undefined;
  const block = table.km[postalCode.slice(0, 3)];
  if (!block) return undefined;
  const rest = postalCode.slice(3);
  for (let index = 0; index + 4 <= block.length; index += 4) {
    if (block.slice(index, index + 2) === rest) {
      const km = Number.parseInt(block.slice(index + 2, index + 4), 36);
      return Number.isFinite(km) ? km : undefined;
    }
  }
  return undefined;
}

/**
 * Wertet die Eingabe im Feld „Ort oder Postleitzahl“ aus.
 * Ohne Tabelle (lädt noch) liefert eine vollständige Postleitzahl den Zustand „loading“.
 */
export function resolveTravel(input: string, table: PlzTable | undefined): TravelStatus {
  const text = input.trim();
  if (text === '') return { status: 'empty' };

  let postalCode = extractPostalCode(text);
  let placeLabel: string | undefined;

  if (!postalCode) {
    if (/^[\d\s./-]+$/.test(text)) return { status: 'incomplete', digits: text.replace(/\D/g, '') };
    if (!table) return /\d/.test(text) ? { status: 'place', text } : { status: 'loading' };
    const place = table.places[normalizePlace(text)];
    if (!place) return { status: 'place', text };
    postalCode = place.postalCode;
    placeLabel = place.label;
  }

  if (!table) return { status: 'loading' };
  const km = lookupKm(table, postalCode);
  if (km === undefined) return { status: 'unknown', postalCode };
  const zone = zoneForKm(km);
  if (!zone) return { status: 'beyond', km, postalCode, ...(placeLabel ? { placeLabel } : {}) };
  return { status: 'zone', zoneId: zone.id, km, postalCode, priceId: zone.price, ...(placeLabel ? { placeLabel } : {}) };
}

/** Kilometer für die Anzeige: auf 5 km gerundet, mindestens 5. Die Tabelle selbst ist nur eine Schätzung. */
export function roundKm(km: number): number {
  return Math.max(5, Math.round(km / 5) * 5);
}

/** „etwa 30 km ab Ottweiler“ oder „direkt bei Ottweiler“. */
export function distanceText(km: number): string {
  return km < 5 ? `direkt bei ${siteConfig.area.base}` : `etwa ${roundKm(km)} km ab ${siteConfig.area.base}`;
}

/** Kurzform für Tabellenzeilen: „etwa 30 km“ oder „direkt bei Ottweiler“. */
export function distanceShort(km: number): string {
  return km < 5 ? `direkt bei ${siteConfig.area.base}` : `etwa ${roundKm(km)} km`;
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Satz unter dem Feld. Leer, wenn es nichts zu sagen gibt. */
export function travelMessage(travel: TravelStatus, mode: PriceMode): string {
  switch (travel.status) {
    case 'empty':
    case 'loading':
      return '';
    case 'incomplete':
      return 'Eine Postleitzahl hat 5 Ziffern.';
    case 'place':
      return 'Mit der Postleitzahl schätzen wir die Anfahrt sofort.';
    case 'unknown':
      return `Für ${travel.postalCode} haben wir keine Schätzung. Über ${MAX_ZONE_KM} km ab ${siteConfig.area.base} nennen wir die Anfahrt mit dem Festpreis.`;
    case 'beyond': {
      const where = travel.placeLabel ? `${travel.placeLabel}: ${distanceText(travel.km)}` : capitalize(distanceText(travel.km));
      return `${where}. Über ${MAX_ZONE_KM} km nennen wir die Anfahrt mit dem Festpreis.`;
    }
    case 'zone': {
      const where = travel.placeLabel ? `${travel.placeLabel}: ${distanceText(travel.km)}` : capitalize(distanceText(travel.km));
      if (!travel.priceId) return `${where}. Die Anfahrt ist im Preis enthalten.`;
      return `${where}. Für die Anfahrt kommen ${formatEuro(amountFor(getPrice(travel.priceId).amount, mode))} dazu.`;
    }
  }
}

/** Kurzform für Zusammenfassungen: „66564, etwa 5 km“ oder der eingegebene Ort. */
export function travelSummary(input: string, travel: TravelStatus): string {
  const text = input.trim();
  if (travel.status === 'zone' || travel.status === 'beyond') return `${text}, ${distanceText(travel.km)}`;
  return text;
}
