import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { places, fromAbuDhabi } from '../places.js';

test('all map listings have distinct IDs, a regional position, a source and a bundled photo', async () => {
  const categories = new Set(places.map(p => p.category));
  assert.deepEqual(categories, new Set(['landmarks', 'nature', 'food', 'stays', 'businesses']));
  assert.equal(new Set(places.map(p => p.id)).size, places.length);
  for (const p of places) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.lat > 22 && p.lat < 25 && p.lon > 51 && p.lon < 55, p.name);
    for (const field of ['name', 'area', 'detail', 'summary', 'photoAlt', 'photoCredit', 'sourceName']) {
      assert.ok(p[field]?.trim(), p.id + ' needs ' + field);
    }
    for (const url of [p.source, p.photoSource, p.directions].filter(Boolean)) {
      assert.equal(new URL(url).protocol, 'https:');
    }
    const photo = await readFile(new URL('../' + p.photo, import.meta.url));
    assert.equal(photo.toString('ascii', 8, 12), 'WEBP', p.photo);
  }
});

test('distances from Abu Dhabi city point the right way', () => {
  assert.deepEqual(fromAbuDhabi(23.13231, 53.79662), { km: 160, direction: 'south' }); // Liwa Oasis, bearing about 202°
  assert.equal(fromAbuDhabi(24.4539, 54.3773).km, 0);
  assert.equal(fromAbuDhabi(24.333, 52.600).direction, 'west'); // Sir Bani Yas
});

test('places list up to three things to do, each with an https source', () => {
  for (const p of places) {
    // Only activities confirmed on an opened source are listed; Al Meel Fort and Jamr had too few.
    const min = {'al-meel-fort': 0, jamr: 1, 'dhafeer-fort': 0, 'mezairaa-fort': 0}[p.id] ?? 2;
    const list = p.activities ?? [];
    assert.ok(list.length >= min && list.length <= 3, p.id + ' activities');
    for (const a of list) {
      assert.ok(a.text?.trim(), p.id);
      assert.equal(new URL(a.source).protocol, 'https:', p.id);
    }
  }
});
