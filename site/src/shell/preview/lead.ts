import type { SubmitLead } from '../contract';

/**
 * Versand der Vorschau: es wird NIE etwas versendet. Hier steht bewusst kein Netzwerkzugriff.
 * Formulare zeigen danach den Satz „Vorschau: Die Anfrage wird hier nicht versendet.“
 */
export const submitLead: SubmitLead = async () => ({ status: 'preview' });
