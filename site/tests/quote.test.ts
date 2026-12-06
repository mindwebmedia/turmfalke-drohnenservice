/** Richtpreis mit Aufschlüsselung und Anfahrt, Stufen des Reglers, Zahlen lesen. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SERVICE_IDS, siteConfig } from '@config';
import { getCalcModel, toGross } from '@/lib/pricing';
import { PLACE_PLZ, PLZ_KM } from '@/features/shared/plz-table.generated';
import { buildTicks, formatQuantity, matchPreset, nearestTickIndex, parseQuantity, quantityText } from '@/features/shared/quantity';
import { buildQuote } from '@/features/shared/quote';
import { resolveTravel, type PlzTable } from '@/features/shared/travel';

const table: PlzTable = { km: PLZ_KM, places: PLACE_PLZ };
const travel = (input: string) => resolveTravel(input, table);
const kinds = (quote: ReturnType<typeof buildQuote>) => quote.lines.map((line) => line.kind);

test('Aufschlüsselung: Grundpaket, Menge, Option, Anfahrt', () => {
  const quote = buildQuote({ service: 'dachinspektion', quantity: 800, options: ['waermebild'], travel: travel('54290') });
  assert.deepEqual(kinds(quote), ['grundpaket', 'menge', 'option', 'anfahrt']);
  assert.deepEqual(
    quote.lines.map((line) => line.amount),
    [590, 120, 150, 60],
  );
  assert.equal(quote.net, 920);
  assert.equal(toGross(quote.net), 1094.8);
  assert.equal(quote.kind, 'richtpreis');
  assert.equal(quote.from, false);
  assert.equal(quote.travelAssumed, false);
});

test('Anfahrt: erste Zone inklusive, Zone 2 plus 60 €, Zone 3 plus 120 €', () => {
  const near = buildQuote({ service: 'gebaeudethermografie', travel: travel('66111') });
  assert.equal(near.net, 590);
  assert.equal(near.lines.at(-1)?.text, 'inklusive');
  assert.equal(near.lines.at(-1)?.amount, null);
  assert.equal(near.kind, 'festpreis');
  assert.equal(buildQuote({ service: 'gebaeudethermografie', travel: travel('67655') }).net, 650);
  assert.equal(buildQuote({ service: 'gebaeudethermografie', travel: travel('55116') }).net, 710);
});

test('Anfahrt über 150 km oder unbekannte Postleitzahl: auf Anfrage, Preis wird zum „ab“ Preis', () => {
  for (const code of ['57610', '10115']) {
    const quote = buildQuote({ service: 'gebaeudethermografie', travel: travel(code) });
    assert.equal(quote.net, 590, code);
    assert.equal(quote.from, true, code);
    assert.equal(quote.lines.at(-1)?.text, 'auf Anfrage', code);
    assert.equal(quote.kind, 'richtpreis', code);
    assert.ok(quote.notes.some((note) => note.includes('Über 150 km')), code);
  }
});

test('Ohne Postleitzahl: erste Zone als Annahme, kein Zuschlag', () => {
  for (const input of [undefined, '', 'Kleinkleckersdorf', '665']) {
    const quote = buildQuote({ service: 'pv-thermografie', quantity: 100, ...(input === undefined ? {} : { travel: travel(input) }) });
    assert.equal(quote.net, 690);
    assert.equal(quote.travelAssumed, true);
    assert.equal(quote.lines.at(-1)?.kind, 'anfahrt');
    assert.equal(quote.lines.at(-1)?.text, 'inklusive');
  }
});

test('Abo: Anfahrt je Flug, nicht im Monatspreis', () => {
  const quote = buildQuote({ service: 'baudokumentation', variant: '14-taegig', travel: travel('54290') });
  assert.equal(quote.net, 890);
  assert.equal(quote.unit, 'monat');
  const line = quote.lines.at(-1);
  assert.equal(line?.amount, null);
  assert.equal(line?.perFlight, 60);
  assert.equal(line?.text, 'je Flug');
  assert.ok(quote.notes.some((note) => note.includes('je Flug')));
});

test('PV Staffel nach kWp: Privat bis 30, Gewerbe bis 100, Zuschlag, Tagessatz ab 1 MWp', () => {
  const privat = buildQuote({ service: 'pv-thermografie', quantity: 10, travel: travel('66564') });
  assert.equal(privat.net, 335.29);
  assert.equal(toGross(privat.net), 399);
  assert.equal(privat.lines[0]?.priceId, 'pv-check-privat');
  assert.equal(privat.kind, 'festpreis');
  assert.equal(buildQuote({ service: 'pv-thermografie', quantity: 30 }).net, 335.29);
  assert.equal(buildQuote({ service: 'pv-thermografie', quantity: 40 }).net, 690);
  assert.equal(buildQuote({ service: 'pv-thermografie', quantity: 250 }).net, 915);
  assert.equal(buildQuote({ service: 'pv-thermografie', quantity: 1000 }).net, 2500);
});

test('Tagessatz: PV ab 1 MWp, Anfahrt je Einsatztag', () => {
  const quote = buildQuote({ service: 'pv-thermografie', quantity: 2000, travel: travel('55116') });
  assert.equal(quote.kind, 'tagessatz');
  assert.equal(quote.unit, 'einsatztag');
  assert.equal(quote.net, 2620);
});

test('Projektleistungen: ehrlicher „ab“ Preis', () => {
  for (const [service, variant, net] of [
    ['3d-visualisierung', undefined, 1900],
    ['luftaufnahmen', 'foto', 390],
    ['luftaufnahmen', 'film', 890],
    ['industrieinspektion', 'einsatz', 890],
  ] as const) {
    const quote = buildQuote({ service, ...(variant ? { variant } : {}), travel: travel('66564') });
    assert.equal(quote.from, true, service);
    assert.equal(quote.net, net, service);
    assert.equal(quote.kind, 'richtpreis', service);
  }
});

test('Kitzrettung: kostenlos, keine Anfahrt, auch nicht aus der Ferne', () => {
  const quote = buildQuote({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung', travel: travel('55116') });
  assert.equal(quote.free, true);
  assert.equal(quote.kind, 'kostenlos');
  assert.equal(quote.net, 0);
  assert.deepEqual(kinds(quote), ['grundpaket']);
  assert.equal(quote.lines[0]?.text, 'kostenlos');
});

test('Umfang über dem Paket oder über dem Regler: „ab“ Preis mit Hinweis', () => {
  const wild = buildQuote({ service: 'wild-und-landwirtschaft', variant: 'wildschaden', beyondScope: true });
  assert.equal(wild.net, 390);
  assert.equal(wild.from, true);
  const huge = buildQuote({ service: 'dachinspektion', quantity: 80000 });
  assert.equal(huge.from, true);
  assert.equal(huge.net, 590 + (50000 - 500) * 0.4);
});

test('Jede Leistung liefert einen Richtpreis mit Grundpaket', () => {
  for (const service of SERVICE_IDS) {
    const model = getCalcModel(service);
    for (const variant of model.variants ?? [undefined]) {
      const quote = buildQuote({ service, ...(variant ? { variant: variant.id } : {}), travel: travel('66564') });
      assert.equal(quote.lines[0]?.kind, 'grundpaket', service);
      assert.ok(quote.net >= 0, service);
      assert.equal(quote.lines.filter((line) => line.kind === 'anfahrt').length, quote.free ? 0 : 1, service);
      assert.equal(
        quote.net,
        quote.lines.reduce((sum, line) => sum + (line.amount ?? 0), 0),
        service,
      );
    }
  }
});

test('Regler: Stufen sind aufsteigend, enthalten Grenzen, Paketgrenze, Tagessatz und Schnellwahl', () => {
  for (const service of SERVICE_IDS) {
    const quantity = getCalcModel(service).quantity;
    if (!quantity) continue;
    const ticks = buildTicks(quantity);
    assert.equal(ticks[0], quantity.min, service);
    assert.equal(ticks.at(-1), quantity.max, service);
    assert.ok(ticks.length >= 20 && ticks.length <= 80, `${service}: ${ticks.length} Stufen`);
    for (let index = 1; index < ticks.length; index += 1) assert.ok(ticks[index]! > ticks[index - 1]!, service);
    for (const value of [quantity.included, quantity.default, quantity.dayRate?.from, quantity.entry?.upTo, ...(quantity.presets ?? []).map((preset) => preset.value)]) {
      if (value !== undefined) assert.ok(ticks.includes(value), `${service}: ${value}`);
    }
    assert.equal(ticks[nearestTickIndex(ticks, quantity.default)], quantity.default, service);
    assert.ok((quantity.presets ?? []).length >= 3, `${service}: Schnellwahl`);
  }
  const pv = siteConfig.services['pv-thermografie'].calc.quantity;
  assert.deepEqual(buildTicks(pv).slice(0, 12), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200]);
  assert.equal(matchPreset(pv, 10)?.label, 'Einfamilienhaus');
  assert.equal(matchPreset(pv, 11), undefined);
});

test('Zahlen lesen und schreiben in deutscher Schreibweise', () => {
  assert.equal(parseQuantity('300'), 300);
  assert.equal(parseQuantity('1.500'), 1500);
  assert.equal(parseQuantity('1 500'), 1500);
  assert.equal(parseQuantity('12.500 m²'), 12500);
  assert.equal(parseQuantity('2,5'), 2.5);
  assert.equal(parseQuantity('2.5'), 2.5);
  assert.equal(parseQuantity('1.234,5'), 1234.5);
  assert.equal(parseQuantity(''), undefined);
  assert.equal(parseQuantity('abc'), undefined);
  assert.equal(parseQuantity('0'), undefined);
  assert.equal(parseQuantity('-5'), 5);
  assert.equal(formatQuantity(1500), '1.500');
  assert.equal(formatQuantity(2.5), '2,5');
  assert.equal(quantityText(250, 'kWp'), '250 kWp');
});
