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

test('scenery props build finite geometry for every kind',()=>{
  const items=['palm','ghaf','camel','dhow','house'].map((kind,i)=>({kind,x:100+i*40,y:200,z:3,s:1,a:i}));
  const {positions,colors,motion}=buildLandmark('scenery',items);
  assert.ok(positions.length>0 && positions.length%9===0);
  assert.equal(colors.length,positions.length);assert.equal(motion.length,positions.length);
  assert.ok(positions.every(Number.isFinite) && motion.every(Number.isFinite));
});

test('the falcon flaps: its wing tips move and its body stays put', () => {
  const {positions,motion}=buildLandmark('falcon');
  assert.ok(positions.length>0 && positions.every(Number.isFinite));
  assert.ok(motion.some((n,i)=>i%3===2 && n===0),'body vertices stay still');
  assert.ok(Math.max(...motion)>8);
});
