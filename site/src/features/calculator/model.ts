/**
 * Zustand des Rechners. Rein funktional, ohne React. Tests: tests/calculator.test.ts
 *
 * Der Rechner fragt nur, was den Preis ändert (Daten: siteConfig.services[id].calc):
 *   Variante   calc.variants (Fotopaket oder Film, Abo Rhythmus, Wildschaden oder Kitzrettung)
 *   Menge      calc.quantity mit Schnellwahl in Alltagssprache (kWp, m², Hektar)
 *   Optionen   calc.options (Wärmebild dazu)
 *   Art        nur, wenn eine Antwort über dem Paket liegt (Gebäudethermografie, Wildschaden Doku)
 *   Ort        freiwillig, für die Anfahrtszone
 * Anders als die Anfragestrecke rechnet der Rechner sofort mit Startwerten (RESEARCH.md, F4).
 */
import { SERVICE_IDS, siteConfig, type ServiceId } from '@config';
import { getCalcModel, type PriceMode } from '@/lib/pricing';
import { quantityText } from '../shared/quantity';
import { isKitz, kindAffectsPrice, questionsFor } from '../shared/questions';

export interface CalculatorState {
  service: ServiceId;
  variant?: string;
  quantity?: number;
  options: string[];
  kind?: string;
  /** Ort oder Postleitzahl, so wie eingegeben. Freiwillig. */
  place: string;
}

/** Fragen, die der Rechner zu einer Leistung stellt. */
export interface CalculatorFields {
  variant: boolean;
  quantity: boolean;
  options: boolean;
  kind: boolean;
}

export function calculatorFields(state: Pick<CalculatorState, 'service' | 'variant'>): CalculatorFields {
  const model = getCalcModel(state.service);
  return {
    variant: (model.variants?.length ?? 0) > 0,
    quantity: model.quantity !== undefined,
    options: (model.options?.length ?? 0) > 0 && !isKitz(state),
    kind: !model.quantity && !isKitz(state) && kindAffectsPrice(state.service),
  };
}

/** Startwerte einer Leistung: erste Variante, typische Menge, erste Art. Der Ort bleibt erhalten. */
export function initialState(service: ServiceId, place = ''): CalculatorState {
  const model = getCalcModel(service);
  const variant = model.variants?.[0]?.id;
  const state: CalculatorState = {
    service,
    options: [],
    place,
    ...(variant ? { variant } : {}),
    ...(model.quantity ? { quantity: model.quantity.default } : {}),
  };
  const kind = calculatorFields(state).kind ? questionsFor(service).kind.options[0]?.id : undefined;
  return kind ? { ...state, kind } : state;
}

/** Wechsel der Variante. Bei der Kitzrettung fallen Optionen und Art weg, zurück bei der Wildschaden Doku kommt die erste Art. */
export function withCalcVariant(state: CalculatorState, variant: string): CalculatorState {
  const next: CalculatorState = { ...state, variant };
  const fields = calculatorFields(next);
  if (!fields.options) next.options = [];
  if (!fields.kind) delete next.kind;
  else if (!next.kind) {
    const first = questionsFor(state.service).kind.options[0]?.id;
    if (first) next.kind = first;
  }
  return next;
}

/** Leistungen, zwischen denen der Rechner wählen lässt. Leer: Die Leistung steht fest (Block mit service ohne services). */
export function serviceChoices(block: { service?: ServiceId; services?: readonly ServiceId[] }): readonly ServiceId[] {
  if (block.services && block.services.length > 0) return block.services;
  if (block.service) return [];
  return SERVICE_IDS;
}

/**
 * Parameter für die Anfragestrecke (siteConfig.funnelParams). Die Strecke übernimmt damit alle Angaben des Rechners.
 * Next: Query (/anfrage?leistung=...). Vorschau: App State.
 */
export function funnelParamsFor(state: CalculatorState, mode: PriceMode): Record<string, string | undefined> {
  const model = getCalcModel(state.service);
  const fields = calculatorFields(state);
  return {
    leistung: state.service,
    variante: state.variant,
    ...(model.quantity && state.quantity !== undefined ? { [model.quantity.id]: String(state.quantity) } : {}),
    optionen: fields.options && state.options.length > 0 ? state.options.join(',') : undefined,
    objekt: fields.kind ? state.kind : undefined,
    ort: state.place.trim() !== '' ? state.place.trim() : undefined,
    kunde: mode === 'brutto' ? 'privat' : 'unternehmen',
  };
}

/** Kurzer Satz über dem Ergebnis: „Dachinspektion, 300 m², in 66564“. */
export function resultSubject(state: CalculatorState, placeLabel?: string): string {
  const model = getCalcModel(state.service);
  const parts: string[] = [siteConfig.services[state.service].label];
  const variant = model.variants?.find((item) => item.id === state.variant);
  if (variant && model.variants && model.variants.length > 1) parts.push(variant.label);
  if (model.quantity && state.quantity !== undefined) parts.push(quantityText(state.quantity, model.quantity.unit));
  if (calculatorFields(state).kind && state.kind) {
    const kind = questionsFor(state.service).kind.options.find((item) => item.id === state.kind);
    if (kind) parts.push(kind.label);
  }
  const subject = parts.join(', ');
  return placeLabel ? `${subject}, in ${placeLabel}` : subject;
}

/** Startwerte aus dem Block (Rechenbeispiel). Werte, die zur Leistung nicht passen, fallen weg. */
export interface CalculatorStart {
  variant?: string;
  quantity?: number;
  options?: readonly string[];
  kind?: string;
  place?: string;
}

export function startState(service: ServiceId, start: CalculatorStart | undefined): CalculatorState {
  let state = initialState(service, start?.place?.slice(0, 120) ?? '');
  if (!start) return state;
  const model = getCalcModel(service);
  if (start.variant && model.variants?.some((item) => item.id === start.variant)) state = withCalcVariant(state, start.variant);
  if (model.quantity && typeof start.quantity === 'number' && start.quantity > 0) state = { ...state, quantity: start.quantity };
  const fields = calculatorFields(state);
  if (fields.options && start.options) state = { ...state, options: start.options.filter((id) => model.options?.some((item) => item.id === id)) };
  if (fields.kind && start.kind && questionsFor(service).kind.options.some((item) => item.id === start.kind)) state = { ...state, kind: start.kind };
  return state;
}
