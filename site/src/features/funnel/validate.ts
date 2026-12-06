/**
 * Prüfung der Eingaben. Rein funktional, ohne React. Tests: tests/funnel.test.ts
 *
 * Regeln (Recherche: src/features/RESEARCH.md, V1 bis V5):
 *   Geprüft wird erst, wenn der Besucher weiter will. Danach prüft jede Eingabe neu, damit die Meldung sofort verschwindet.
 *   Meldungen sagen, was fehlt und wie es weitergeht, ohne Vorwurf (Leitfaden für Texte 6.5). Nie „ungültig“.
 *   Eingaben werden großzügig gelesen: Leerzeichen, Klammern und Striche in Telefonnummern stören nicht.
 */
import { getCalcModel } from '@/lib/pricing';
import { extractPostalCode } from '../shared/travel';
import { questionsFor } from '../shared/questions';
import { isKitz } from './steps';
import type { ContactFields, FieldErrors, FunnelAction, FunnelAnswers, QuestionId, Screen } from './types';

/** Meldung zur E-Mail Adresse, passend zum Fehler. undefined: in Ordnung (auch wenn leer). */
export function emailProblem(value: string): string | undefined {
  const email = value.trim();
  if (email === '') return undefined;
  if (/\s/.test(email)) return 'Die E-Mail Adresse enthält ein Leerzeichen. Bitte prüfen Sie die Schreibweise.';
  const at = email.indexOf('@');
  if (at === -1) return 'In der E-Mail Adresse fehlt das Zeichen @.';
  if (at === 0) return 'Vor dem @ fehlt ein Teil der E-Mail Adresse.';
  if (email.indexOf('@', at + 1) !== -1) return 'Die E-Mail Adresse enthält zwei Mal das Zeichen @.';
  const domain = email.slice(at + 1);
  if (!/^[^.\s]+(\.[^.\s]+)+$/.test(domain)) return 'Hinter dem @ fehlt ein Teil der E-Mail Adresse, zum Beispiel „firma.de“.';
  return undefined;
}

/** Meldung zur Telefonnummer. undefined: in Ordnung (auch wenn leer). */
export function phoneProblem(value: string): string | undefined {
  const phone = value.trim();
  if (phone === '') return undefined;
  if (/[a-zäöüß]/i.test(phone)) return 'Die Telefonnummer enthält Buchstaben. Bitte geben Sie nur die Nummer an.';
  if (phone.replace(/\D/g, '').length < 6) return 'Die Telefonnummer ist sehr kurz. Bitte prüfen Sie die Nummer.';
  return undefined;
}

/** Heute als JJJJ-MM-TT in der Zeit des Besuchers. */
export function todayIso(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Prüft eine Frage. Liefert die Meldungen je Feld, leer wenn alles stimmt. */
export function validateQuestion(question: QuestionId, answers: FunnelAnswers, contact: ContactFields, action: FunnelAction = 'festpreis', today: string = todayIso()): FieldErrors {
  const errors: FieldErrors = {};
  const service = answers.service;
  const model = service ? getCalcModel(service) : undefined;

  switch (question) {
    case 'service':
      if (!service) errors.service = 'Bitte wählen Sie eine Leistung.';
      break;
    case 'variant':
      if (service && model?.variants && !model.variants.some((item) => item.id === answers.variant)) errors.variant = questionsFor(service).variant.error;
      break;
    case 'size':
      if (model?.quantity && !(typeof answers.quantity === 'number' && Number.isFinite(answers.quantity) && answers.quantity > 0)) {
        errors.size = `Bitte geben Sie die ${model.quantity.label} in ${model.quantity.unit} als Zahl an. Eine Schätzung reicht.`;
      }
      break;
    case 'kind':
      if (service && !isKitz(answers) && !questionsFor(service).kind.options.some((item) => item.id === answers.kind)) errors.kind = 'Bitte wählen Sie, was am besten passt.';
      break;
    case 'kitzArea':
      if (!answers.kitzArea) errors.kitzArea = 'Bitte wählen Sie die Größe der Fläche.';
      break;
    case 'place': {
      const place = answers.place.trim();
      if (place === '') errors.place = 'Bitte geben Sie die Postleitzahl oder den Ort des Objekts an.';
      else if (/^[\d\s./-]+$/.test(place) && !extractPostalCode(place)) errors.place = 'Eine Postleitzahl hat 5 Ziffern. Bitte prüfen Sie die Eingabe.';
      else if (!/[a-zäöüß0-9]{2,}/i.test(place)) errors.place = 'Bitte geben Sie die Postleitzahl oder den Ort des Objekts an.';
      break;
    }
    case 'period':
      if (!answers.period) errors.period = 'Bitte wählen Sie, bis wann Sie das Ergebnis brauchen.';
      break;
    case 'mowingDate':
      if (answers.mowingDate && answers.mowingDate < today) errors.mowingDate = 'Der Mähtermin liegt in der Vergangenheit. Bitte prüfen Sie das Datum.';
      break;
    case 'contact': {
      if (contact.name.trim().length < 2) errors.name = 'Bitte geben Sie Ihren Namen an.';
      const email = emailProblem(contact.email);
      const phone = phoneProblem(contact.phone);
      if (email) errors.email = email;
      if (phone) errors.phone = phone;
      if (action === 'rueckruf') {
        if (contact.phone.trim() === '') errors.phone = 'Für den Rückruf brauchen wir Ihre Telefonnummer.';
      } else if (contact.email.trim() === '' && contact.phone.trim() === '') {
        errors.email = 'Bitte geben Sie eine E-Mail Adresse oder eine Telefonnummer an. Eine von beiden genügt.';
      }
      break;
    }
    case 'options':
    case 'customer':
    case 'estimate':
      break;
  }
  return errors;
}

export function validateScreen(screen: Screen, answers: FunnelAnswers, contact: ContactFields, action: FunnelAction = 'festpreis', today?: string): FieldErrors {
  return Object.assign({}, ...screen.questions.map((question) => validateQuestion(question, answers, contact, action, today))) as FieldErrors;
}

/** Erster Bildschirm vor dem letzten, auf dem noch etwas fehlt. undefined: bis zum Richtpreis ist alles beantwortet. */
export function firstOpenIndex(screens: readonly Screen[], answers: FunnelAnswers, contact: ContactFields): number | undefined {
  for (let index = 0; index < screens.length - 1; index += 1) {
    const screen = screens[index];
    if (screen && Object.keys(validateScreen(screen, answers, contact)).length > 0) return index;
  }
  return undefined;
}
