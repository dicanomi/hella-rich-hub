import test from 'node:test';
import assert from 'node:assert/strict';
import {warmPhrase,WARM_MACROS} from '../client/src/vox/warm-groove.js';
import {cinematicPreset} from '../client/src/vox/cinematic-presets.js';
test('Warm default leaves room, keeps effects restrained and uses a bass register',()=>{
 const s=cinematicPreset('warm');assert.equal(s.preset.character,'warm');assert.equal(s.preset.tempo,104);assert.equal(s.preset.voices.filter(v=>v.active).length,4);assert.equal(s.preset.stutter,false);assert.equal(s.preset.voices[0].y,2/3);assert.ok(s.percussion.level<.4);assert.ok(WARM_MACROS.tone<.3);
});
test('Warm phrase keeps a stable bass anchor, sparse replies and slow development',()=>{
 for(let bar=0;bar<64;bar++)assert.equal(warmPhrase(0,bar*16).offset,0);
 assert.equal(warmPhrase(3,7),null);assert.ok(warmPhrase(3,23));
 const events=Array.from({length:512},(_,step)=>warmPhrase(2,step)).filter(Boolean);assert.ok(events.length<32);assert.ok(new Set(events.map(e=>e.level)).size>1);
 for(let i=0;i<7;i++)for(let step=0;step<1024;step++){const e=warmPhrase(i,step);if(e){assert.ok(e.level>0&&e.level<=.8);assert.ok([0,2,3,7].includes(e.offset))}}
});
