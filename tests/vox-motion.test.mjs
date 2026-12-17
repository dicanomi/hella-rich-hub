import test from 'node:test';
import assert from 'node:assert/strict';
import { stepBreath } from '../client/public/hella-vox-app/sculptures.js';
import { VOICE_PROFILES, profilePitch, advanceDrift } from '../client/public/hella-vox-app/voice-profiles.js';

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
test('All seven drift paths stay in bounds at minimum and maximum speed',()=>{
  for(const rate of [0,1])for(let index=0;index<7;index++){
    const state={x:.5,y:.5};let travel=0;
    for(let i=0;i<18000;i++){
      const x=state.x,y=state.y;advanceDrift(state,1/30,i/30,index,rate,.14,.2);
      assert.ok(state.x>=.14&&state.x<=.86&&state.y>=.2&&state.y<=.8);
      const delta=Math.hypot(state.x-x,state.y-y);assert.ok(delta<.015);travel+=delta;
    }
    assert.ok(travel>1,'Every shape actually travels');
  }
});
test('Drift resumes smoothly from a manually chosen position',()=>{
  const state={x:.23,y:.74,vx:0,vy:0};advanceDrift(state,1/30,40,3,.5,.1,.1);
  assert.ok(Math.hypot(state.x-.23,state.y-.74)<.001);
});
test('Voice profiles keep pitch inside their register and Dark Choir on its scale',()=>{
  for(const p of Object.values(VOICE_PROFILES))for(let i=0;i<=100;i++){
    const pitch=profilePitch(i/100,p);assert.ok(pitch>=p.low&&pitch<=p.high);
    if(p.scale)assert.ok(p.scale.includes(pitch%12));
  }
  assert.equal(profilePitch(-1,VOICE_PROFILES.robot),84);
  assert.equal(profilePitch(2,VOICE_PROFILES.robot),48);
});
