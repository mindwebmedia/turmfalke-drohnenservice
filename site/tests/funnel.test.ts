/** Schrittlogik, Prüfung und Entwurf der Anfragestrecke. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SERVICE_IDS } from '@config';
import { DRAFT_MAX_AGE_MS, parseDraft, serializeDraft } from '@/features/funnel/draft';
import { buildScreens, isKitz, mergePrefill, nextLabel, progressFor, questionsForStep, sanitizeAnswers, screenIndexFor, withService, withVariant } from '@/features/funnel/steps';
import { EMPTY_ANSWERS, EMPTY_CONTACT, type ContactFields, type FunnelAnswers } from '@/features/funnel/types';
import { emailProblem, firstOpenIndex, phoneProblem, validateQuestion, validateScreen } from '@/features/funnel/validate';

const answers = (partial: Partial<FunnelAnswers>): FunnelAnswers => ({ ...EMPTY_ANSWERS, ...partial });
const contact = (partial: Partial<ContactFields>): ContactFields => ({ ...EMPTY_CONTACT, ...partial });

test('Fragen je Schritt: passend zur Leistung', () => {
  assert.deepEqual(questionsForStep(1, EMPTY_ANSWERS), ['service']);
  assert.deepEqual(questionsForStep(2, EMPTY_ANSWERS), []);
  assert.deepEqual(questionsForStep(2, answers({ service: 'pv-thermografie' })), ['size']);
  assert.deepEqual(questionsForStep(2, answers({ service: 'dachinspektion' })), ['size', 'options']);
  assert.deepEqual(questionsForStep(2, answers({ service: 'gebaeudethermografie' })), ['kind']);
  assert.deepEqual(questionsForStep(2, answers({ service: 'baudokumentation' })), ['variant', 'kind']);
  assert.deepEqual(questionsForStep(2, answers({ service: 'wild-und-landwirtschaft', variant: 'wildschaden' })), ['variant', 'kind']);
  assert.deepEqual(questionsForStep(3, answers({ service: 'pv-thermografie' })), ['place', 'period', 'customer']);
  assert.deepEqual(questionsForStep(4, EMPTY_ANSWERS), ['estimate', 'contact']);
  for (const service of SERVICE_IDS) assert.ok(questionsForStep(2, answers({ service })).length >= 1, service);
});

test('Kitzrettung: eigene kurze Strecke mit Fläche, Ort und Mähtermin', () => {
  const kitz = answers({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung' });
  assert.equal(isKitz(kitz), true);
  assert.equal(isKitz(answers({ service: 'wild-und-landwirtschaft', variant: 'wildschaden' })), false);
  assert.deepEqual(questionsForStep(2, kitz), ['variant', 'kitzArea']);
  assert.deepEqual(questionsForStep(3, kitz), ['place', 'mowingDate']);
  // Kein Zeitraum, keine Frage nach Unternehmen oder privat.
  assert.equal(buildScreens(kitz, false).length, 4);
  assert.deepEqual(validateQuestion('mowingDate', { ...kitz, mowingDate: '2026-05-01' }, EMPTY_CONTACT, 'festpreis', '2026-05-10'), { mowingDate: 'Der Mähtermin liegt in der Vergangenheit. Bitte prüfen Sie das Datum.' });
  assert.deepEqual(validateQuestion('mowingDate', { ...kitz, mowingDate: '2026-05-20' }, EMPTY_CONTACT, 'festpreis', '2026-05-10'), {});
  assert.deepEqual(validateQuestion('mowingDate', kitz, EMPTY_CONTACT), {});
});

test('Bildschirme: am Desktop einer je Schritt, am Handy einer je Frage', () => {
  const dach = answers({ service: 'dachinspektion', quantity: 300 });
  const wide = buildScreens(dach, false);
  assert.deepEqual(
    wide.map((screen) => screen.step),
    [1, 2, 3, 4],
  );
  assert.deepEqual(wide[2]?.questions, ['place', 'period', 'customer']);

  const compact = buildScreens(dach, true);
  assert.deepEqual(
    compact.map((screen) => `${screen.step}:${screen.questions.join('+')}`),
    ['1:service', '2:size', '2:options', '3:place', '3:period', '3:customer', '4:estimate', '4:contact'],
  );
  assert.ok(compact.every((screen) => screen.questions.length === 1));
  assert.deepEqual(
    compact.filter((screen) => screen.step === 3).map((screen) => [screen.part, screen.parts]),
    [
      [0, 3],
      [1, 3],
      [2, 3],
    ],
  );

  // Ohne Leistung gibt es trotzdem vier Schritte.
  assert.equal(buildScreens(EMPTY_ANSWERS, true).length, 7);
  assert.equal(screenIndexFor(compact, 3, 'period'), 4);
  assert.equal(screenIndexFor(compact, 3), 3);
  assert.equal(screenIndexFor(wide, 3, 'period'), 2);
  assert.equal(screenIndexFor(compact, 2, 'kind'), 1);
});

test('Fortschritt: startet über null, springt am Anfang schnell, wird nie kleiner, endet erst nach dem Senden', () => {
  for (const compact of [false, true]) {
    for (const service of SERVICE_IDS) {
      const screens = buildScreens(answers({ service }), compact);
      const values = screens.map((screen) => progressFor(screen));
      assert.ok(values[0]! >= 0.1, 'Start über null');
      assert.ok(values.at(-1)! < 1, 'vor dem Senden nie voll');
      for (let index = 1; index < values.length; index += 1) assert.ok(values[index]! > values[index - 1]!, `${service} ${compact}: ${values.join(', ')}`);
    }
  }
  const wide = buildScreens(answers({ service: 'pv-thermografie' }), false).map((screen) => progressFor(screen));
  assert.deepEqual(wide, [0.12, 0.45, 0.7, 0.88]);
  const jumps = wide.slice(1).map((value, index) => value - wide[index]!);
  assert.ok(jumps[0]! > jumps[1]! && jumps[1]! > jumps[2]!, 'früh große, später kleine Sprünge');
  assert.ok(1 - wide[3]! < jumps[2]!, 'der letzte Sprung ist der kleinste');
});

test('Buttons nennen ihr Ziel', () => {
  const compact = buildScreens(answers({ service: 'dachinspektion' }), true);
  assert.equal(nextLabel(compact, 0, false), 'Weiter zum Objekt');
  assert.equal(nextLabel(compact, 1, false), 'Weiter zur nächsten Frage');
  assert.equal(nextLabel(compact, 2, false), 'Weiter zu Ort und Zeitraum');
  assert.equal(nextLabel(compact, 5, false), 'Weiter zum Richtpreis');
  assert.equal(nextLabel(compact, 6, false), 'Weiter zu den Kontaktdaten');
  assert.equal(nextLabel(compact, 1, true), 'Weiter zum Richtpreis');
  const wide = buildScreens(answers({ service: 'dachinspektion' }), false);
  assert.deepEqual([0, 1, 2].map((index) => nextLabel(wide, index, false)), ['Weiter zum Objekt', 'Weiter zu Ort und Zeitraum', 'Weiter zum Richtpreis']);
});

test('Prüfung: jede Frage hat eine Meldung, die sagt, was fehlt', () => {
  assert.equal(validateQuestion('service', EMPTY_ANSWERS, EMPTY_CONTACT).service, 'Bitte wählen Sie eine Leistung.');
  assert.deepEqual(validateQuestion('service', answers({ service: 'luftaufnahmen' }), EMPTY_CONTACT), {});
  assert.equal(validateQuestion('variant', answers({ service: 'baudokumentation' }), EMPTY_CONTACT).variant, 'Bitte wählen Sie, wie oft wir fliegen sollen.');
  assert.deepEqual(validateQuestion('variant', answers({ service: 'baudokumentation', variant: 'monatlich' }), EMPTY_CONTACT), {});
  assert.match(validateQuestion('size', answers({ service: 'dachinspektion' }), EMPTY_CONTACT).size ?? '', /Dachfläche in m²/);
  assert.deepEqual(validateQuestion('size', answers({ service: 'dachinspektion', quantity: 80000 }), EMPTY_CONTACT), {});
  assert.ok(validateQuestion('kind', answers({ service: 'gebaeudethermografie' }), EMPTY_CONTACT).kind);
  assert.deepEqual(validateQuestion('kind', answers({ service: 'gebaeudethermografie', kind: 'anderes' }), EMPTY_CONTACT), {});
  assert.ok(validateQuestion('kitzArea', answers({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung' }), EMPTY_CONTACT).kitzArea);
  assert.ok(validateQuestion('period', EMPTY_ANSWERS, EMPTY_CONTACT).period);
  assert.deepEqual(validateQuestion('options', EMPTY_ANSWERS, EMPTY_CONTACT), {});
  assert.deepEqual(validateQuestion('customer', EMPTY_ANSWERS, EMPTY_CONTACT), {});
});

test('Prüfung Ort: Postleitzahl oder Ort, unvollständige Postleitzahl wird erklärt', () => {
  const place = (value: string) => validateQuestion('place', answers({ place: value }), EMPTY_CONTACT).place;
  assert.equal(place(''), 'Bitte geben Sie die Postleitzahl oder den Ort des Objekts an.');
  assert.equal(place('  '), 'Bitte geben Sie die Postleitzahl oder den Ort des Objekts an.');
  assert.equal(place('6656'), 'Eine Postleitzahl hat 5 Ziffern. Bitte prüfen Sie die Eingabe.');
  assert.equal(place('66564'), undefined);
  assert.equal(place('66 564'), undefined);
  assert.equal(place('Ottweiler'), undefined);
  assert.equal(place('66564 Ottweiler'), undefined);
});

test('Prüfung Kontakt: Name und E-Mail oder Telefon, Rückruf braucht Telefon', () => {
  const check = (fields: Partial<ContactFields>, action: 'festpreis' | 'rueckruf' = 'festpreis') => validateQuestion('contact', EMPTY_ANSWERS, contact(fields), action);
  assert.deepEqual(Object.keys(check({})).sort(), ['email', 'name']);
  assert.match(check({ name: 'Test Person' }).email ?? '', /E-Mail Adresse oder eine Telefonnummer/);
  assert.deepEqual(check({ name: 'Test Person', email: 'test@example.com' }), {});
  assert.deepEqual(check({ name: 'Test Person', phone: '0151 0000000' }), {});
  assert.deepEqual(check({ name: 'Test Person', email: 'test@example.com' }, 'rueckruf'), { phone: 'Für den Rückruf brauchen wir Ihre Telefonnummer.' });
  assert.deepEqual(check({ name: 'Test Person', phone: '+49 (151) 000-0000' }, 'rueckruf'), {});
  // Eine falsche freiwillige Angabe wird trotzdem gemeldet.
  assert.ok(check({ name: 'Test Person', email: 'test@example.com', phone: '12' }).phone);
});

test('Meldungen zur E-Mail und zum Telefon passen zum Fehler', () => {
  assert.equal(emailProblem(''), undefined);
  assert.equal(emailProblem('test@example.com'), undefined);
  assert.equal(emailProblem(' test@example.co.uk '), undefined);
  assert.match(emailProblem('test.example.com') ?? '', /fehlt das Zeichen @/);
  assert.match(emailProblem('test@') ?? '', /Hinter dem @ fehlt/);
  assert.match(emailProblem('test@example') ?? '', /Hinter dem @ fehlt/);
  assert.match(emailProblem('test@example.') ?? '', /Hinter dem @ fehlt/);
  assert.match(emailProblem('@example.com') ?? '', /Vor dem @ fehlt/);
  assert.match(emailProblem('te st@example.com') ?? '', /Leerzeichen/);
  assert.match(emailProblem('a@b@example.com') ?? '', /zwei Mal/);
  assert.equal(phoneProblem(''), undefined);
  assert.equal(phoneProblem('0151 44915708'), undefined);
  assert.equal(phoneProblem('+49 (0) 6824 / 12-34'), undefined);
  assert.match(phoneProblem('0151') ?? '', /sehr kurz/);
  assert.match(phoneProblem('null eins fünf') ?? '', /Buchstaben/);
  for (const message of [emailProblem('x'), emailProblem('x@'), phoneProblem('1')]) assert.doesNotMatch(message ?? '', /ungültig|Fehler|[–—]/i);
});

test('Weg durch die Strecke: erster offener Bildschirm', () => {
  const dach = answers({ service: 'dachinspektion', quantity: 300 });
  const screens = buildScreens(dach, true);
  assert.equal(firstOpenIndex(screens, dach, EMPTY_CONTACT), 3, 'Ort fehlt');
  const withPlace = { ...dach, place: '66564' };
  assert.equal(firstOpenIndex(screens, withPlace, EMPTY_CONTACT), 4, 'Zeitraum fehlt');
  const complete = { ...withPlace, period: 'bald' };
  assert.equal(firstOpenIndex(screens, complete, EMPTY_CONTACT), undefined);
  assert.deepEqual(Object.keys(validateScreen(buildScreens(dach, false)[2]!, dach, EMPTY_CONTACT)).sort(), ['period', 'place']);
});

test('Leistung und Variante wechseln: abhängige Antworten fallen weg, Ort und Zeitraum bleiben', () => {
  const start = answers({ service: 'dachinspektion', quantity: 800, options: ['waermebild'], place: '66564', period: 'bald' });
  assert.equal(withService(start, 'dachinspektion'), start);
  const pv = withService(start, 'pv-thermografie');
  assert.deepEqual(pv, { service: 'pv-thermografie', options: [], place: '66564', period: 'bald', quantity: 100 });
  const bau = withService(start, 'baudokumentation');
  assert.equal(bau.variant, undefined, 'Variante wird nicht vorbelegt');
  assert.equal(bau.quantity, undefined);

  const wild = answers({ service: 'wild-und-landwirtschaft', variant: 'wildschaden', kind: 'bis-5' });
  const kitz = withVariant(wild, 'kitzrettung');
  assert.equal(kitz.kind, undefined);
  assert.equal(isKitz(kitz), true);
});

test('Vorbelegung aus Rechner oder Link hat Vorrang vor dem Entwurf', () => {
  const draft = answers({ service: 'dachinspektion', quantity: 800, options: ['waermebild'], place: '54290', period: '4-wochen' });
  assert.deepEqual(mergePrefill(draft, { options: [] }), draft);
  assert.deepEqual(mergePrefill(draft, { service: 'dachinspektion', quantity: 1500, options: [] }), { ...draft, quantity: 1500 });
  assert.deepEqual(mergePrefill(draft, { service: 'pv-thermografie', quantity: 250, options: [], place: '66564' }), { service: 'pv-thermografie', options: [], place: '66564', period: '4-wochen', quantity: 250 });
  assert.deepEqual(mergePrefill(undefined, { service: 'baudokumentation', variant: '14-taegig', options: [] }), { service: 'baudokumentation', options: [], place: '', variant: '14-taegig' });
  assert.deepEqual(mergePrefill(undefined, { options: [] }), { options: [], place: '' });
});

test('Entwurf: speichern und lesen, mit Verfallsdatum und Schutz vor fremden Werten', () => {
  const now = 1_800_000_000_000;
  const draft = { answers: answers({ service: 'dachinspektion', quantity: 800, options: ['waermebild'], place: '66564', period: 'bald' }), position: { step: 3 as const, question: 'period' as const } };
  const raw = serializeDraft(draft, now);
  assert.deepEqual(parseDraft(raw, now + 1000), draft);
  assert.equal(parseDraft(raw, now + DRAFT_MAX_AGE_MS + 1), undefined, 'älter als 7 Tage');
  assert.equal(parseDraft(raw, now - 1000), undefined, 'Zeit aus der Zukunft');
  assert.equal(parseDraft('', now), undefined);
  assert.equal(parseDraft(null, now), undefined);
  assert.equal(parseDraft('{kaputt', now), undefined);
  assert.equal(parseDraft(JSON.stringify({ v: 99, t: now, a: {}, p: {} }), now), undefined);
  // Kontaktdaten stehen nie im Entwurf.
  assert.doesNotMatch(raw, /name|email|phone|telefon/i);

  const foreign = JSON.stringify({ v: 1, t: now, a: { service: 'gibt-es-nicht', variant: 'x', quantity: 'viel', options: 'x', place: 5, period: 'nie' }, p: { step: 9 } });
  assert.deepEqual(parseDraft(foreign, now), { answers: { options: [], place: '' }, position: { step: 1 } });
  assert.deepEqual(sanitizeAnswers(answers({ service: 'dachinspektion', variant: 'film', options: ['waermebild', 'x'], kind: 'anderes', kitzArea: 'bis-2', quantity: -3 })), {
    service: 'dachinspektion',
    options: ['waermebild'],
    place: '',
    quantity: 300,
  });
});
