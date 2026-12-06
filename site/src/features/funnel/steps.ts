/**
 * Schrittlogik der Anfragestrecke. Rein funktional, ohne React. Tests: tests/funnel.test.ts
 *
 * Die vier Schritte sind fest (Briefing Abschnitt 10). Welche Fragen ein Schritt stellt, hängt von der Leistung ab.
 * Jede Frage steht auf einem eigenen Bildschirm („eine Sache pro Seite“), auf allen Geräten (Wunsch Joel 06.12.2026:
 * Strecke bleibt im Fenster, Antippen führt automatisch weiter). buildScreens(answers, false) fasst die Fragen
 * eines Schritts zusammen und bleibt für Tests und spätere Varianten erhalten. Recherche dazu: src/features/RESEARCH.md, F1 und P1.
 */
import { SERVICE_IDS, type ServiceId } from '@config';
import { getCalcModel, isServiceId } from '@/lib/pricing';
import { KITZ_AREAS, PERIODS, isKitz, questionsFor } from '../shared/questions';
import type { FunnelAnswers, FunnelPrefill, FunnelStep, QuestionId, Screen } from './types';
import { EMPTY_ANSWERS } from './types';

export const STEPS: readonly FunnelStep[] = [1, 2, 3, 4];

export { isKitz };

/** Fragen eines Schritts für die gewählte Leistung. */
export function questionsForStep(step: FunnelStep, answers: FunnelAnswers): QuestionId[] {
  if (step === 1) return ['service'];
  // Schritt 4: erst der Richtpreis mit Ihren Angaben, dann die Kontaktdaten. So passt jeder Bildschirm ins Fenster.
  if (step === 4) return ['estimate', 'contact'];
  const kitz = isKitz(answers);
  if (step === 3) return kitz ? ['place', 'mowingDate'] : ['place', 'period', 'customer'];

  // Schritt 2: Größe und Art des Objekts.
  if (!answers.service) return [];
  const model = getCalcModel(answers.service);
  if (kitz) return ['variant', 'kitzArea'];
  const questions: QuestionId[] = [];
  if (model.variants) questions.push('variant');
  if (model.quantity) questions.push('size');
  if (model.options && model.options.length > 0) questions.push('options');
  // Leistungen ohne Größe fragen nach der Art des Objekts.
  if (!model.quantity) questions.push('kind');
  return questions;
}

/**
 * Alle Bildschirme der Strecke in ihrer Reihenfolge.
 * compact (Handy): eine Frage je Bildschirm. Sonst: ein Bildschirm je Schritt.
 */
export function buildScreens(answers: FunnelAnswers, compact: boolean): Screen[] {
  const screens: Screen[] = [];
  for (const step of STEPS) {
    const questions = questionsForStep(step, answers);
    // Ohne Leistung ist Schritt 2 noch unbekannt. Er zählt als ein Bildschirm, damit der Fortschritt stimmt.
    const groups: QuestionId[][] = questions.length === 0 ? [[]] : compact ? questions.map((question) => [question]) : [questions];
    groups.forEach((group, part) => screens.push({ step, questions: group, part, parts: groups.length }));
  }
  return screens;
}

/** Bildschirm, auf dem eine Frage steht. Fehlt die Frage, der erste Bildschirm des Schritts. */
export function screenIndexFor(screens: readonly Screen[], step: FunnelStep, question?: QuestionId): number {
  const exact = question ? screens.findIndex((screen) => screen.step === step && screen.questions.includes(question)) : -1;
  if (exact >= 0) return exact;
  const first = screens.findIndex((screen) => screen.step === step);
  return first >= 0 ? first : 0;
}

/**
 * Anteil für den Fortschrittsbalken (0 bis 1). Absichtlich am Anfang schnell und am Ende langsam:
 * Laut Meta Analyse (Villar, Callegaro, Yang 2013) senken solche Anzeigen Abbrüche, gleichmäßige nicht.
 * Der Text „Schritt 2 von 4“ bleibt davon unberührt und ist immer exakt.
 */
const STEP_START: Record<FunnelStep, number> = { 1: 0.12, 2: 0.45, 3: 0.7, 4: 0.88 };
export const PROGRESS_DONE = 1;

export function progressFor(screen: Screen | undefined): number {
  if (!screen) return STEP_START[1];
  const start = STEP_START[screen.step];
  const end = screen.step === 4 ? PROGRESS_DONE : STEP_START[(screen.step + 1) as FunnelStep];
  // Im letzten Schritt rückt der Balken nur ein Stück vor (Richtpreis, dann Kontakt) und wird erst nach dem Senden voll.
  const share = screen.part / screen.parts;
  return Math.round((start + (end - start) * share) * 1000) / 1000;
}

/** Beschriftung des Buttons, der weiterführt. Nie nur „Weiter“ (Leitfaden für Texte 6.5). */
export function nextLabel(screens: readonly Screen[], index: number, returning: boolean): string {
  const current = screens[index];
  const next = screens[index + 1];
  if (returning) return 'Weiter zum Richtpreis';
  if (!current || !next) return 'Weiter';
  if (current.questions.includes('estimate')) return 'Weiter zu den Kontaktdaten';
  if (next.step === current.step) return 'Weiter zur nächsten Frage';
  return { 1: 'Weiter', 2: 'Weiter zum Objekt', 3: 'Weiter zu Ort und Zeitraum', 4: 'Weiter zum Richtpreis' }[next.step];
}

/** Setzt die Antworten zurück, die an der Leistung hängen. Ort und Zeitraum bleiben. */
export function withService(answers: FunnelAnswers, service: ServiceId): FunnelAnswers {
  if (answers.service === service) return answers;
  const model = getCalcModel(service);
  return {
    service,
    options: [],
    place: answers.place,
    ...(answers.period ? { period: answers.period } : {}),
    ...(model.quantity ? { quantity: model.quantity.default } : {}),
  };
}

/** Setzt die Variante. Der Wechsel zur oder weg von der Kitzrettung räumt die Antworten der anderen Strecke ab. */
export function withVariant(answers: FunnelAnswers, variant: string): FunnelAnswers {
  if (answers.variant === variant) return answers;
  const { kind: _kind, kitzArea: _kitzArea, mowingDate: _mowingDate, ...rest } = answers;
  void _kind;
  void _kitzArea;
  void _mowingDate;
  return { ...rest, variant };
}

/**
 * Antworten beim Start: gespeicherter Entwurf, darüber die Vorbelegung aus Adresse oder Block.
 * Eine vorbelegte Leistung, die vom Entwurf abweicht, verwirft die Antworten, die an der alten Leistung hingen.
 */
export function mergePrefill(draft: FunnelAnswers | undefined, prefill: FunnelPrefill): FunnelAnswers {
  let answers: FunnelAnswers = draft ?? EMPTY_ANSWERS;
  if (prefill.service) answers = withService(answers, prefill.service);
  if (prefill.variant) answers = withVariant(answers, prefill.variant);
  if (prefill.quantity !== undefined) answers = { ...answers, quantity: prefill.quantity };
  if (prefill.options.length > 0) answers = { ...answers, options: [...prefill.options] };
  if (prefill.kind) answers = { ...answers, kind: prefill.kind };
  if (prefill.place) answers = { ...answers, place: prefill.place };
  return sanitizeAnswers(answers);
}

/** Entfernt Werte, die es in der Konfiguration nicht (mehr) gibt. Schutz für gespeicherte Entwürfe. */
export function sanitizeAnswers(answers: FunnelAnswers): FunnelAnswers {
  const place = typeof answers.place === 'string' ? answers.place.slice(0, 120) : '';
  const period = PERIODS.find((item) => item.id === answers.period)?.id;
  const service = typeof answers.service === 'string' && isServiceId(answers.service) && (SERVICE_IDS as readonly string[]).includes(answers.service) ? answers.service : undefined;
  if (!service) return { options: [], place, ...(period ? { period } : {}) };

  const model = getCalcModel(service);
  const variant = model.variants?.find((item) => item.id === answers.variant)?.id;
  const options = (Array.isArray(answers.options) ? answers.options : []).filter((id) => model.options?.some((item) => item.id === id));
  const quantity = model.quantity && typeof answers.quantity === 'number' && Number.isFinite(answers.quantity) && answers.quantity > 0 ? answers.quantity : model.quantity?.default;
  const kitz = isKitz({ service, ...(variant ? { variant } : {}) });
  // Nach der Art des Objekts fragen nur Leistungen ohne Größe (siehe questionsForStep).
  const kind = kitz || model.quantity ? undefined : questionsFor(service).kind.options.find((item) => item.id === answers.kind)?.id;
  const kitzArea = kitz ? KITZ_AREAS.find((item) => item.id === answers.kitzArea)?.id : undefined;
  const mowingDate = kitz && typeof answers.mowingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(answers.mowingDate) ? answers.mowingDate : undefined;
  return {
    service,
    options,
    place,
    ...(variant ? { variant } : {}),
    ...(quantity !== undefined ? { quantity } : {}),
    ...(kind ? { kind } : {}),
    ...(kitzArea ? { kitzArea } : {}),
    ...(mowingDate ? { mowingDate } : {}),
    ...(period ? { period } : {}),
  };
}
