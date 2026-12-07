/** Annahme der Formulare: Route POST /api/anfrage (src/server/lead.ts) und Versand der Next Hülle. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { channelsFrom, contactProblems, emailFor, handleLead, MAX_BODY_BYTES, RateLimiter, toRecord, type LeadDeps, type LeadEnv } from '@/server/lead';
import { submitLead } from '@/shell/next/lead';
import type { LeadPayload } from '@/lib/lead';

const URL_BASE = 'https://www.turmfalke-drohnenservice.de';

interface Call {
  url: string;
  init: RequestInit;
  body: Record<string, unknown>;
}

function setup(env: LeadEnv, answer: (url: string) => number = () => 200, limit = 5) {
  const calls: Call[] = [];
  const logs: string[] = [];
  const deps: LeadDeps = {
    env,
    fetch: async (url, init = {}) => {
      calls.push({ url, init, body: JSON.parse(String(init.body)) as Record<string, unknown> });
      return new Response('{}', { status: answer(url) });
    },
    now: () => Date.parse('2026-12-07T10:00:00Z'),
    limiter: new RateLimiter(limit, 600_000),
    newId: () => 'test-id',
    log: (line) => logs.push(line),
  };
  return { deps, calls, logs };
}

const funnel = (patch: Partial<LeadPayload> = {}, fields: Record<string, string> = {}): LeadPayload => ({
  kind: 'funnel',
  service: 'pv-thermografie',
  fields: { aktion: 'Festpreis', name: 'Erika Muster', email: 'erika@example.com', ort: 'Ottweiler', ...fields },
  estimateNet: 690,
  meta: { path: '/anfrage', honeypot: '', elapsedMs: 12_000 },
  ...patch,
});

function request(body: unknown, headers: Record<string, string> = {}): Request {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request(`${URL_BASE}/api/anfrage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: URL_BASE, host: 'www.turmfalke-drohnenservice.de', 'x-forwarded-for': '203.0.113.7', ...headers },
    body: text,
  });
}

const WEBHOOK: LeadEnv = { LEAD_WEBHOOK_URL: 'https://n8n.example.com/webhook/lead', LEAD_WEBHOOK_SECRET: 'geheim' };
const RESEND: LeadEnv = { RESEND_API_KEY: 're_test', LEAD_TO_EMAIL: 'anfragen@example.com, joel@example.com', LEAD_FROM_EMAIL: 'Turmfalke <anfrage@example.com>' };

test('ohne Umgebungsvariablen: 503 unconfigured, nichts wird gesendet', async () => {
  const { deps, calls, logs } = setup({});
  const response = await handleLead(request(funnel()), deps);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: 'unconfigured', message: 'Der Versand ist noch nicht eingerichtet.' });
  assert.equal(calls.length, 0);
  assert.match(logs.join('\n'), /kein Versandweg/);
});

test('Webhook: JSON mit Leistung, Feldern und Bearer Geheimnis', async () => {
  const { deps, calls } = setup(WEBHOOK);
  const response = await handleLead(request(funnel()), deps);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'sent' });
  assert.equal(calls.length, 1);
  const [call] = calls;
  assert.equal(call!.url, WEBHOOK.LEAD_WEBHOOK_URL);
  assert.equal((call!.init.headers as Record<string, string>)['authorization'], 'Bearer geheim');
  assert.equal(call!.body['kind'], 'funnel');
  assert.equal(call!.body['service'], 'pv-thermografie');
  assert.equal(call!.body['serviceLabel'], 'PV Thermografie');
  assert.equal(call!.body['estimateNet'], 690);
  assert.equal(call!.body['id'], 'test-id');
  assert.equal(call!.body['receivedAt'], '2026-12-07T10:00:00.000Z');
  assert.deepEqual(call!.body['fields'], { aktion: 'Festpreis', name: 'Erika Muster', email: 'erika@example.com', ort: 'Ottweiler' });
});

test('Resend: E-Mail an alle Empfänger, Antwort an die Adresse aus dem Formular', async () => {
  const { deps, calls } = setup(RESEND);
  const response = await handleLead(request(funnel()), deps);
  assert.equal(response.status, 200);
  assert.equal(calls.length, 1);
  const [call] = calls;
  assert.equal(call!.url, 'https://api.resend.com/emails');
  assert.equal((call!.init.headers as Record<string, string>)['authorization'], 'Bearer re_test');
  assert.deepEqual(call!.body['to'], ['anfragen@example.com', 'joel@example.com']);
  assert.equal(call!.body['from'], 'Turmfalke <anfrage@example.com>');
  assert.equal(call!.body['reply_to'], 'erika@example.com');
  assert.equal(call!.body['subject'], 'Anfrage, PV Thermografie: Erika Muster');
  assert.match(String(call!.body['text']), /ort: Ottweiler/);
  assert.equal(call!.body['html'], undefined);
});

test('beide Wege: ein Erfolg genügt, beide gescheitert ergibt 502', async () => {
  const partly = setup({ ...WEBHOOK, ...RESEND }, (url) => (url.includes('resend') ? 200 : 500));
  const ok = await handleLead(request(funnel()), partly.deps);
  assert.equal(ok.status, 200);
  assert.equal(partly.calls.length, 2);
  assert.match(partly.logs.join('\n'), /FEHLER\twebhook\twebhook 500/);
  assert.doesNotMatch(partly.logs.join('\n'), /Erika|example\.com/, 'keine Inhalte im Protokoll');

  const none = setup({ ...WEBHOOK, ...RESEND }, () => 500);
  const failed = await handleLead(request(funnel()), none.deps);
  assert.equal(failed.status, 502);
  assert.equal(((await failed.json()) as { status: string }).status, 'error');
});

test('Netzfehler beim Webhook wird zum Fehler, nicht zum Absturz', async () => {
  const { deps } = setup(WEBHOOK);
  deps.fetch = async () => {
    throw new Error('getaddrinfo ENOTFOUND');
  };
  const response = await handleLead(request(funnel()), deps);
  assert.equal(response.status, 502);
});

test('Honeypot und zu schnelles Ausfüllen: 422, nichts wird gesendet', async () => {
  const { deps, calls } = setup(WEBHOOK);
  const trap = await handleLead(request(funnel({ meta: { path: '/anfrage', honeypot: 'https://spam.example', elapsedMs: 12_000 } })), deps);
  assert.equal(trap.status, 422);
  const fast = await handleLead(request(funnel({ meta: { path: '/anfrage', honeypot: '', elapsedMs: 800 } })), deps);
  assert.equal(fast.status, 422);
  assert.equal(calls.length, 0);
});

test('Prüfung: Name, Kontaktweg je Art, unbekannte Felder und Leistungen', async () => {
  const { deps, calls } = setup(WEBHOOK, () => 200, 100);
  const status = async (payload: unknown) => (await handleLead(request(payload), deps)).status;
  assert.equal(await status(funnel({}, { name: 'E' })), 400);
  assert.equal(await status({ ...funnel(), fields: { name: 'Erika Muster' } }), 400, 'Strecke ohne E-Mail und Telefon');
  assert.equal(await status({ ...funnel(), kind: 'callback', fields: { name: 'Erika Muster', email: 'erika@example.com' } }), 400, 'Rückruf ohne Telefon');
  assert.equal(await status({ ...funnel(), kind: 'message', fields: { name: 'Erika Muster', email: 'erika@example.com' } }), 400, 'Nachricht ohne Text');
  assert.equal(await status(funnel({}, { email: 'keine-adresse' })), 400);
  assert.equal(await status(funnel({}, { telefon: 'abc' })), 400);
  assert.equal(await status({ ...funnel(), service: 'gibt-es-nicht' }), 400);
  assert.equal(await status({ ...funnel(), extra: true }), 400);
  assert.equal(await status('{kein json'), 400);
  assert.equal(calls.length, 0);
  assert.equal(await status({ ...funnel(), kind: 'callback', fields: { name: 'Erika Muster', telefon: '0151 2345678' } }), 200);
  assert.equal(await status({ ...funnel(), kind: 'message', service: undefined, fields: { name: 'Erika Muster', email: 'erika@example.com', nachricht: 'Bitte um Rückruf.' } }), 200);
});

test('nur JSON, nur gleiche Herkunft, Größe begrenzt', async () => {
  const { deps } = setup(WEBHOOK);
  assert.equal((await handleLead(request(funnel(), { 'content-type': 'text/plain' }), deps)).status, 415);
  assert.equal((await handleLead(request(funnel(), { origin: 'https://boese.example' }), deps)).status, 403);
  const huge = funnel({}, { nachricht: 'x'.repeat(MAX_BODY_BYTES) });
  assert.equal((await handleLead(request(huge), deps)).status, 413);
});

test('Begrenzung: die sechste Anfrage derselben Adresse in 10 Minuten bekommt 429 mit Retry-After', async () => {
  const { deps } = setup(WEBHOOK);
  for (let index = 0; index < 5; index += 1) assert.equal((await handleLead(request(funnel()), deps)).status, 200);
  const limited = await handleLead(request(funnel()), deps);
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  const other = await handleLead(request(funnel(), { 'x-forwarded-for': '198.51.100.9' }), deps);
  assert.equal(other.status, 200, 'andere Adresse bleibt frei');
});

test('Begrenzung: Fenster läuft ab', () => {
  const limiter = new RateLimiter(2, 1000);
  assert.equal(limiter.take('a', 0), true);
  assert.equal(limiter.take('a', 10), true);
  assert.equal(limiter.take('a', 20), 1);
  assert.equal(limiter.take('a', 1011), true);
});

test('Umgebung: unvollständige Angaben gelten als nicht eingerichtet, Webhook nur über https', () => {
  assert.deepEqual(channelsFrom({ RESEND_API_KEY: 're_x', LEAD_TO_EMAIL: 'a@example.com' }), {});
  assert.deepEqual(channelsFrom({ LEAD_WEBHOOK_URL: 'http://n8n.example.com/hook' }), {});
  assert.deepEqual(channelsFrom({ LEAD_WEBHOOK_URL: 'http://127.0.0.1:9050/hook' }), { webhook: { url: 'http://127.0.0.1:9050/hook' } });
  assert.deepEqual(channelsFrom({ LEAD_WEBHOOK_URL: '  ' }), {});
});

test('E-Mail Text: nur Text, Zeilenumbrüche im Betreff entfernt', () => {
  const lead = { ...funnel({}, { name: 'Erika\nMuster' }), service: 'dachinspektion' as const };
  const problems = contactProblems(lead);
  assert.deepEqual(problems, []);
  const mail = emailFor(toRecord(lead, 0, 'x'));
  assert.equal(mail.subject, 'Anfrage, Dachinspektion: Erika Muster');
  assert.match(mail.text, /Richtpreis netto: 690,00 €/);
});

test('Next Hülle: Antworten der Route werden zu sent, unconfigured und error', async () => {
  const original = globalThis.fetch;
  const answers: [number, unknown][] = [
    [200, { status: 'sent' }],
    [503, { status: 'unconfigured' }],
    [429, { status: 'error', message: 'Zu viele Anfragen' }],
    [500, 'kein json'],
  ];
  const seen: string[] = [];
  try {
    for (const [status, body] of answers) {
      globalThis.fetch = (async (input: string) => {
        seen.push(input);
        return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
      }) as typeof fetch;
      const result = await submitLead(funnel());
      if (status === 200) assert.deepEqual(result, { status: 'sent' });
      else if (status === 503) assert.deepEqual(result, { status: 'unconfigured' });
      else assert.equal(result.status, 'error');
    }
    globalThis.fetch = (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch;
    assert.deepEqual(await submitLead(funnel()), { status: 'error', message: 'Failed to fetch' });
  } finally {
    globalThis.fetch = original;
  }
  assert.deepEqual([...new Set(seen)], ['/api/anfrage']);
});
