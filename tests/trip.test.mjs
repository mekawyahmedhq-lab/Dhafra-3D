import { arabicPlaces } from '../arabic.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { routes, harvest, validIds, parseTrip, matches, distance, shopContact } from '../trip.js';
import { places } from '../places.js';

test('every featured route can be shared and every destination is covered', () => {
  assert.deepEqual([...new Set(routes.flatMap(r => r.stops))].sort(), places.map(p => p.id).sort());
  for (const {stops} of routes) assert.deepEqual(parseTrip('#trip=' + stops.join(',')), stops);
});

test('the festival route takes visitors from the event to a local business', () => {
  assert.equal(routes[0], harvest);
  assert.equal(harvest.stops[0], 'moreeb-dune');
  const shop = places.find(p => p.id === harvest.stops.at(-1));
  assert.equal(shop.category, 'businesses');
  assert.equal(new URL(shop.source).protocol, 'https:');
  for (const lang of ['en', 'ar']) {
    assert.ok(harvest.intro[lang].trim());
    assert.equal(new URL(shop.shop[lang]).origin, 'https://liwadates.com');
  }
});

test('ignore corrupt storage and reject partial, duplicate or malformed links', () => {
  assert.deepEqual(validIds(null), []);
  assert.deepEqual(validIds(['no', 'jamr', 'jamr', 'liwa-dates']), ['jamr', 'liwa-dates']);
  for (const hash of ['#trip=jamr,%', '#trip=jamr,jamr', '#jamr', '#trip=', '#trip=jamr,unknown'])
    assert.deepEqual(parseTrip(hash), []);
});

test('search tolerates accents, hamza and extra spaces', () => {
  assert.ok(matches('الظفرة أبوظبي', 'ابوظبي'));
  assert.ok(matches('Qasr Al Sarab', 'sarab  QASR'));
  assert.ok(matches('Mezaira’a Fort', 'Mezairaa Fort'));
  assert.ok(matches('Mezaira’a Fort', "Mezaira'a Fort"));
  assert.ok(!matches('Sir Bani Yas', 'Sir oasis'));
});

test('route distance sums each straight-line leg once', () => {
  const [oasis, dune] = places;
  assert.equal(distance([oasis]), 0);
  assert.equal(distance([oasis, dune]), 17);
  assert.equal(distance([dune, oasis, dune]), 34);
});

test('festival distances follow stop order, and full-region trips round-trip intact', () => {
  const stops = harvest.stops.map(id => places.find(p => p.id === id));
  assert.equal(distance(stops), 73);
  assert.equal(distance([stops[1], stops[0], stops[2]]), 90);
  const all = places.map(p => p.id);
  assert.deepEqual(parseTrip('#trip=' + all.join(',')), all);
});

test('the shop contact keeps bilingual names and the matching direct store link', () => {
  const shop = places.find(p => p.id === 'liwa-dates');
  for (const lang of ['en', 'ar']) {
    const p = lang === 'ar' ? {...shop,...arabicPlaces[shop.id]} : shop;
    const lines = shopContact(p, lang).split('\r\n');
    assert.deepEqual(lines.slice(0, 3), ['BEGIN:VCARD','VERSION:3.0','FN:' + p.name]);
    assert.ok(lines.includes('URL:' + shop.shop[lang]));
    assert.ok(lines.includes('ADR;TYPE=WORK:;;;' + p.area + ';;;AE'));
    assert.deepEqual(lines.slice(-2), ['END:VCARD','']);
  }
});

test('a long shop name wraps on UTF-8 boundaries and cannot introduce new contact fields', () => {
  const name = 'تمور '.repeat(18) + ',;\r\nTEL:123';
  const card = shopContact({name,area:'Liwa',shop:{en:'https://example.org/'}}, 'en');
  assert.ok(card.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(card.replaceAll('\r\n ', '').includes('FN:' + 'تمور '.repeat(18) + '\\,\\;\\nTEL:123'));
  assert.doesNotMatch(card, /\nTEL:/);
});
