import test from 'node:test';
import assert from 'node:assert/strict';
import {createHybridVoice,hybridMacros,hybridSettings} from '../client/src/vox/hybrid.js';
test('Hybrid defaults dry, rejects nonfinite input and maps macros within stable bounds',()=>{
 assert.equal(hybridMacros().space,0);
 for(const tone of [0,.5,1])for(const texture of [0,.5,1])for(const motion of [0,1]){
 const s=hybridSettings({tone,texture,motion},440);assert.ok(Object.values(s).every(Number.isFinite));assert.ok(s.cutoff>=140&&s.cutoff<=15000);assert.ok(s.fm<=440*.42);assert.ok(s.drive<=3.6);
 }
 assert.equal(hybridMacros({tone:Infinity}).tone,.48);assert.equal(hybridMacros({texture:-5}).texture,0);
 assert.ok(hybridSettings({tone:1}).cutoff>hybridSettings({tone:0}).cutoff*20);
});
test('Hybrid schedules pitch independently of tone, preserves output gain, and releases every source',()=>{
 const nodes=[];const param=()=>({value:0,setValueAtTime(v,t){assert.ok(Number.isFinite(v)&&Number.isFinite(t));this.value=v},setTargetAtTime(v,t,c){assert.ok(Number.isFinite(v)&&c>0);this.value=v},cancelAndHoldAtTime(){}});
 const node=()=>{const n={gain:param(),frequency:param(),detune:param(),Q:param(),pan:param(),delayTime:param(),connect(){},disconnect(){this.disconnected=true},start(){this.started=true},stop(t){this.stopped=t}};nodes.push(n);return n};
 const ctx={currentTime:0,createOscillator:node,createGain:node,createStereoPanner:node,createBiquadFilter:node,createDelay:node,createWaveShaper:node};
 const v=createHybridVoice(ctx,3,{hz:220,x:.5});v.out.gain.value=.4;v.setMacros({tone:1,texture:1,motion:1,space:1});assert.equal(v.out.gain.value,.4);
 v.schedulePitch(440,1);assert.equal(nodes[0].frequency.value,440);v.update({x:.7});assert.equal(nodes[0].frequency.value,440);
 v.stop(2);v.disconnect();assert.ok(nodes.filter(n=>n.started).every(n=>n.stopped===2));assert.ok(nodes.every(n=>n.disconnected));
});
