import { handleLead } from '@/server/lead';

/**
 * Annahme der Formulare (Anfragestrecke, Rückruf, Nachricht). Einzige dynamische Route, alle Seiten bleiben statisch.
 * Logik, Prüfung und Weitergabe: src/server/lead.ts. Umgebungsvariablen: GOLIVE.md im Wurzelordner.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return handleLead(request);
}
