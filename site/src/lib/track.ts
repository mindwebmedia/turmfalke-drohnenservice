/**
 * Messpunkte. track() ist bewusst leer: es ist KEIN Tracker eingebaut.
 * Wer später misst (zum Beispiel mit Einwilligung über einen Tag Manager), füllt nur diese eine Funktion.
 *
 * Ereignisse:
 *   cta_click          Klick auf einen CTA. props: intent, location, label, href
 *   phone_click        Klick auf eine Telefonnummer. props: location
 *   calculator_start   Erste Eingabe im Rechner. props: service
 *   calculator_result  Rechner zeigt einen Richtpreis. props: service, net, kind
 *   funnel_step        Schritt der Anfragestrecke erreicht. props: step (1 bis 4), service
 *   lead_submit        Anfrage abgeschickt. props: kind (funnel, callback, message), service, status
 */
export interface TrackEvents {
  cta_click: { intent: 'calculator' | 'callback' | 'sample' | 'phone' | 'link'; location: TrackLocation; label: string; href: string };
  phone_click: { location: TrackLocation };
  calculator_start: { service?: string };
  calculator_result: { service: string; net: number; kind: string };
  funnel_step: { step: 1 | 2 | 3 | 4; service?: string };
  lead_submit: { kind: 'funnel' | 'callback' | 'message'; service?: string; status: 'sent' | 'preview' | 'unconfigured' | 'error' };
}

/** Wo auf der Seite der Klick passiert ist. */
export type TrackLocation = 'header' | 'mobile-nav' | 'hero' | 'block' | 'pricing' | 'final' | 'footer' | 'text' | 'calculator' | 'funnel' | 'contact';

export type TrackEventName = keyof TrackEvents;

export function track<E extends TrackEventName>(event: E, props: TrackEvents[E]): void {
  // Absichtlich leer. Kein Tracker, kein Netzwerkzugriff.
  void event;
  void props;
}
