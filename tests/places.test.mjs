import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { places } from '../places.js';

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
