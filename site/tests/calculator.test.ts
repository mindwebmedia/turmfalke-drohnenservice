/** Rechner, Vorbelegung der Strecke und Zusammenfassung. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SERVICE_IDS, siteConfig } from '@config';
import { calculatorFields, funnelParamsFor, initialState, resultSubject, serviceChoices, startState, withCalcVariant } from '@/features/calculator/model';
import { readPrefill } from '@/features/funnel/prefill';
import { mergePrefill, sanitizeAnswers } from '@/features/funnel/steps';
import { leadFields, summaryRows } from '@/features/funnel/summary';
import { EMPTY_ANSWERS, EMPTY_CONTACT, type FunnelAnswers } from '@/features/funnel/types';
import { isBeyondScope, kindAffectsPrice } from '@/features/shared/questions';
import { quoteFor } from '@/features/shared/quote';

const answers = (partial: Partial<FunnelAnswers>): FunnelAnswers => ({ ...EMPTY_ANSWERS, ...partial });

test('Rechner fragt je Leistung nur, was den Preis ändert', () => {
  assert.deepEqual(calculatorFields({ service: 'pv-thermografie' }), { variant: false, quantity: true, options: false, kind: false });
  assert.deepEqual(calculatorFields({ service: 'dachinspektion' }), { variant: false, quantity: true, options: true, kind: false });
  assert.deepEqual(calculatorFields({ service: 'gebaeudethermografie' }), { variant: false, quantity: false, options: false, kind: true }, 'Gebäudethermografie braucht eine Eingabe');
  assert.deepEqual(calculatorFields({ service: 'baudokumentation' }), { variant: true, quantity: false, options: false, kind: false });
  assert.deepEqual(calculatorFields({ service: 'wild-und-landwirtschaft', variant: 'wildschaden' }), { variant: true, quantity: false, options: false, kind: true });
  assert.deepEqual(calculatorFields({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung' }), { variant: true, quantity: false, options: false, kind: false });
  assert.equal(kindAffectsPrice('luftaufnahmen'), false);
});

test('Rechner startet mit Startwerten und zeigt sofort einen Preis', () => {
  for (const service of SERVICE_IDS) {
    const state = initialState(service, '66564');
    assert.equal(state.place, '66564', 'Ort bleibt beim Wechsel der Leistung');
    const quote = quoteFor(state);
    assert.ok(quote.lines.length >= 2, `${service}: Grundpaket und Anfahrt`);
    assert.equal(quote.lines[0]?.kind, 'grundpaket');
  }
  assert.equal(quoteFor(initialState('pv-thermografie')).net, 690);
  assert.equal(quoteFor(initialState('dachinspektion')).net, 590);
  assert.equal(initialState('gebaeudethermografie').kind, 'einfamilienhaus');
  assert.equal(initialState('baudokumentation').variant, 'monatlich');
});

test('Gebäudethermografie: größere Objekte „auf Anfrage“ als ab Preis', () => {
  const small = quoteFor({ ...initialState('gebaeudethermografie'), kind: 'mehrfamilienhaus' });
  assert.equal(small.from, false);
  assert.equal(small.net, 590);
  const large = quoteFor({ ...initialState('gebaeudethermografie'), kind: 'gross' });
  assert.equal(large.from, true);
  assert.equal(large.net, 590);
  const line = large.lines.find((item) => item.kind === 'menge');
  assert.equal(line?.text, 'auf Anfrage');
  assert.equal(line?.label, 'Halle, Wohnanlage oder mehrere Gebäude');
  assert.equal(isBeyondScope('wild-und-landwirtschaft', 'ueber-5'), true);
  assert.equal(isBeyondScope('wild-und-landwirtschaft', 'bis-5'), false);
  // Kitzrettung bleibt kostenlos, auch mit einer alten Angabe zur Fläche.
  assert.equal(quoteFor({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung', kind: 'ueber-5' }).free, true);
});

test('Variante wechseln: Kitzrettung ohne Art, zurück zur Wildschaden Doku mit Startwert', () => {
  const wild = initialState('wild-und-landwirtschaft');
  assert.equal(wild.kind, 'bis-5');
  const kitz = withCalcVariant({ ...wild, kind: 'ueber-5' }, 'kitzrettung');
  assert.equal(kitz.kind, undefined);
  assert.equal(withCalcVariant(kitz, 'wildschaden').kind, 'bis-5');
});

test('Auswahl der Leistungen aus dem Block', () => {
  assert.equal(serviceChoices({}).length, SERVICE_IDS.length);
  assert.deepEqual(serviceChoices({ service: 'dachinspektion' }), []);
  assert.deepEqual(serviceChoices({ service: 'dachinspektion', services: ['dachinspektion', 'gebaeudethermografie'] }), ['dachinspektion', 'gebaeudethermografie']);
});

test('Weiter in die Strecke: alle Angaben als Parameter, die Strecke liest sie wieder', () => {
  const state = { ...initialState('dachinspektion', '54290'), quantity: 1500, options: ['waermebild'] };
  const params = funnelParamsFor(state, 'brutto');
  assert.deepEqual(params, { leistung: 'dachinspektion', variante: undefined, m2: '1500', optionen: 'waermebild', objekt: undefined, ort: '54290', kunde: 'privat' });
  for (const key of Object.keys(params)) assert.ok((siteConfig.funnelParams as readonly string[]).includes(key), `Parameter ${key} ist erlaubt`);
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined)) as Record<string, string>;
  const prefill = readPrefill(clean);
  assert.deepEqual(mergePrefill(undefined, prefill), { service: 'dachinspektion', options: ['waermebild'], place: '54290', quantity: 1500 });
  assert.equal(prefill.customer, 'privat');

  const gebaeude = funnelParamsFor({ ...initialState('gebaeudethermografie'), kind: 'gross' }, 'netto');
  assert.equal(gebaeude.objekt, 'gross');
  assert.equal(mergePrefill(undefined, readPrefill({ leistung: 'gebaeudethermografie', objekt: 'gross' })).kind, 'gross');
});

test('Vorbelegung: Wildschaden Fläche aus hektar, unbekannte Werte fallen weg', () => {
  assert.equal(readPrefill({ leistung: 'wild-und-landwirtschaft', hektar: '8' }).kind, 'ueber-5');
  assert.equal(readPrefill({ leistung: 'wild-und-landwirtschaft', hektar: '2,5' }).kind, 'bis-5');
  assert.equal(readPrefill({ leistung: 'gebaeudethermografie', objekt: 'schloss' }).kind, undefined);
  assert.equal(readPrefill({ leistung: 'dachinspektion', objekt: 'gross' }).kind, undefined, 'Leistungen mit Mengenfeld fragen nicht nach der Art');
  assert.equal(readPrefill({ leistung: 'gibt-es-nicht' }).service, undefined);
  assert.equal(readPrefill({ ort: 'x'.repeat(500) }).place?.length, 120);
  assert.deepEqual(sanitizeAnswers(answers({ service: 'gebaeudethermografie', kind: 'gross' })).kind, 'gross');
});

test('Satz über dem Ergebnis nennt Leistung, Menge und Ort', () => {
  assert.equal(resultSubject({ ...initialState('dachinspektion'), quantity: 1500 }, 'Trier'), 'Dachinspektion, 1.500\u00a0m², in Trier');
  assert.equal(resultSubject(initialState('baudokumentation')), 'Baudokumentation, Ein Flug im Monat');
  assert.equal(resultSubject({ ...initialState('gebaeudethermografie'), kind: 'gross' }), 'Gebäudethermografie, Halle, Wohnanlage oder mehrere Gebäude');
});

test('Zusammenfassung und Anfrage: nur beantwortete Fragen, Kitzrettung ohne Zeitraum', () => {
  const dach = answers({ service: 'dachinspektion', quantity: 300, options: [], place: '66564', period: 'bald' });
  const rows = summaryRows(dach, '66564, direkt bei Ottweiler', 'netto');
  assert.deepEqual(
    rows.map((row) => [row.label, row.value]),
    [
      ['Leistung', 'Dachinspektion'],
      ['Dachfläche', '300 m²'],
      ['Dazu', 'keine Zusätze'],
      ['Ort', '66564, direkt bei Ottweiler'],
      ['Zeitraum', 'So bald wie möglich'],
      ['Auftrag', 'Unternehmen'],
    ],
  );
  const fields = leadFields(dach, { ...EMPTY_CONTACT, name: ' Test Person ', email: 'test@example.com' }, quoteFor({ ...dach, service: 'dachinspektion' }), '66564', 'netto', 'festpreis');
  assert.equal(fields.aktion, 'Festpreis');
  assert.equal(fields.name, 'Test Person');
  assert.equal(fields.richtpreis, '590\u00a0€ zzgl. USt.');
  assert.equal(fields.telefon, undefined, 'leere Felder fehlen');

  const kitz = answers({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung', kitzArea: '2-5', place: '66564', mowingDate: '2027-05-14' });
  const kitzRows = summaryRows(kitz, '66564', 'netto');
  assert.ok(kitzRows.some((row) => row.label === 'Mähtermin' && row.value === '14.05.2027'));
  assert.ok(!kitzRows.some((row) => row.label === 'Zeitraum' || row.label === 'Auftrag'));
  assert.equal(leadFields(kitz, { ...EMPTY_CONTACT, name: 'A B', phone: '0151 1234567' }, quoteFor({ ...kitz, service: 'wild-und-landwirtschaft' }), '66564', 'netto', 'festpreis').richtpreis, 'kostenlos');
  assert.equal(leadFields(dach, EMPTY_CONTACT, undefined, '', 'netto', 'rueckruf').aktion, 'Rückruf');
});

test('Rechenbeispiel: Startwerte aus dem Block, unpassende Werte fallen weg', () => {
  const pv = startState('pv-thermografie', { quantity: 300, place: 'Trier', variant: 'film', options: ['waermebild'] });
  assert.deepEqual(pv, { service: 'pv-thermografie', options: [], place: 'Trier', quantity: 300 });
  assert.equal(quoteFor(pv).net, 990);
  const dach = startState('dachinspektion', { quantity: 1200, options: ['waermebild', 'x'] });
  assert.deepEqual(dach.options, ['waermebild']);
  assert.equal(quoteFor(dach).net, 590 + 700 * 0.4 + 150);
  assert.equal(startState('gebaeudethermografie', { kind: 'gross' }).kind, 'gross');
  assert.equal(startState('gebaeudethermografie', { kind: 'schloss' }).kind, 'einfamilienhaus');
  assert.equal(startState('baudokumentation', { variant: 'woechentlich' }).variant, 'woechentlich');
  assert.deepEqual(startState('luftaufnahmen', undefined), initialState('luftaufnahmen'));
});
