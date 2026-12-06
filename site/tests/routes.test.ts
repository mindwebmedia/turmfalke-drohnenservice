/** Pfade, Hash Namen und Linkadressen. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXPECTED_PAGES } from '@config';
import { buildHref, fileToSlug, hashToPath, isReservedHash, isValidSlug, parseHref, pathToHash, slugToFile, slugToPath } from '@/content/routes';

test('Pfad und Hash Name', () => {
  assert.equal(pathToHash('/'), '');
  assert.equal(pathToHash('/leistungen/pv-thermografie'), 'leistungen--pv-thermografie');
  assert.equal(hashToPath('#leistungen--pv-thermografie'), '/leistungen/pv-thermografie');
  assert.equal(hashToPath(''), '/');
  assert.equal(hashToPath('#'), '/');
});

test('Jeder Slug der Seitenstruktur ergibt einen eindeutigen, erlaubten Hash Namen', () => {
  const seen = new Set<string>();
  for (const slug of Object.keys(EXPECTED_PAGES)) {
    const hash = pathToHash(slugToPath(slug));
    assert.match(hash, /^[a-z0-9-]*$/, slug);
    assert.equal(isReservedHash(hash), false, slug);
    assert.equal(hashToPath(hash), slugToPath(slug), slug);
    assert.equal(isValidSlug(slug), true, slug);
    assert.equal(seen.has(hash), false, slug);
    seen.add(hash);
  }
});

test('Reservierte Hash Namen der Vorschau', () => {
  for (const name of ['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment-1', '#comment-abc']) assert.equal(isReservedHash(name), true, name);
  for (const name of ['', 'preise', 'kommentar']) assert.equal(isReservedHash(name), false, name);
});

test('Datei und Slug', () => {
  assert.equal(fileToSlug('content/pages/index.json'), '');
  assert.equal(fileToSlug('content/pages/leistungen/pv-thermografie.json'), 'leistungen/pv-thermografie');
  assert.equal(fileToSlug('../../../content/pages/anfrage/danke.json'), 'anfrage/danke');
  assert.equal(slugToFile(''), 'content/pages/index.json');
  assert.equal(slugToFile('anfrage/danke'), 'content/pages/anfrage/danke.json');
});

test('parseHref', () => {
  assert.deepEqual(parseHref('/preise'), { kind: 'internal', path: '/preise', params: {} });
  assert.deepEqual(parseHref('/'), { kind: 'internal', path: '/', params: {} });
  assert.deepEqual(parseHref('/preise#rechner'), { kind: 'internal', path: '/preise', params: {}, anchor: 'rechner' });
  assert.deepEqual(parseHref('/anfrage?leistung=pv-thermografie&kwp=250'), { kind: 'internal', path: '/anfrage', params: { leistung: 'pv-thermografie', kwp: '250' } });
  assert.deepEqual(parseHref('/anfrage?leistung=3d-modell#strecke'), { kind: 'internal', path: '/anfrage', params: { leistung: '3d-modell' }, anchor: 'strecke' });
  assert.deepEqual(parseHref('#faq'), { kind: 'anchor', anchor: 'faq' });
  assert.equal(parseHref('tel:+4915144915708').kind, 'tel');
  assert.equal(parseHref('mailto:kontakt@example.com').kind, 'mailto');
  assert.equal(parseHref('https://example.com/a').kind, 'external');
  for (const bad of ['http://example.com', 'preise', '//example.com', '/Preise', '/preise#Rechner', 'javascript:alert(1)', '/a b']) assert.equal(parseHref(bad).kind, 'invalid', bad);
});

test('buildHref', () => {
  assert.equal(buildHref('/anfrage'), '/anfrage');
  assert.equal(buildHref('/anfrage', { leistung: 'pv-thermografie', variante: undefined, ort: '' }), '/anfrage?leistung=pv-thermografie');
  assert.equal(buildHref('/preise', undefined, 'rechner'), '/preise#rechner');
  assert.equal(buildHref('/anfrage', { ort: 'St. Wendel' }), '/anfrage?ort=St.%20Wendel');
});
