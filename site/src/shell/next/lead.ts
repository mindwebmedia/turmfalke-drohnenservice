import { siteConfig } from '@config';
import type { SubmitLead } from '../contract';

/**
 * Versand der Next Hülle: POST als JSON an siteConfig.forms.endpoint (Standard /api/anfrage, src/app/api/anfrage/route.ts).
 *
 *   200 { status: 'sent' }          angenommen, die Strecke wechselt zur Danke Seite
 *   503 { status: 'unconfigured' }  auf dem Server ist kein Versandweg eingerichtet: ehrlicher Hinweis mit Telefon und E-Mail
 *   sonst                           Fehler: Hinweis mit Telefon und E-Mail, die Eingaben bleiben stehen
 *
 * Ist forms.endpoint null, wird nichts gesendet (Ergebnis „unconfigured“).
 */
export const submitLead: SubmitLead = async (payload) => {
  const endpoint = siteConfig.forms.endpoint;
  if (!endpoint) return { status: 'unconfigured' };
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    let body: { status?: string; message?: string } | undefined;
    try {
      body = (await response.json()) as { status?: string; message?: string };
    } catch {
      body = undefined;
    }
    if (response.ok && body?.status === 'sent') return { status: 'sent' };
    if (body?.status === 'unconfigured') return { status: 'unconfigured' };
    return { status: 'error', message: body?.message ?? `Status ${response.status}` };
  } catch (error) {
    return { status: 'error', message: error instanceof Error ? error.message : 'Unbekannter Fehler' };
  }
};
