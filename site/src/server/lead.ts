/**
 * Annahme von Anfragen aus Anfragestrecke, Rückruf und Nachricht (Route POST /api/anfrage, src/app/api/anfrage/route.ts).
 * Nur Server. Kein Framework Import, damit die Tests die Funktion direkt aufrufen können (tests/lead-route.test.ts).
 *
 * Ablauf
 *   1. Begrenzung je IP Adresse (Standard 5 Anfragen in 10 Minuten, je laufender Instanz) und gesamt je Instanz.
 *   2. Nur gleiche Herkunft (Kopfzeile Origin), nur JSON, höchstens 32 KB.
 *   3. Prüfung mit zod: Art, Leistung, Felder, Kontakt (Name, dazu E-Mail oder Telefon je nach Art).
 *   4. Schutz ohne Captcha: Honeypot Feld leer, Formular nicht schneller als MIN_FILL_MS ausgefüllt.
 *   5. Weitergabe an alle eingerichteten Wege, gleichzeitig:
 *        LEAD_WEBHOOK_URL                         POST als JSON (zum Beispiel n8n), optional LEAD_WEBHOOK_SECRET als Bearer
 *        RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL   E-Mail über die API von Resend
 *      Erfolg, sobald ein Weg angenommen hat. Scheitern alle: Fehler 502, das Formular nennt die Telefonnummer.
 *   6. Ohne eingerichteten Weg: 503 mit Status „unconfigured“. Das Formular sagt ehrlich, dass der Versand noch nicht
 *      eingerichtet ist, und nennt Telefon und E-Mail. Es wird nie etwas still verschluckt.
 *
 * Antwort immer JSON: { status: 'sent' | 'unconfigured' | 'error', code?, message? }.
 * Datenschutz: Protokolliert werden nur Status und Codes, nie Inhalte der Felder.
 */
import { z } from 'zod';
import { siteConfig, SERVICE_IDS } from '@config';
import { MIN_FILL_MS, type LeadKind } from '@/lib/lead';

export const MAX_BODY_BYTES = 32 * 1024;
const DELIVERY_TIMEOUT_MS = 8000;
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

/* ------------------------------------------------------------------ Umgebung */

export interface LeadEnv {
  LEAD_WEBHOOK_URL?: string;
  LEAD_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  /** Anfragen je IP Adresse im Zeitfenster. Standard 5. */
  LEAD_RATE_LIMIT?: string;
  /** Zeitfenster der Begrenzung in Sekunden. Standard 600. */
  LEAD_RATE_WINDOW_SECONDS?: string;
}

export interface DeliveryChannels {
  webhook?: { url: string; secret?: string };
  email?: { apiKey: string; to: string[]; from: string };
}

const clean = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

/** Webhook nur über https. http nur für Tests auf dem eigenen Rechner (localhost, 127.0.0.1). */
function webhookAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname));
  } catch {
    return false;
  }
}

/** Eingerichtete Wege aus den Umgebungsvariablen. Unvollständige Angaben gelten als nicht eingerichtet. */
export function channelsFrom(env: LeadEnv): DeliveryChannels {
  const url = clean(env.LEAD_WEBHOOK_URL);
  const apiKey = clean(env.RESEND_API_KEY);
  const to = (clean(env.LEAD_TO_EMAIL) ?? '').split(',').map((item) => item.trim()).filter(Boolean);
  const from = clean(env.LEAD_FROM_EMAIL);
  const secret = clean(env.LEAD_WEBHOOK_SECRET);
  return {
    ...(url && webhookAllowed(url) ? { webhook: { url, ...(secret ? { secret } : {}) } } : {}),
    ...(apiKey && to.length > 0 && from ? { email: { apiKey, to, from } } : {}),
  };
}

/* ------------------------------------------------------------------ Begrenzung */

/** Einfache Begrenzung im Speicher (gleitendes Fenster). Gilt je laufender Instanz, nicht über Instanzen hinweg. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  private all: number[] = [];

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly globalLimit: number = limit * 20,
  ) {}

  /** true: Anfrage erlaubt (und gezählt). Sonst die Sekunden bis zur nächsten freien Anfrage. */
  take(key: string, now: number): true | number {
    const since = now - this.windowMs;
    this.all = this.all.filter((time) => time > since);
    const own = (this.hits.get(key) ?? []).filter((time) => time > since);
    if (own.length >= this.limit) return Math.max(1, Math.ceil((own[0]! + this.windowMs - now) / 1000));
    if (this.all.length >= this.globalLimit) return Math.max(1, Math.ceil((this.all[0]! + this.windowMs - now) / 1000));
    own.push(now);
    this.all.push(now);
    this.hits.set(key, own);
    if (this.hits.size > 5000) {
      for (const [entry, times] of this.hits) if (times.every((time) => time <= since)) this.hits.delete(entry);
    }
    return true;
  }
}

/* ------------------------------------------------------------------ Prüfung */

const LeadSchema = z.strictObject({
  kind: z.enum(['funnel', 'callback', 'message']),
  service: z.enum(SERVICE_IDS).optional(),
  fields: z
    .record(z.string().min(1).max(60), z.string().max(5000))
    .refine((fields) => Object.keys(fields).length <= 40, 'zu viele Felder'),
  estimateNet: z.number().finite().nonnegative().max(10_000_000).optional(),
  meta: z.strictObject({
    path: z.string().max(300),
    honeypot: z.string().max(500),
    elapsedMs: z.number().finite().nonnegative(),
  }),
});

export type ValidLead = z.infer<typeof LeadSchema>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Fachliche Prüfung wie im Formular: Name, dazu je nach Art E-Mail oder Telefon. Liefert Feldnamen mit Problemen. */
export function contactProblems(lead: ValidLead): string[] {
  const value = (key: string) => (lead.fields[key] ?? '').trim();
  const problems: string[] = [];
  const email = value('email');
  const phone = value('telefon');
  if (value('name').length < 2) problems.push('name');
  if (email && !EMAIL.test(email)) problems.push('email');
  if (phone && (/[a-zäöüß]/i.test(phone) || phone.replace(/\D/g, '').length < 6)) problems.push('telefon');
  if (lead.kind === 'callback' && !phone) problems.push('telefon');
  if (lead.kind === 'message') {
    if (!email) problems.push('email');
    if (!value('nachricht')) problems.push('nachricht');
  }
  if (lead.kind === 'funnel' && !email && !phone) problems.push('email');
  return [...new Set(problems)];
}

/* ------------------------------------------------------------------ Weitergabe */

const KIND_LABEL: Record<LeadKind, string> = { funnel: 'Anfrage', callback: 'Rückruf', message: 'Nachricht' };

export interface LeadRecord {
  type: 'lead';
  version: 1;
  id: string;
  receivedAt: string;
  site: string;
  kind: LeadKind;
  kindLabel: string;
  service?: string;
  serviceLabel?: string;
  estimateNet?: number;
  path: string;
  fields: Record<string, string>;
}

export function toRecord(lead: ValidLead, now: number, id: string): LeadRecord {
  const fields = Object.fromEntries(Object.entries(lead.fields).map(([key, value]) => [key, value.trim()]).filter(([, value]) => value !== ''));
  return {
    type: 'lead',
    version: 1,
    id,
    receivedAt: new Date(now).toISOString(),
    site: siteConfig.url,
    kind: lead.kind,
    kindLabel: KIND_LABEL[lead.kind],
    ...(lead.service ? { service: lead.service, serviceLabel: siteConfig.services[lead.service].label } : {}),
    ...(lead.estimateNet !== undefined ? { estimateNet: lead.estimateNet } : {}),
    path: lead.meta.path,
    fields,
  };
}

/** Betreff und Text der E-Mail. Nur Text, kein HTML aus Eingaben. */
export function emailFor(record: LeadRecord): { subject: string; text: string } {
  const who = record.fields['name'] ?? 'ohne Namen';
  const what = record.serviceLabel ? `, ${record.serviceLabel}` : '';
  const subject = `${record.kindLabel}${what}: ${who}`.replace(/[\r\n]+/g, ' ').slice(0, 180);
  const lines = [
    `${record.kindLabel} über ${siteConfig.domain}`,
    '',
    ...Object.entries(record.fields).map(([key, value]) => `${key}: ${value}`),
    '',
    ...(record.estimateNet !== undefined ? [`Richtpreis netto: ${record.estimateNet.toFixed(2).replace('.', ',')} €`] : []),
    `Seite: ${record.site}${record.path}`,
    `Eingang: ${record.receivedAt}`,
    `Kennung: ${record.id}`,
  ];
  return { subject, text: lines.join('\n') };
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

async function deliverWebhook(fetcher: FetchLike, channel: NonNullable<DeliveryChannels['webhook']>, record: LeadRecord): Promise<void> {
  const response = await fetcher(channel.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': 'turmfalke-lead/1',
      ...(channel.secret ? { authorization: `Bearer ${channel.secret}` } : {}),
    },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`webhook ${response.status}`);
}

async function deliverEmail(fetcher: FetchLike, channel: NonNullable<DeliveryChannels['email']>, record: LeadRecord): Promise<void> {
  const { subject, text } = emailFor(record);
  const replyTo = record.fields['email'];
  const response = await fetcher(RESEND_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${channel.apiKey}`, 'idempotency-key': `lead-${record.id}` },
    body: JSON.stringify({
      from: channel.from,
      to: channel.to,
      subject,
      text,
      ...(replyTo && EMAIL.test(replyTo) ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`resend ${response.status}`);
}

/* ------------------------------------------------------------------ Annahme */

export interface LeadDeps {
  env: LeadEnv;
  fetch: FetchLike;
  now: () => number;
  limiter: RateLimiter;
  newId: () => string;
  log: (line: string) => void;
}

let sharedLimiter: RateLimiter | undefined;

/** Standard: echte Umgebung, globales fetch, eine Begrenzung je Instanz. */
export function defaultDeps(env: LeadEnv = process.env as LeadEnv): LeadDeps {
  const limit = Number(env.LEAD_RATE_LIMIT ?? 5) || 5;
  const windowSeconds = Number(env.LEAD_RATE_WINDOW_SECONDS ?? 600) || 600;
  sharedLimiter ??= new RateLimiter(limit, windowSeconds * 1000);
  return {
    env,
    fetch: (input, init) => fetch(input, init),
    now: () => Date.now(),
    limiter: sharedLimiter,
    newId: () => crypto.randomUUID(),
    log: (line) => console.error(line),
  };
}

type Outcome = { status: 'sent' } | { status: 'unconfigured'; message: string } | { status: 'error'; code: string; message: string };

function reply(httpStatus: number, body: Outcome, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status: httpStatus,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

const error = (httpStatus: number, code: string, message: string, headers?: Record<string, string>) => reply(httpStatus, { status: 'error', code, message }, headers);

/** Erste IP Adresse aus den Kopfzeilen des Hosters (Vercel setzt x-forwarded-for und x-real-ip). */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unbekannt';
}

/** Gleiche Herkunft: Origin (falls gesendet) muss zum Host der Anfrage passen. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function handleLead(request: Request, deps: LeadDeps = defaultDeps()): Promise<Response> {
  const now = deps.now();
  const allowed = deps.limiter.take(clientKey(request), now);
  if (allowed !== true) {
    deps.log('LEAD\t429\tBegrenzung');
    return error(429, 'rate-limit', 'Zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es später noch einmal oder rufen Sie an.', { 'retry-after': String(allowed) });
  }
  if (!sameOrigin(request)) return error(403, 'origin', 'Anfrage von einer fremden Seite.');
  if (!(request.headers.get('content-type') ?? '').toLowerCase().includes('application/json')) {
    return error(415, 'content-type', 'Erwartet wird JSON.');
  }
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return error(413, 'too-large', 'Die Anfrage ist zu groß.');
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return error(413, 'too-large', 'Die Anfrage ist zu groß.');

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return error(400, 'invalid', 'Die Angaben sind unvollständig.');
  }
  const parsed = LeadSchema.safeParse(json);
  if (!parsed.success) return error(400, 'invalid', 'Die Angaben sind unvollständig.');
  const lead = parsed.data;
  if (lead.meta.honeypot.trim() !== '' || lead.meta.elapsedMs < MIN_FILL_MS) {
    deps.log('LEAD\t422\tSchutz');
    return error(422, 'rejected', 'Die Anfrage wurde nicht angenommen.');
  }
  const problems = contactProblems(lead);
  if (problems.length > 0) return error(400, 'invalid', `Bitte prüfen: ${problems.join(', ')}.`);

  const channels = channelsFrom(deps.env);
  if (!channels.webhook && !channels.email) {
    deps.log('LEAD\t503\tkein Versandweg eingerichtet (LEAD_WEBHOOK_URL oder RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL)');
    return reply(503, { status: 'unconfigured', message: 'Der Versand ist noch nicht eingerichtet.' });
  }

  const record = toRecord(lead, now, deps.newId());
  const jobs: { name: string; run: Promise<void> }[] = [];
  if (channels.webhook) jobs.push({ name: 'webhook', run: deliverWebhook(deps.fetch, channels.webhook, record) });
  if (channels.email) jobs.push({ name: 'email', run: deliverEmail(deps.fetch, channels.email, record) });
  const results = await Promise.allSettled(jobs.map((job) => job.run));
  const delivered = jobs.filter((_, index) => results[index]?.status === 'fulfilled').map((job) => job.name);
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      deps.log(`LEAD\tFEHLER\t${jobs[index]?.name}\t${reason}\t${record.id}`);
    }
  });
  if (delivered.length === 0) return error(502, 'delivery', 'Die Anfrage konnte nicht zugestellt werden.');
  deps.log(`LEAD\t200\t${delivered.join('+')}\t${record.id}`);
  return reply(200, { status: 'sent' });
}
