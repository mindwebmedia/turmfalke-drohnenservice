/** Preislogik gegen die Zahlen aus Briefing Abschnitt 4. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteConfig } from '@config';
import { estimate, formatEuro, toGross, unitLabel } from '@/lib/pricing';

test('formatEuro: deutsche Schreibweise mit geschütztem Leerzeichen', () => {
  assert.equal(formatEuro(690), '690 €');
  assert.equal(formatEuro(2500), '2.500 €');
  assert.equal(formatEuro(1.5), '1,50 €');
  assert.equal(formatEuro(821.1), '821,10 €');
  assert.equal(formatEuro(0.4), '0,40 €');
  assert.equal(formatEuro(1234567.891), '1.234.567,89 €');
});

test('toGross: 19 % Umsatzsteuer, auf Cent gerundet', () => {
  assert.equal(toGross(335.29), 399);
  assert.equal(toGross(690), 821.1);
  assert.equal(toGross(590), 702.1);
  assert.equal(toGross(1.5), 1.79);
});

test('PV: PV Check Privat bis 30 kWp, 399 € brutto (Entscheidung Joel 06.12.2026)', () => {
  for (const quantity of [10, 20, 30]) {
    const result = estimate({ service: 'pv-thermografie', quantity });
    assert.equal(result.net, 335.29);
    assert.equal(toGross(result.net), 399);
    assert.equal(result.lines[0]?.priceId, 'pv-check-privat');
    assert.equal(result.lines.length, 1);
    assert.equal(result.kind, 'festpreis');
    assert.equal(result.proposed, false);
  }
});

test('PV: Sammeltermin 249 € brutto je Haus, ab 3 Häusern, nur bis 30 kWp (Entscheidung Joel 06.12.2026)', () => {
  assert.equal(toGross(209.24), 249);
  const group = siteConfig.services['pv-thermografie'].calc?.quantity?.entry?.group;
  assert.equal(group?.from, 3);
  assert.equal(group?.price, 'pv-check-sammeltermin');
  // Der Rechner rechnet weiter je Objekt mit dem PV Check Privat, der Sammeltermin ist ein Hinweis.
  assert.equal(estimate({ service: 'pv-thermografie', quantity: 10 }).net, 335.29);
});

test('PV: Festpreis PV Check Gewerbe über 30 bis 100 kWp', () => {
  for (const quantity of [31, 40, 100]) {
    const result = estimate({ service: 'pv-thermografie', quantity });
    assert.equal(result.net, 690);
    assert.equal(result.lines[0]?.priceId, 'pv-check-gewerbe');
    assert.equal(result.kind, 'festpreis');
    assert.equal(result.proposed, false);
  }
});

test('PV: Partnerpreis für Solarteure steht nicht im Rechner', () => {
  for (const quantity of [10, 30, 100, 250, 1000, 20000]) {
    const result = estimate({ service: 'pv-thermografie', quantity });
    assert.ok(result.lines.every((line) => line.priceId !== 'pv-inbetriebnahme-partner'), String(quantity));
  }
});

test('PV: 1,50 € je kWp über 100 kWp', () => {
  const result = estimate({ service: 'pv-thermografie', quantity: 250 });
  assert.equal(result.net, 915);
  assert.equal(result.kind, 'richtpreis');
  assert.equal(result.proposed, true);
  assert.equal(result.lines.length, 2);
  assert.equal(estimate({ service: 'pv-thermografie', quantity: 500 }).net, 1290);
});

test('PV: ab 1 MWp Tagessatz', () => {
  const result = estimate({ service: 'pv-thermografie', quantity: 1000 });
  assert.equal(result.net, 2500);
  assert.equal(result.kind, 'tagessatz');
  assert.equal(result.unit, 'einsatztag');
  assert.equal(unitLabel(result.unit), 'je Einsatztag');
});

test('Dach: Fläche über 500 m² und Wärmebild', () => {
  assert.equal(estimate({ service: 'dachinspektion', quantity: 300 }).net, 590);
  assert.equal(estimate({ service: 'dachinspektion', quantity: 800 }).net, 710);
  assert.equal(estimate({ service: 'dachinspektion', quantity: 800, options: ['waermebild'] }).net, 860);
});

test('Vermessung: weitere Hektar, Volumenberechnung ist inklusive', () => {
  assert.equal(estimate({ service: 'drohnenvermessung' }).net, 790);
  assert.equal(estimate({ service: 'drohnenvermessung', quantity: 3 }).net, 1030);
  // Briefing Abschnitt 4: Die Volumenberechnung steckt im Paket. Es gibt keinen Zuschlag.
  assert.equal(estimate({ service: 'drohnenvermessung', quantity: 3, options: ['volumen'] }).net, 1030);
  assert.equal(estimate({ service: 'drohnenvermessung' }).kind, 'festpreis');
});

test('Baudokumentation: Abo je Monat nach Takt', () => {
  assert.equal(estimate({ service: 'baudokumentation' }).net, 490);
  const biweekly = estimate({ service: 'baudokumentation', variant: '14-taegig' });
  assert.equal(biweekly.net, 890);
  assert.equal(biweekly.unit, 'monat');
  assert.equal(estimate({ service: 'baudokumentation', variant: 'woechentlich' }).net, 1490);
});

test('Preise mit „ab“ sind Richtpreise', () => {
  const photo = estimate({ service: 'luftaufnahmen', variant: 'foto' });
  assert.equal(photo.net, 390);
  assert.equal(photo.from, true);
  assert.equal(photo.kind, 'richtpreis');
  assert.equal(estimate({ service: '3d-visualisierung' }).net, 1900);
});

test('Kitzrettung ist kostenlos', () => {
  const result = estimate({ service: 'wild-und-landwirtschaft', variant: 'kitzrettung' });
  assert.equal(result.net, 0);
  assert.equal(result.kind, 'kostenlos');
  assert.equal(estimate({ service: 'wild-und-landwirtschaft', variant: 'wildschaden' }).net, 390);
});

test('Anfahrt: Zonen 2 und 3 kommen dazu, Zone 1 ist inklusive', () => {
  assert.equal(estimate({ service: 'gebaeudethermografie', travelZone: 'zone-1' }).net, 590);
  assert.equal(estimate({ service: 'gebaeudethermografie', travelZone: 'zone-2' }).net, 650);
  assert.equal(estimate({ service: 'gebaeudethermografie', travelZone: 'zone-3' }).net, 710);
});

test('Unbekannte Eingaben werden ignoriert, Mengen begrenzt', () => {
  assert.equal(estimate({ service: 'dachinspektion', variant: 'gibt-es-nicht', options: ['gibt-es-nicht'], travelZone: 'x' }).net, 590);
  assert.equal(estimate({ service: 'dachinspektion', quantity: -5 }).net, 590);
  assert.equal(estimate({ service: 'dachinspektion', quantity: Number.NaN }).net, 590);
});

test('Platzhalter {brutto:…} zeigt den Preis inklusive Umsatzsteuer als reinen Text', async () => {
  const { expandTokens, findTokens, plainText } = await import('@/content/inline');
  // formatEuro setzt ein geschütztes Leerzeichen vor das Eurozeichen.
  const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');
  assert.equal(plain(expandTokens('ab {brutto:pv-check-privat}')), 'ab 399 €');
  assert.equal(plain(plainText('ab {brutto:pv-check-sammeltermin} je Haus')), 'ab 249 € je Haus');
  assert.equal(findTokens('{brutto:pv-check-privat}')[0]?.known, true);
  assert.equal(findTokens('{brutto:gibt-es-nicht}')[0]?.known, false);
});
