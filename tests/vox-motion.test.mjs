import test from 'node:test';
import assert from 'node:assert/strict';
import { stepBreath } from '../client/public/hella-vox-app/sculptures.js';
import { VOICE_PROFILES, profilePitch } from '../client/public/hella-vox-app/voice-profiles.js';

test('Breathing eases into expansion and contracts without discontinuities',()=>{
  const state={value:0,velocity:0},values=[];
  for(let i=0;i<180;i++)values.push(stepBreath(state,i<60?1:0,1/60));
  assert.ok(values[1]-values[0]<values[5]-values[4],'Ease into expansion');
  assert.ok(values[59]>.99);assert.ok(values[179]<.001);
  assert.ok(values.every(v=>v>=0&&v<=1));
  for(let i=1;i<values.length;i++)assert.ok(Math.abs(values[i]-values[i-1])<.11);
});
test('Breathing remains bounded through fast changing rhythm and frame rates',()=>{
  for(const dt of [1/120,1/30,.2]){
    const state={value:0,velocity:0};
    for(let i=0;i<1000;i++){const v=stepBreath(state,i%7<3?1:0,dt);assert.ok(Number.isFinite(v)&&v>=0&&v<=1)}
  }
});
test('Voice profiles keep pitch inside their register and Dark Choir on its scale',()=>{
  for(const p of Object.values(VOICE_PROFILES))for(let i=0;i<=100;i++){
    const pitch=profilePitch(i/100,p);assert.ok(pitch>=p.low&&pitch<=p.high);
    if(p.scale)assert.ok(p.scale.includes(pitch%12));
  }
  assert.equal(profilePitch(-1,VOICE_PROFILES.robot),84);
  assert.equal(profilePitch(2,VOICE_PROFILES.robot),48);
});
