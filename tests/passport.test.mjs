import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places } from '../places.js';
import { arabicPlaces } from '../arabic.js';
import { challenges } from '../passport.js';

test('each passport question has three choices and its answer is in the localised guide', () => {
  assert.deepEqual(new Set(Object.keys(challenges)), new Set(places.map(p => p.id)));
  for (const place of places) {
    const { id } = place;
    const { en, ar, answer } = challenges[id];
    assert.ok([1, 2, 3].includes(answer), id);
    for (const [quiz, listing] of [[en, place], [ar, arabicPlaces[id]]]) {
      assert.equal(quiz.length, 4, id);
      assert.equal(new Set(quiz.slice(1)).size, 3, id);
      assert.ok(quiz.every(text => text.trim()), id);
      const copy = listing.summary + ' ' + listing.detail;
      assert.ok(copy.toLowerCase().includes(quiz[answer].toLowerCase()), id + ' — ' + quiz[answer]);
    }
  }
});
