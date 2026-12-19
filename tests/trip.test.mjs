import test from 'node:test';
import assert from 'node:assert/strict';
import { routes, harvest, validIds, parseTrip, matches, distance } from '../trip.js';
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
  assert.ok(!matches('Sir Bani Yas', 'Sir oasis'));
});

test('route distance sums each straight-line leg once', () => {
  const [oasis, dune] = places;
  assert.equal(distance([oasis]), 0);
  assert.equal(distance([oasis, dune]), 17);
  assert.equal(distance([dune, oasis, dune]), 34);
});
