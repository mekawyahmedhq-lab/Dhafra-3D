import test from 'node:test';
import assert from 'node:assert/strict';
import { routes, validIds, parseTrip, matches, distance } from '../trip.js';
import { places } from '../places.js';

test('every featured route can be shared and every destination features once', () => {
  assert.deepEqual(routes.flatMap(r => r.stops).sort(), places.map(p => p.id).sort());
  for (const {stops} of routes) assert.deepEqual(parseTrip('#trip=' + stops.join(',')), stops);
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
