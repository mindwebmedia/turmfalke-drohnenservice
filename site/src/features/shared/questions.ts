/**
 * Fragen von Rechner und Anfragestrecke in Alltagssprache, je Leistung.
 *
 * Preise, Varianten, Mengen und die Schnellwahl stehen in site.config.ts (services[...].calc).
 * Hier steht nur, WIE gefragt wird: die Frage zur Größe, zur Variante und zur Art des Objekts.
 * Eine neue Leistung funktioniert ohne Eintrag (FALLBACK). Ein Eintrag macht die Fragen genauer.
 *
 * beyondScope an einer Antwort heißt: Der Umfang liegt über dem Paket. Der Rechner zeigt dann einen „ab“ Preis
 * mit dem Hinweis, dass der Festpreis nach kurzer Prüfung folgt (Annahme, siehe FAKTEN_OFFEN.md).
 */
import type { ServiceId } from '@config';

export interface KindOption {
  id: string;
  label: string;
  /** true: Der Umfang liegt über dem Paket. Der Richtpreis wird dann zum „ab“ Preis. */
  beyondScope?: boolean;
}

export interface ServiceQuestions {
  /** Frage zur Variante (Leistungen mit calc.variants). */
  variant?: { question: string; error: string };
  /** Frage zur Größe (Leistungen mit calc.quantity). */
  size?: { question: string; hint: string };
  /** Frage zu den Zusätzen (Leistungen mit calc.options). */
  options?: { question: string };
  /** Frage zur Art des Objekts. Kommt bei Leistungen ohne Größe. */
  kind?: { question: string; options: readonly KindOption[] };
}

const HEKTAR_HINT = 'Ein Hektar sind 10.000 m² (100 mal 100 Meter). Eine Schätzung reicht.';
const OTHER: KindOption = { id: 'anderes', label: 'Etwas anderes' };

const QUESTIONS: Partial<Record<ServiceId, ServiceQuestions>> = {
  'pv-thermografie': {
    size: { question: 'Wie groß ist die PV Anlage?', hint: 'Die Leistung in kWp steht im Angebot oder auf der Rechnung Ihres Solarteurs. Eine Schätzung reicht.' },
  },
  'dachinspektion': {
    size: { question: 'Wie groß ist die Dachfläche?', hint: 'Eine Schätzung reicht.' },
    options: { question: 'Soll ein Wärmebild dazu?' },
  },
  'gebaeudethermografie': {
    // Der Preis gilt je Gebäude. Für große Objekte gibt es noch keine Regel, deshalb dort „ab“ (FAKTEN_OFFEN.md).
    kind: {
      question: 'Um was für ein Gebäude geht es?',
      options: [
        { id: 'einfamilienhaus', label: 'Einfamilienhaus' },
        { id: 'mehrfamilienhaus', label: 'Mehrfamilienhaus' },
        { id: 'gross', label: 'Halle, Wohnanlage oder mehrere Gebäude', beyondScope: true },
        OTHER,
      ],
    },
  },
  'drohnenvermessung': {
    size: { question: 'Wie groß ist die Fläche?', hint: HEKTAR_HINT },
  },
  '3d-modell': {
    size: { question: 'Wie groß ist das Objekt oder die Fläche?', hint: HEKTAR_HINT },
  },
  'baudokumentation': {
    variant: { question: 'Wie oft sollen wir die Baustelle befliegen?', error: 'Bitte wählen Sie, wie oft wir fliegen sollen.' },
    kind: {
      question: 'Was wird gebaut?',
      options: [
        { id: 'wohngebaeude', label: 'Wohngebäude' },
        { id: 'gewerbe', label: 'Gewerbe oder Halle' },
        { id: 'tiefbau', label: 'Straße, Leitung oder Tiefbau' },
        OTHER,
      ],
    },
  },
  '3d-visualisierung': {
    kind: {
      question: 'Was soll die Visualisierung zeigen?',
      options: [
        { id: 'neubau', label: 'Neubau' },
        { id: 'umbau', label: 'Anbau oder Umbau' },
        { id: 'gelaende', label: 'Gelände oder Quartier' },
        OTHER,
      ],
    },
  },
  'luftaufnahmen': {
    variant: { question: 'Was brauchen Sie?', error: 'Bitte wählen Sie Fotopaket oder Film.' },
    kind: {
      question: 'Was soll aufgenommen werden?',
      options: [
        { id: 'firmengelaende', label: 'Firmengelände oder Gebäude' },
        { id: 'immobilie', label: 'Immobilie für den Verkauf' },
        { id: 'baustelle', label: 'Baustelle' },
        OTHER,
      ],
    },
  },
  'industrieinspektion': {
    variant: { question: 'Wie groß ist der Einsatz?', error: 'Bitte wählen Sie den Umfang des Einsatzes.' },
    kind: {
      question: 'Was soll geprüft werden?',
      options: [
        { id: 'hallendach', label: 'Hallendach' },
        { id: 'fassade', label: 'Fassade oder Schornstein' },
        { id: 'leitungen', label: 'Leitungen oder Rohrbrücken' },
        OTHER,
      ],
    },
  },
  'wild-und-landwirtschaft': {
    variant: { question: 'Worum geht es?', error: 'Bitte wählen Sie Wildschaden Doku oder Kitzrettung.' },
    kind: {
      question: 'Wie groß ist die Schadfläche?',
      options: [
        { id: 'bis-5', label: 'Bis 5 Hektar' },
        { id: 'ueber-5', label: 'Mehr als 5 Hektar', beyondScope: true },
        { id: 'unklar', label: 'Weiß ich noch nicht' },
      ],
    },
  },
};

/** Für Leistungen ohne eigenen Eintrag. */
const FALLBACK: Required<ServiceQuestions> = {
  variant: { question: 'Welche Variante passt?', error: 'Bitte wählen Sie eine Variante.' },
  size: { question: 'Wie groß ist das Objekt?', hint: 'Eine Schätzung reicht.' },
  options: { question: 'Soll etwas dazu?' },
  kind: {
    question: 'Um was für ein Objekt geht es?',
    options: [
      { id: 'gebaeude', label: 'Gebäude' },
      { id: 'flaeche', label: 'Gelände oder Fläche' },
      { id: 'anlage', label: 'Anlage oder Technik' },
      OTHER,
    ],
  },
};

export function questionsFor(service: ServiceId): Required<ServiceQuestions> {
  return { ...FALLBACK, ...QUESTIONS[service] };
}

/* ---------- Fragen, die für jede Leistung gleich sind ---------- */

export const SERVICE_QUESTION = 'Was sollen wir prüfen, messen oder aufnehmen?';

export const PLACE_QUESTION = { question: 'Wo steht das Objekt?', kitz: 'Wo liegt die Fläche?', label: 'Ort oder Postleitzahl des Objekts', hint: 'Mit der Postleitzahl schätzen wir die Anfahrt sofort.' };

export const PERIODS = [
  { id: 'bald', label: 'So bald wie möglich' },
  { id: '4-wochen', label: 'In den nächsten 4 Wochen' },
  { id: '3-monate', label: 'In 1 bis 3 Monaten' },
  { id: 'offen', label: 'Später oder noch offen' },
] as const;
export const PERIOD_QUESTION = 'Bis wann brauchen Sie das Ergebnis?';

export const CUSTOMERS = [
  { id: 'unternehmen', label: 'Unternehmen', hint: 'Preise netto, zzgl. USt.' },
  { id: 'privat', label: 'Privat', hint: 'Preise brutto, inkl. USt.' },
] as const;
export const CUSTOMER_QUESTION = 'Für wen ist der Auftrag?';

/* ---------- Kitzrettung: eigene kurze Strecke (kostenlos: Fläche, Ort, Mähtermin) ---------- */

export const KITZ_SERVICE: ServiceId = 'wild-und-landwirtschaft';
export const KITZ_VARIANT = 'kitzrettung';

/** Kitzrettung hat eine eigene kurze Strecke: kostenlos, gefragt werden nur Fläche, Ort und Mähtermin. */
export function isKitz(answers: { service?: ServiceId; variant?: string }): boolean {
  return answers.service === KITZ_SERVICE && answers.variant === KITZ_VARIANT;
}

/** Fläche der Wildschaden Doku aus dem Parameter hektar: Das Paket gilt bis 5 Hektar. */
export function kindFromHektar(service: ServiceId, hektar: number): string | undefined {
  if (service !== KITZ_SERVICE || !Number.isFinite(hektar) || hektar <= 0) return undefined;
  return hektar > 5 ? 'ueber-5' : 'bis-5';
}

export const KITZ_AREAS = [
  { id: 'bis-2', label: 'Bis 2 Hektar' },
  { id: '2-5', label: '2 bis 5 Hektar' },
  { id: '5-10', label: '5 bis 10 Hektar' },
  { id: 'ueber-10', label: 'Mehr als 10 Hektar' },
] as const;
export const KITZ_AREA_QUESTION = 'Wie groß ist die Fläche, die gemäht wird?';
export const MOWING_QUESTION = {
  question: 'Wann soll gemäht werden?',
  label: 'Mähtermin',
  hint: 'Steht der Termin noch nicht fest, lassen Sie das Feld leer. Wir stimmen ihn dann mit Ihnen ab.',
};

/* ---------- Art des Objekts und Preis ---------- */

/** true: Die gewählte Art liegt über dem Paket (zum Beispiel mehr als 5 Hektar Wildschaden). Der Richtpreis wird zum „ab“ Preis. */
export function isBeyondScope(service: ServiceId | undefined, kind: string | undefined): boolean {
  if (!service || !kind) return false;
  return questionsFor(service).kind.options.some((option) => option.id === kind && option.beyondScope === true);
}

/** true: Die Art des Objekts ändert den Richtpreis. Nur dann fragt der Rechner danach (Gebäudethermografie, Wildschaden Doku). */
export function kindAffectsPrice(service: ServiceId): boolean {
  return questionsFor(service).kind.options.some((option) => option.beyondScope === true);
}
