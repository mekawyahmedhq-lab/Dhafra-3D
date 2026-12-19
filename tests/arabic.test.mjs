import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arabicPlaces, arabicLabels } from '../arabic.js';
import { places, fromAbuDhabi } from '../places.js';

test('Arabic covers each destination without replacing its coordinates, links or credits', () => {
  assert.deepEqual(new Set(Object.keys(arabicPlaces)), new Set(places.map(p => p.id)));
  for (const p of places) {
    const translated = arabicPlaces[p.id];
    const fields = ['name', 'area', 'summary', 'detail', 'photoAlt', 'sourceName'];
    if (p.photoCaption) fields.push('photoCaption');
    if (p.activities) fields.push('activities');
    assert.deepEqual(new Set(Object.keys(translated)), new Set(fields), p.id);
    for (const key of fields.filter(f => f !== 'activities')) assert.match(translated[key], /\p{Script=Arabic}/u, p.id + '.' + key);
    assert.equal(translated.activities?.length, p.activities?.length, p.id + ' activities');
    for (const text of translated.activities ?? []) assert.match(text, /\p{Script=Arabic}/u, p.id);
    assert.match(arabicLabels[fromAbuDhabi(p.lat, p.lon).direction], /\p{Script=Arabic}/u);
  }
});
