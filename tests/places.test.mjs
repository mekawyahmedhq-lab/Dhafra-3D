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
    const urls = [p.source, p.photoSource];
    if (p.directions) urls.push(p.directions);
    if (p.id === 'liwa-dates') {
      // The official branch directory is bilingual on one page.
      assert.equal(p.source, 'https://linktr.ee/liwadates.official');
      assert.equal(p.shop.en, 'https://liwadates.com/shop/');
      assert.equal(p.shop.ar, 'https://liwadates.com/ar/shop/');
    } else {
      urls.push(p.sourceAr);
      assert.notEqual(p.sourceAr, p.source, p.id);
    }
    for (const url of urls) {
      assert.equal(new URL(url).protocol, 'https:', p.id);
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

test('every destination has one to three activities with English and Arabic sources', () => {
  for (const p of places) {
    const list = p.activities;
    assert.ok(list?.length >= 1 && list.length <= 3, p.id + ' activities');
    assert.equal(new Set(list.map(a => a.text)).size, list.length, p.id);
    for (const a of list) {
      assert.ok(a.text?.trim(), p.id);
      assert.notEqual(a.source, a.sourceAr, p.id);
      for (const link of [a.source, a.sourceAr]) {
        const url = new URL(link);
        assert.equal(url.protocol, 'https:', p.id);
        if (p.shop) assert.equal(url.origin, new URL(p.shop.en).origin, p.id);
      }
      assert.match(new URL(a.sourceAr).pathname, /^\/(ar|ae)\//, p.id);
    }
  }
});
