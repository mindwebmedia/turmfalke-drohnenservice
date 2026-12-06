/** Anfahrtszonen aus Postleitzahl und Ort. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteConfig } from '@config';
import { PLACE_PLZ, PLZ_KM, PLZ_TABLE_META } from '@/features/shared/plz-table.generated';
import { MAX_ZONE_KM, distanceText, extractPostalCode, lookupKm, normalizePlace, resolveTravel, roundKm, travelMessage, zoneForKm, type PlzTable } from '@/features/shared/travel';

const table: PlzTable = { km: PLZ_KM, places: PLACE_PLZ };

test('Zonen laut Briefing: bis 50 km inklusive, bis 100 km, bis 150 km, darüber keine Zone', () => {
  assert.equal(MAX_ZONE_KM, 150);
  assert.equal(zoneForKm(0)?.id, 'zone-1');
  assert.equal(zoneForKm(50)?.id, 'zone-1');
  assert.equal(zoneForKm(50.5)?.id, 'zone-2');
  assert.equal(zoneForKm(100)?.id, 'zone-2');
  assert.equal(zoneForKm(101)?.id, 'zone-3');
  assert.equal(zoneForKm(150)?.id, 'zone-3');
  assert.equal(zoneForKm(151), undefined);
  assert.equal(zoneForKm(Number.NaN), undefined);
  assert.equal(zoneForKm(-1), undefined);
  assert.equal(zoneForKm(0)?.price, null);
  assert.equal(siteConfig.prices[zoneForKm(70)!.price!].amount, 60);
  assert.equal(siteConfig.prices[zoneForKm(120)!.price!].amount, 120);
});

test('Tabelle: Aufbau stimmt, jede Postleitzahl ist lesbar', () => {
  let count = 0;
  for (const [prefix, block] of Object.entries(PLZ_KM)) {
    assert.match(prefix, /^\d{3}$/);
    assert.equal(block.length % 4, 0, prefix);
    for (let index = 0; index < block.length; index += 4) {
      const code = prefix + block.slice(index, index + 2);
      assert.match(code, /^\d{5}$/);
      const km = lookupKm(table, code);
      assert.ok(km !== undefined && km >= 0 && km < 400, `${code}: ${km}`);
      count += 1;
    }
  }
  assert.equal(count, PLZ_TABLE_META.count);
  assert.equal(PLZ_TABLE_META.roadFactor, 1.3);
  assert.ok(count > 1500, 'Saarland, Rheinland-Pfalz und Umgebung');
});

test('Bekannte Orte liegen in der erwarteten Zone', () => {
  const zone = (code: string) => {
    const result = resolveTravel(code, table);
    return result.status === 'zone' ? result.zoneId : result.status;
  };
  assert.equal(lookupKm(table, '66564'), 0);
  assert.equal(zone('66564'), 'zone-1'); // Ottweiler
  assert.equal(zone('66111'), 'zone-1'); // Saarbrücken
  assert.equal(zone('66538'), 'zone-1'); // Neunkirchen
  assert.equal(zone('66424'), 'zone-1'); // Homburg
  assert.equal(zone('66740'), 'zone-1'); // Saarlouis
  assert.equal(zone('66606'), 'zone-1'); // St. Wendel
  assert.equal(zone('67655'), 'zone-2'); // Kaiserslautern
  assert.equal(zone('54290'), 'zone-2'); // Trier
  assert.equal(zone('55116'), 'zone-3'); // Mainz
  assert.equal(zone('57610'), 'beyond'); // Altenkirchen im Westerwald: Rheinland-Pfalz, aber weiter als 150 km
  assert.equal(zone('10115'), 'unknown'); // Berlin steht nicht in der Tabelle
  assert.equal(zone('99999'), 'unknown');
});

test('Eingaben: Postleitzahl, Ort, beides, Unvollständiges', () => {
  assert.equal(extractPostalCode('66564'), '66564');
  assert.equal(extractPostalCode('D-66564 Ottweiler'), '66564');
  assert.equal(extractPostalCode('Hauptstraße 12, 66564 Ottweiler'), '66564');
  assert.equal(extractPostalCode('66 564'), '66564');
  assert.equal(extractPostalCode('6656'), undefined);
  assert.equal(extractPostalCode('665644'), undefined);
  assert.equal(extractPostalCode('Ottweiler'), undefined);

  assert.deepEqual(resolveTravel('', table), { status: 'empty' });
  assert.deepEqual(resolveTravel('   ', table), { status: 'empty' });
  assert.deepEqual(resolveTravel('6656', table), { status: 'incomplete', digits: '6656' });
  assert.deepEqual(resolveTravel('Kleinkleckersdorf', table), { status: 'place', text: 'Kleinkleckersdorf' });
  assert.equal(resolveTravel('66564', undefined).status, 'loading');
  assert.equal(resolveTravel('Saarbrücken', undefined).status, 'loading');

  const byName = resolveTravel('Saarbrücken', table);
  assert.equal(byName.status, 'zone');
  if (byName.status === 'zone') {
    assert.equal(byName.postalCode, '66111');
    assert.equal(byName.placeLabel, 'Saarbrücken');
    assert.equal(byName.priceId, null);
  }
  const trier = resolveTravel(' 54290 Trier ', table);
  assert.equal(trier.status, 'zone');
  if (trier.status === 'zone') assert.equal(trier.priceId, 'anfahrt-zone-2');
});

test('Ortsnamen: Schreibweisen der Kernorte führen zum selben Eintrag', () => {
  for (const [input, key] of [
    ['St. Wendel', 'stwendel'],
    ['Sankt Wendel', 'stwendel'],
    ['st wendel', 'stwendel'],
    ['Saarbrücken', 'saarbruecken'],
    ['SAARBRUECKEN', 'saarbruecken'],
    ['Neunkirchen/Saar', 'neunkirchen'],
    ['Neunkirchen (Saar)', 'neunkirchen'],
    ['Homburg Saar', 'homburg'],
    ['Saarlouis', 'saarlouis'],
  ] as const) {
    assert.equal(normalizePlace(input), key, input);
    assert.ok(PLACE_PLZ[key], key);
  }
  // Jeder Kernort der Konfiguration (Regionsseiten) wird als Name erkannt.
  for (const region of Object.values(siteConfig.regions)) {
    if (region.kind === 'stadt') assert.equal(resolveTravel(region.label, table).status, 'zone', region.label);
  }
  assert.equal(resolveTravel(siteConfig.area.base, table).status, 'zone');
});

test('Anzeige: immer als „etwa“, auf 5 km gerundet', () => {
  assert.equal(roundKm(0), 5);
  assert.equal(roundKm(32), 30);
  assert.equal(roundKm(33), 35);
  assert.equal(distanceText(2), 'direkt bei Ottweiler');
  assert.equal(distanceText(71), 'etwa 70 km ab Ottweiler');

  assert.equal(travelMessage(resolveTravel('66564', table), 'netto'), 'Direkt bei Ottweiler. Die Anfahrt ist im Preis enthalten.');
  assert.match(travelMessage(resolveTravel('54290', table), 'netto'), /^Etwa \d+ km ab Ottweiler\. Für die Anfahrt kommen 60\u00a0€ dazu\.$/);
  assert.match(travelMessage(resolveTravel('54290', table), 'brutto'), /71,40\u00a0€/);
  assert.match(travelMessage(resolveTravel('Mainz', table), 'netto'), /^Mainz: etwa \d+ km ab Ottweiler\. Für die Anfahrt kommen 120\u00a0€ dazu\.$/);
  assert.match(travelMessage(resolveTravel('57610', table), 'netto'), /Über 150 km nennen wir die Anfahrt mit dem Festpreis\.$/);
  assert.match(travelMessage(resolveTravel('10115', table), 'netto'), /^Für 10115 haben wir keine Schätzung\./);
  assert.equal(travelMessage(resolveTravel('665', table), 'netto'), 'Eine Postleitzahl hat 5 Ziffern.');
  assert.equal(travelMessage({ status: 'empty' }, 'netto'), '');
  for (const code of ['66564', '54290', '55116', '57610', '10115']) assert.doesNotMatch(travelMessage(resolveTravel(code, table), 'netto'), /[–—]| - /, code);
});
