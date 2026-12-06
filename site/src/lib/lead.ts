/**
 * Anfragen aus Formularen. Typen für beide Hüllen. Versand: @shell/lead.
 *
 * Schutz ohne Captcha (Briefing 10): Honeypot Feld und Zeitprüfung.
 *   meta.honeypot   muss leer sein (verstecktes Feld, das nur Bots ausfüllen)
 *   meta.elapsedMs  Zeit seit dem Laden des Formulars, unter MIN_FILL_MS gilt die Anfrage als Bot
 */
import type { ServiceId } from '@config';

export const MIN_FILL_MS = 3000;

export type LeadKind = 'funnel' | 'callback' | 'message';

export interface LeadPayload {
  kind: LeadKind;
  service?: ServiceId;
  /** Eingaben des Formulars, Schlüssel = name des Feldes. */
  fields: Record<string, string>;
  /** Richtpreis aus dem Rechner, falls vorhanden (netto in Euro). */
  estimateNet?: number;
  meta: {
    path: string;
    honeypot: string;
    elapsedMs: number;
  };
}

export type LeadResult =
  /** Die Anfrage wurde angenommen. */
  | { status: 'sent' }
  /** Vorschau: es wird nie etwas versendet. */
  | { status: 'preview' }
  /** Next Hülle ohne eingerichtetes Ziel (siteConfig.forms.endpoint ist null). */
  | { status: 'unconfigured' }
  | { status: 'error'; message: string };

/** Text für die Vorschau. Wortlaut ist vorgegeben. */
export const PREVIEW_NOTICE = 'Vorschau: Die Anfrage wird hier nicht versendet.';

export function looksLikeBot(payload: LeadPayload): boolean {
  return payload.meta.honeypot.trim() !== '' || payload.meta.elapsedMs < MIN_FILL_MS;
}
