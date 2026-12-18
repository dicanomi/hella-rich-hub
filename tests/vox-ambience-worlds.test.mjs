import test from 'node:test';
import assert from 'node:assert/strict';
import {AMBIENCE_WORLDS,atmospherePacket} from '../client/src/vox/ambience-worlds.js';
import {VOICE_PROFILES} from '../client/src/vox/voice-profiles.js';
test('Every sound has a named automatic atmosphere with a distinct configuration',()=>{
 assert.deepEqual(Object.keys(AMBIENCE_WORLDS).sort(),Object.keys(VOICE_PROFILES).sort());
 assert.equal(new Set(Object.values(AMBIENCE_WORLDS).map(w=>w.name)).size,Object.keys(VOICE_PROFILES).length);
 for(const w of Object.values(AMBIENCE_WORLDS)){assert.ok(w.base>=60&&w.base<300);assert.ok(w.cutoff>=500&&w.cutoff<=2400);assert.ok(w.density>0)}
});
test('Procedural atmosphere accents are distinct, audible, bounded and fade at their edges',()=>{
 const signatures=new Set();
 for(const w of Object.values(AMBIENCE_WORLDS).filter(w=>w.packet!=='radio')){
  const data=atmospherePacket(w,42,2);let energy=0;
  for(const x of data){assert.ok(Number.isFinite(x)&&Math.abs(x)<.3);energy+=x*x}
  assert.ok(Math.sqrt(energy/data.length)>.005);assert.equal(Math.abs(data[0]),0);assert.ok(Math.abs(data.at(-1))<.00001);
  signatures.add(data.slice(2000,2010).join(','));
 }
 assert.equal(signatures.size,Object.values(AMBIENCE_WORLDS).filter(w=>w.packet!=='radio').length);
});
