import { siteConfig } from '@config';
import type { SubmitLead } from '../contract';

/**
 * Versand der Next Hülle. Sendet an siteConfig.forms.endpoint.
 * Solange kein Ziel eingerichtet ist, wird nichts gesendet und das Formular sagt das ehrlich.
 */
export const submitLead: SubmitLead = async (payload) => {
  const endpoint = siteConfig.forms.endpoint;
  if (!endpoint) return { status: 'unconfigured' };
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return response.ok ? { status: 'sent' } : { status: 'error', message: `Status ${response.status}` };
  } catch (error) {
    return { status: 'error', message: error instanceof Error ? error.message : 'Unbekannter Fehler' };
  }
};
