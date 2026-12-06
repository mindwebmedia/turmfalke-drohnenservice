/**
 * Richtpreis für Rechner und Anfragestrecke: estimate() aus src/lib/pricing.ts plus Anfahrt und ehrliche Hinweise.
 * Rein funktional, ohne React. Alle Beträge netto. Brutto rechnet die Anzeige (QuoteView) mit amountFor().
 *
 * Zeilen der Aufschlüsselung: Grundpaket, Menge, Optionen, Anfahrt.
 *
 * Regeln, die über estimate() hinausgehen (Annahmen, siehe FAKTEN_OFFEN.md):
 *   Anfahrt bei Abos        Der Zuschlag gilt je Flug und steht deshalb nicht im Monatspreis.
 *   Anfahrt über 150 km     „auf Anfrage“. Der Richtpreis wird zum „ab“ Preis.
 *   Ohne Postleitzahl       Die erste Zone gilt als Annahme, der Hinweis sagt das.
 *   Kostenlose Leistung     Keine Anfahrt (Kitzrettung ist Ehrenamt).
 *   Menge über dem Regler   Der Richtpreis wird zum „ab“ Preis.
 */
import { siteConfig, type PriceId, type PriceUnit, type ServiceId } from '@config';
import { estimate, getCalcModel, getPrice, type EstimateKind } from '@/lib/pricing';
import { quantityText } from './quantity';
import { isBeyondScope, isKitz, questionsFor } from './questions';
import { MAX_ZONE_KM, distanceShort, type TravelStatus } from './travel';

export type QuoteLineKind = 'grundpaket' | 'menge' | 'option' | 'anfahrt';

export const QUOTE_LINE_LABELS: Record<QuoteLineKind, string> = {
  grundpaket: 'Grundpaket',
  menge: 'Menge',
  option: 'Option',
  anfahrt: 'Anfahrt',
};

export interface QuoteLine {
  kind: QuoteLineKind;
  label: string;
  /** Nettobetrag, der in der Summe steckt. null: Es gibt keinen Betrag in der Summe, dann steht text da. */
  amount: number | null;
  /** Wort statt Betrag: „inklusive“, „auf Anfrage“, „je Flug“. */
  text?: string;
  /** Nettobetrag je Flug, der nicht in der Summe steckt (Anfahrt bei Abos). */
  perFlight?: number;
  priceId?: PriceId;
}

export interface QuoteInput {
  service: ServiceId;
  variant?: string;
  quantity?: number;
  options?: readonly string[];
  /** Ergebnis aus resolveTravel(). Fehlt es, gilt: keine Angabe zum Ort. */
  travel?: TravelStatus;
  /** true: Der Umfang liegt über dem Paket (zum Beispiel mehr als 5 Hektar Wildschaden). Der Preis wird zum „ab“ Preis. */
  beyondScope?: boolean;
  /** Bezeichnung des Umfangs über dem Paket. Steht dann als Zeile „auf Anfrage“ in der Aufschlüsselung. */
  scopeLabel?: string;
}

export interface Quote {
  service: ServiceId;
  /** festpreis: alle Posten stehen fest. richtpreis: „ab“ oder Vorschlagspreis. tagessatz: je Einsatztag. kostenlos: 0 €. */
  kind: EstimateKind;
  /** Summe netto. Bei tagessatz je Einsatztag, bei Abos im Monat. */
  net: number;
  unit: PriceUnit;
  /** true: Anzeige mit „ab“. */
  from: boolean;
  /** true: mindestens ein Vorschlagspreis steckt im Ergebnis. */
  proposed: boolean;
  free: boolean;
  lines: QuoteLine[];
  notes: string[];
  travel: TravelStatus;
  /** true: Die Zone ist nur angenommen, weil keine Postleitzahl bekannt ist. */
  travelAssumed: boolean;
}

const FIRST_ZONE = siteConfig.area.travel[0];

export function buildQuote(input: QuoteInput): Quote {
  const model = getCalcModel(input.service);
  const base = estimate({ service: input.service, variant: input.variant, quantity: input.quantity, options: input.options });
  const travel: TravelStatus = input.travel ?? { status: 'empty' };
  const free = base.kind === 'kostenlos';
  const notes = [...base.notes];
  const optionIds = new Set((model.options ?? []).map((option) => option.price as PriceId));

  const lines: QuoteLine[] = base.lines.map((line, index) => ({
    kind: index === 0 ? 'grundpaket' : line.priceId && optionIds.has(line.priceId) ? 'option' : 'menge',
    label: line.label,
    amount: free && index === 0 ? null : line.amount,
    ...(free && index === 0 ? { text: 'kostenlos' } : {}),
    ...(line.priceId ? { priceId: line.priceId } : {}),
  }));

  let net = base.net;
  let from = base.from;
  let proposed = base.proposed;
  let travelAssumed = false;

  const quantity = model.quantity;
  if (quantity && input.quantity !== undefined && input.quantity > quantity.max) {
    from = true;
    notes.push(`Der Rechner reicht bis ${quantityText(quantity.max, quantity.unit)}. Für größere Objekte nennen wir den Preis nach einem kurzen Gespräch.`);
  }
  if (input.beyondScope) {
    from = true;
    if (input.scopeLabel && !free) lines.push({ kind: 'menge', label: input.scopeLabel, amount: null, text: 'auf Anfrage' });
    notes.push('Der Umfang liegt über dem Paket. Den Festpreis nennen wir nach kurzer Prüfung.');
  }

  if (!free) {
    const perFlight = base.unit === 'monat';
    if (travel.status === 'zone') {
      const zone = siteConfig.area.travel.find((item) => item.id === travel.zoneId);
      const label = `${zone?.label ?? 'Anfahrt'} (${distanceShort(travel.km)})`;
      if (!travel.priceId) {
        lines.push({ kind: 'anfahrt', label, amount: null, text: 'inklusive' });
      } else {
        const price = getPrice(travel.priceId);
        proposed = proposed || price.proposed === true;
        if (perFlight) {
          lines.push({ kind: 'anfahrt', label, amount: null, text: 'je Flug', perFlight: price.amount, priceId: travel.priceId });
          notes.push('Die Anfahrt rechnen wir bei einem Abo je Flug ab. Sie steht nicht im Monatspreis.');
        } else {
          lines.push({ kind: 'anfahrt', label, amount: price.amount, priceId: travel.priceId });
          net = round2(net + price.amount);
        }
      }
    } else if (travel.status === 'beyond' || travel.status === 'unknown') {
      const label = travel.status === 'beyond' ? `über ${MAX_ZONE_KM} km (${distanceShort(travel.km)})` : `über ${MAX_ZONE_KM} km oder Postleitzahl unbekannt`;
      lines.push({ kind: 'anfahrt', label, amount: null, text: 'auf Anfrage' });
      notes.push(`Über ${MAX_ZONE_KM} km ab ${siteConfig.area.base} nennen wir die Anfahrt mit dem Festpreis. Sie kommt zum Richtpreis dazu.`);
      from = true;
    } else {
      travelAssumed = true;
      lines.push({ kind: 'anfahrt', label: FIRST_ZONE?.label ?? `bis 50 km ab ${siteConfig.area.base}`, amount: null, text: 'inklusive' });
    }
  }

  const kind: EstimateKind = free ? 'kostenlos' : base.kind === 'tagessatz' ? 'tagessatz' : from || proposed ? 'richtpreis' : 'festpreis';
  return { service: input.service, kind, net, unit: base.unit, from, proposed, free, lines, notes, travel, travelAssumed };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Angaben, aus denen Rechner und Anfragestrecke den Richtpreis bilden. */
export interface QuoteAnswers {
  service: ServiceId;
  variant?: string;
  quantity?: number;
  options?: readonly string[];
  /** Art des Objekts (id aus questions.ts). Liegt sie über dem Paket, wird der Preis zum „ab“ Preis. */
  kind?: string;
}

/** Richtpreis aus den Antworten. Die Art des Objekts zählt nur, wenn sie über dem Paket liegt (Gebäudethermografie, Wildschaden Doku). */
export function quoteFor(answers: QuoteAnswers, travel?: TravelStatus): Quote {
  const kitz = isKitz(answers);
  const beyondScope = !kitz && isBeyondScope(answers.service, answers.kind);
  const scopeLabel = beyondScope ? questionsFor(answers.service).kind.options.find((option) => option.id === answers.kind)?.label : undefined;
  return buildQuote({
    service: answers.service,
    ...(answers.variant ? { variant: answers.variant } : {}),
    ...(answers.quantity !== undefined ? { quantity: answers.quantity } : {}),
    ...(answers.options ? { options: answers.options } : {}),
    ...(travel ? { travel } : {}),
    ...(beyondScope ? { beyondScope, ...(scopeLabel ? { scopeLabel } : {}) } : {}),
  });
}
