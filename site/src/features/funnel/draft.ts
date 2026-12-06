/**
 * Entwurf der Anfrage: Eingaben bleiben erhalten, auch nach einem Seitenwechsel oder Neuladen.
 *
 *   Antworten der Schritte 1 bis 3 und der erreichte Schritt   localStorage über src/lib/storage.ts, höchstens 7 Tage
 *   Kontaktdaten (Name, E-Mail, Telefon, Firma, Nachricht)     nur im Arbeitsspeicher der Seite, nie im Browser gespeichert
 *
 * So überstehen die Angaben einen Abstecher zur Datenschutzerklärung, ohne dass persönliche Daten auf dem Gerät liegen bleiben.
 * Nach einem echten Versand wird der Entwurf gelöscht.
 */
import { readStored, writeStored } from '@/lib/storage';
import { sanitizeAnswers } from './steps';
import type { ContactFields, FunnelAnswers, FunnelStep, QuestionId } from './types';
import { EMPTY_CONTACT } from './types';

export const DRAFT_KEY = 'anfrage-entwurf';
export const DRAFT_VERSION = 1;
export const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface DraftPosition {
  step: FunnelStep;
  question?: QuestionId;
}

export interface Draft {
  answers: FunnelAnswers;
  position: DraftPosition;
}

export function serializeDraft(draft: Draft, now: number): string {
  return JSON.stringify({ v: DRAFT_VERSION, t: now, a: draft.answers, p: draft.position });
}

/** Liest einen gespeicherten Entwurf. undefined bei leerem, altem, fremdem oder beschädigtem Inhalt. */
export function parseDraft(raw: string | null, now: number): Draft | undefined {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as { v?: unknown; t?: unknown; a?: unknown; p?: unknown };
    if (data.v !== DRAFT_VERSION || typeof data.t !== 'number' || now - data.t > DRAFT_MAX_AGE_MS || now < data.t) return undefined;
    if (typeof data.a !== 'object' || data.a === null) return undefined;
    const answers = sanitizeAnswers(data.a as FunnelAnswers);
    const position = (typeof data.p === 'object' && data.p !== null ? data.p : {}) as { step?: unknown; question?: unknown };
    const step = position.step === 2 || position.step === 3 || position.step === 4 ? position.step : 1;
    return { answers, position: { step, ...(typeof position.question === 'string' ? { question: position.question as QuestionId } : {}) } };
  } catch {
    return undefined;
  }
}

export function loadDraft(): Draft | undefined {
  return parseDraft(readStored(DRAFT_KEY), Date.now());
}

export function saveDraft(draft: Draft): void {
  writeStored(DRAFT_KEY, serializeDraft(draft, Date.now()));
}

export function clearDraft(): void {
  writeStored(DRAFT_KEY, '');
  contactMemory = EMPTY_CONTACT;
}

/* ---------- Kontaktdaten: nur im Arbeitsspeicher ---------- */

let contactMemory: ContactFields = EMPTY_CONTACT;

export function recallContact(): ContactFields {
  return contactMemory;
}

export function rememberContact(contact: ContactFields): void {
  contactMemory = contact;
}
