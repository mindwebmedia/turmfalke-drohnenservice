import type { RouteParams } from '@/shell/contract';
import { getCalcModel, isServiceId } from '@/lib/pricing';
import { kindFromHektar, questionsFor } from '../shared/questions';
import type { FunnelPrefill } from './types';

/**
 * Liest die Vorbelegung aus den Parametern der Seite. Unbekannte Werte werden ignoriert.
 *
 *   objekt   Art des Objekts (id aus questions.ts), zum Beispiel „einfamilienhaus“ bei der Gebäudethermografie
 *   hektar   bei Leistungen ohne Mengenfeld (Wildschaden Doku): wird zur Art „bis 5 Hektar“ oder „mehr als 5 Hektar“
 */
export function readPrefill(params: RouteParams, fallbackService?: string): FunnelPrefill {
  const candidate = params.leistung ?? fallbackService;
  const service = candidate && isServiceId(candidate) ? candidate : undefined;
  const model = service ? getCalcModel(service) : undefined;
  const rawQuantity = model?.quantity ? Number(params[model.quantity.id]) : Number.NaN;
  const variant = model?.variants?.find((item) => item.id === params.variante)?.id;
  const options = (params.optionen ?? '').split(',').filter((id) => model?.options?.some((item) => item.id === id));
  const customer = params.kunde === 'privat' || params.kunde === 'unternehmen' ? params.kunde : undefined;
  const kind = service && !model?.quantity ? (questionsFor(service).kind.options.find((item) => item.id === params.objekt)?.id ?? (params.hektar ? kindFromHektar(service, parseHektar(params.hektar)) : undefined)) : undefined;
  return {
    ...(service ? { service } : {}),
    ...(variant ? { variant } : {}),
    ...(Number.isFinite(rawQuantity) && rawQuantity > 0 ? { quantity: rawQuantity } : {}),
    options,
    ...(kind ? { kind } : {}),
    ...(customer ? { customer } : {}),
    ...(params.ort ? { place: params.ort.slice(0, 120) } : {}),
  };
}

function parseHektar(value: string): number {
  return Number(value.replace(',', '.'));
}
