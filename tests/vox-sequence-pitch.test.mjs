import test from 'node:test';
import assert from 'node:assert/strict';
import {createChoirVoice} from '../client/src/vox/choir.js';
import {createSpaceVoice} from '../client/src/vox/space-voices.js';
import {createDigitalVoice} from '../client/src/vox/digital-voices.js';
import {createChantVoice} from '../client/src/vox/chant.js';
function context(){
 const calls=[],param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(){},setValueAtTime(value,at){calls.push({value,at})}});
 const node=()=>({gain:param(),frequency:param(),detune:param(),Q:param(),pan:param(),playbackRate:param(),connect(){},disconnect(){},setPeriodicWave(){},start(){},stop(){}});
 return {calls,currentTime:0,sampleRate:8000,createGain:node,createOscillator:node,createBufferSource:node,createBiquadFilter:node,createStereoPanner:node,createPeriodicWave:()=>({}),createBuffer(channels,length,rate){return{length,duration:length/rate,copyToChannel(){}}}};
}
test('Per-step pitches schedule at the note onset across choir, space, digital and sampled voices',()=>{
 const initial={hz:220,x:.5,y:.5,formants:[500,1500,2600,3500],sustain:true,talk:false,tempo:98};
 const factories=[c=>createChoirVoice(c,0,initial,123),c=>createSpaceVoice(c,'space',0,initial),c=>createDigitalVoice(c,'droid',0,initial),c=>createChantVoice(c,0,initial,[{root:57,buffer:{duration:2}}],123)];
 for(const create of factories){const c=context(),voice=create(c);c.calls.length=0;voice.schedulePitch(440,3.5);assert.ok(c.calls.length>0);assert.ok(c.calls.every(call=>call.at===3.5&&Number.isFinite(call.value)&&call.value>0));voice.stop(4);voice.disconnect()}
});
test('Sequenced choir remains sustained across the original phrase breath gaps',()=>{
 const voice=createChoirVoice(context(),2,{hz:220,x:.5,y:.5,formants:[500,1500,2600,3500],sustain:true},123);
 for(const at of [1,5,11,28,55])assert.ok(voice.getEnvelope(at)>.7);
});
