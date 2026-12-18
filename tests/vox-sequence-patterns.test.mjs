import test from 'node:test';
import assert from 'node:assert/strict';
import {STARTER_PATTERNS,applyStarterPattern} from '../client/src/vox/sequence-patterns.js';
import {DRUM_KITS} from '../client/src/vox/drum-kits.js';
test('Starter grooves work with either kit, preserve routing and reset note edits',()=>{
 for(const kit of Object.values(DRUM_KITS))for(const key of Object.keys(STARTER_PATTERNS)){
  const rows=kit.map(theme=>({theme,mute:false,solo:false,steps:[],pitches:[12],chances:[0]}));
  assert.equal(applyStarterPattern(rows,key),true);
  rows.forEach((r,i)=>{assert.equal(r.theme,kit[i]);assert.equal(r.steps.length,16);assert.ok(r.steps.some(Boolean));assert.ok(r.steps.every(v=>v>=0&&v<=1));assert.deepEqual(r.pitches,Array(16).fill(0));assert.deepEqual(r.chances,Array(16).fill(1))});
 }
 assert.ok(STARTER_PATTERNS.ambient.tempo<STARTER_PATTERNS.house.tempo);
 assert.equal(applyStarterPattern([], 'missing'),false);
});
