import assert from 'node:assert/strict';
import test from 'node:test';
import {buildLandmark} from '../landmarks.js';
import {places} from '../places.js';

test('every listed place has finite, animated 3D geometry and a color per vertex',()=>{
  for(const {id} of places) {
    const {positions,colors,motion}=buildLandmark(id);
    assert.equal(positions.length%9,0,id);
    assert.equal(colors.length,positions.length,id);
    assert.equal(motion.length,positions.length,id);
    assert.ok(positions.length>0 && positions.every(Number.isFinite),id);
    assert.ok(colors.every(n=>n>=0 && n<=1),id);
    assert.ok(motion.every(Number.isFinite) && motion.some(n=>n!==0),id);
  }
});
