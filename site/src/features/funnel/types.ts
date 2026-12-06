import type { ServiceId } from '@config';
import type { BlockOf } from '@/content/types';

/** Schnittstelle der Anfragestrecke. Der Block funnel aus den Inhalten ist die einzige Eingabe. */
export interface FunnelProps {
  block: BlockOf<'funnel'>;
}

/**
 * Parameter, mit denen die Strecke vorbelegt wird (siteConfig.funnelParams).
 * Next: Query (?leistung=pv-thermografie&kwp=250). Vorschau: App State. Lesen: useRouteParams() aus @shell/navigation.
 *
 *   leistung   Kennung der Leistung
 *   variante   id aus calc.variants
 *   kwp, m2, hektar   Menge passend zu calc.quantity.id
 *   optionen   ids aus calc.options, mit Komma getrennt
 *   kunde      "unternehmen" oder "privat"
 *   ort        Ort oder Postleitzahl
 *   objekt     Art des Objekts (id aus shared/questions.ts), nur bei Leistungen ohne Mengenfeld
 */
export interface FunnelPrefill {
  service?: ServiceId;
  variant?: string;
  quantity?: number;
  options: string[];
  /** Art des Objekts (Parameter objekt, bei der Wildschaden Doku auch aus hektar). */
  kind?: string;
  customer?: 'unternehmen' | 'privat';
  place?: string;
}

/** Die vier festen Schritte (Briefing Abschnitt 10). */
export const FUNNEL_STEPS = ['Leistung wählen', 'Objekt beschreiben', 'Ort und Zeitraum', 'Richtpreis und Kontakt'] as const;
export type FunnelStep = 1 | 2 | 3 | 4;

/* ---------- Zustand der Strecke (Interaktiv Agent) ---------- */

/** Antworten auf die Fragen der Schritte 1 bis 3. Ohne Kontaktdaten: Diese werden nie im Browser gespeichert. */
export interface FunnelAnswers {
  service?: ServiceId;
  /** id aus calc.variants. */
  variant?: string;
  /** Menge in der Einheit von calc.quantity. */
  quantity?: number;
  /** ids aus calc.options. */
  options: string[];
  /** Art des Objekts (id aus questions.ts). */
  kind?: string;
  /** Kitzrettung: Größe der Fläche (id aus KITZ_AREAS). */
  kitzArea?: string;
  /** Kitzrettung: Mähtermin als JJJJ-MM-TT. Leer: Termin steht noch nicht fest. */
  mowingDate?: string;
  /** Ort oder Postleitzahl, so wie eingegeben. */
  place: string;
  /** Wunschzeitraum (id aus PERIODS). */
  period?: string;
}

/** Kontaktdaten aus Schritt 4. Leben nur im Arbeitsspeicher der Seite. */
export interface ContactFields {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}

/** Was der Besucher abschickt: Anfrage mit Festpreis oder Bitte um Rückruf. */
export type FunnelAction = 'festpreis' | 'rueckruf';

/** Eine Frage. Am Handy steht jede auf einem eigenen Bildschirm. */
export type QuestionId = 'service' | 'variant' | 'size' | 'options' | 'kind' | 'kitzArea' | 'place' | 'period' | 'mowingDate' | 'customer' | 'estimate' | 'contact';

/** Ein Bildschirm der Strecke: ein Schritt, eine oder mehrere Fragen. */
export interface Screen {
  step: FunnelStep;
  questions: QuestionId[];
  /** Lage im Schritt, ab 0. */
  part: number;
  /** Zahl der Bildschirme in diesem Schritt. */
  parts: number;
}

/** Felder, an denen eine Meldung stehen kann. */
export type FieldKey = QuestionId | 'name' | 'email' | 'phone';
export type FieldErrors = Partial<Record<FieldKey, string>>;

export const EMPTY_ANSWERS: FunnelAnswers = { options: [], place: '' };
export const EMPTY_CONTACT: ContactFields = { name: '', company: '', email: '', phone: '', message: '' };
