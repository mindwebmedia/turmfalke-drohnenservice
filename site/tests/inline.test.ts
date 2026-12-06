/** Leichte Auszeichnung und Platzhalter in Inhaltstexten. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteConfig } from '@config';
import { expandTokens, findLinks, findTokens, parseInline, plainText, resolveHref } from '@/content/inline';

test('Platzhalter werden ersetzt', () => {
  assert.equal(expandTokens('{marke} in {ort}'), `${siteConfig.brand.name} in ${siteConfig.area.base}`);
  assert.equal(expandTokens('{kurzmarke}'), siteConfig.brand.shortName);
  assert.equal(expandTokens('{preis:pv-check-gewerbe}'), '690 €');
  assert.equal(expandTokens('{telefon}'), siteConfig.contact.phone);
  assert.equal(expandTokens('{unbekannt} {preis:nichts}'), '{unbekannt} {preis:nichts}');
});

test('Linkadressen: Telefon im Format mit Ländervorwahl', () => {
  assert.equal(resolveHref('tel:{telefon}'), `tel:${siteConfig.contact.phoneE164}`);
  assert.equal(resolveHref('mailto:{email}'), `mailto:${siteConfig.contact.email}`);
  assert.equal(resolveHref(' /preise#rechner '), '/preise#rechner');
});

test('plainText entfernt Auszeichnung', () => {
  assert.equal(plainText('Ein **klarer** Befund auf [dieser Seite](/preise).'), 'Ein klarer Befund auf dieser Seite.');
  assert.equal(plainText('  viel   Platz  '), 'viel Platz');
});

test('parseInline: fett, Link, Preis, Text', () => {
  const nodes = parseInline('Ab {preis:dach-check} für **jedes** Dach, siehe [Preise](/preise).');
  assert.deepEqual(
    nodes.map((node) => node.kind),
    ['text', 'price', 'text', 'bold', 'text', 'link', 'text'],
  );
  const link = nodes.find((node) => node.kind === 'link');
  assert.equal(link?.kind === 'link' ? link.href : '', '/preise');
});

test('parseInline lässt Unvollständiges als Text stehen', () => {
  assert.deepEqual(parseInline('2 ** 3 und [kein Link] (x)'), [{ kind: 'text', value: '2 ** 3 und [kein Link] (x)' }]);
  assert.equal(parseInline('{unbekannt}')[0]?.kind, 'unknown-token');
});

test('findTokens und findLinks für den Validator', () => {
  assert.deepEqual(
    findTokens('{marke} {preis:pv-check-gewerbe} {falsch} {preis:falsch}').map((token) => token.known),
    [true, true, false, false],
  );
  assert.deepEqual(findLinks('[a](/eins) und [b](https://example.com/x)'), ['/eins', 'https://example.com/x']);
});
