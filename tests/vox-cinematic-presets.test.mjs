import test from 'node:test';
import assert from 'node:assert/strict';
import {cinematicPreset,CINEMATIC_SCENES} from '../client/src/vox/cinematic-presets.js';
import {VOICE_PROFILES} from '../client/src/vox/voice-profiles.js';
test('Cinematic scenes keep creatures and percussion separate with bounded complete settings',()=>{
 for(const key of Object.keys(CINEMATIC_SCENES)){
  const s=cinematicPreset(key);assert.ok(s.preset.volume<=.4);assert.equal(s.creatureRows.length,7);
  assert.ok(s.creatureRows.every(r=>VOICE_PROFILES[r.theme]&&r.steps.length===16));
  assert.ok(s.percussion.level<=.5);assert.ok(s.percussion.chance>0&&s.percussion.chance<1);assert.ok(s.percussion.randomness>0);
  assert.equal(s.percussion.steps.length,7);assert.ok(s.percussion.steps.flat().every(v=>v>=0&&v<=1));
  s.percussion.steps[0][0]=0;assert.notEqual(cinematicPreset(key).percussion.steps[0][0],0);
 }
 assert.equal(cinematicPreset('industrial').mode,'seq');assert.equal(cinematicPreset('transmissions').preset.character,'abyss');assert.throws(()=>cinematicPreset('missing'));
});
