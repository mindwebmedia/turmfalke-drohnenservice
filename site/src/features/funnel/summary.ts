/**
 * Zusammenfassung „Ihre Angaben“ und Felder der Anfrage. Rein funktional, ohne React. Tests: tests/funnel-ui.test.ts
 */
import { siteConfig } from '@config';
import { getCalcModel, type PriceMode } from '@/lib/pricing';
import { formatQuantity } from '../shared/quantity';
import { KITZ_AREAS, PERIODS, isKitz, questionsFor } from '../shared/questions';
import { quoteText } from '../shared/QuoteView';
import type { Quote } from '../shared/quote';
import type { ContactFields, FunnelAction, FunnelAnswers, FunnelStep, QuestionId } from './types';

export interface SummaryRow {
  question: QuestionId;
  step: FunnelStep;
  label: string;
  value: string;
}

/** Zeilen der Zusammenfassung in der Reihenfolge der Strecke. Nur beantwortete Fragen. */
export function summaryRows(answers: FunnelAnswers, travelText: string, mode: PriceMode): SummaryRow[] {
  const service = answers.service;
  if (!service) return [];
  const model = getCalcModel(service);
  const questions = questionsFor(service);
  const rows: SummaryRow[] = [{ question: 'service', step: 1, label: 'Leistung', value: siteConfig.services[service].label }];
  const variant = model.variants?.find((item) => item.id === answers.variant);
  if (variant) rows.push({ question: 'variant', step: 2, label: 'Variante', value: variant.label });
  if (model.quantity && answers.quantity !== undefined) rows.push({ question: 'size', step: 2, label: model.quantity.label, value: `${formatQuantity(answers.quantity)} ${model.quantity.unit}` });
  const options = (model.options ?? []).filter((item) => answers.options.includes(item.id));
  if (model.options && !isKitz(answers)) rows.push({ question: 'options', step: 2, label: 'Dazu', value: options.length > 0 ? options.map((item) => item.label).join(', ') : 'keine Zusätze' });
  const kind = questions.kind.options.find((item) => item.id === answers.kind);
  if (kind && !isKitz(answers)) rows.push({ question: 'kind', step: 2, label: 'Objekt', value: kind.label });
  const area = KITZ_AREAS.find((item) => item.id === answers.kitzArea);
  if (area) rows.push({ question: 'kitzArea', step: 2, label: 'Fläche', value: area.label });
  if (answers.place.trim() !== '') rows.push({ question: 'place', step: 3, label: 'Ort', value: travelText });
  if (isKitz(answers)) {
    rows.push({ question: 'mowingDate', step: 3, label: 'Mähtermin', value: answers.mowingDate ? formatDate(answers.mowingDate) : 'noch offen' });
  } else {
    const period = PERIODS.find((item) => item.id === answers.period);
    if (period) rows.push({ question: 'period', step: 3, label: 'Zeitraum', value: period.label });
    rows.push({ question: 'customer', step: 3, label: 'Auftrag', value: mode === 'brutto' ? 'Privat' : 'Unternehmen' });
  }
  return rows;
}

/** Felder der Anfrage. Schlüssel kurz und deutsch, Werte lesbar (die Anfrage liest ein Mensch). */
export function leadFields(answers: FunnelAnswers, contact: ContactFields, quote: Quote | undefined, travelText: string, mode: PriceMode, action: FunnelAction): Record<string, string> {
  const rows = summaryRows(answers, travelText, mode);
  const fields: Record<string, string> = {
    aktion: action === 'rueckruf' ? 'Rückruf' : isKitz(answers) ? 'Kitzrettung' : 'Festpreis',
    leistung: answers.service ?? '',
    ...Object.fromEntries(rows.map((row) => [row.label.toLowerCase(), row.value])),
    richtpreis: quote ? quoteText(quote, mode) : '',
    name: contact.name.trim(),
    firma: contact.company.trim(),
    email: contact.email.trim(),
    telefon: contact.phone.trim(),
    nachricht: contact.message.trim(),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== ''));
}

export function withoutMowingDate(answers: FunnelAnswers): FunnelAnswers {
  const { mowingDate: _removed, ...rest } = answers;
  void _removed;
  return rest;
}

/** 2027-05-14 wird „14.05.2027“. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}
