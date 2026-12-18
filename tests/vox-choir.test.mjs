import test from 'node:test';
import assert from 'node:assert/strict';
import { createChoirVoice, createRoomImpulse, choralDriftNote, choirPhrases } from '../client/src/vox/choir.js';
import { VOICE_PROFILES, profilePitch } from '../client/src/vox/voice-profiles.js';
function fakeContext(){
 const nodes=[],sources=[],param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v}});
 const node=source=>{const n={gain:param(),frequency:param(),Q:param(),detune:param(),pan:param(),connect(){},disconnect(){this.disconnected=true},setPeriodicWave(){},start(){},stop(){this.stopped=true}};nodes.push(n);if(source)sources.push(n);return n};
 return {nodes,sources,currentTime:0,sampleRate:8000,createGain:()=>node(),createOscillator:()=>node(true),createBufferSource:()=>node(true),createBiquadFilter:()=>node(),createStereoPanner:()=>node(),createPeriodicWave:()=>({}),
 createBuffer:(channels,length,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(length));return{length,sampleRate:rate,duration:length/rate,copyToChannel:(v,c)=>data[c].set(v),getChannelData:c=>data[c]}}};
}
test('Choir phrases include smooth syllables and silent breaths, following a reproducible seed',()=>{
 const context=fakeContext(),initial={hz:440,x:.45,y:.5,formants:[500,1500,2600,3500]};
 const a=createChoirVoice(context,2,initial,123),b=createChoirVoice(context,2,initial,123);
 assert.equal(a.getEnvelope(0),0);let previous=a.getEnvelope(.02),minimum=1,maximum=0;
 for(let i=1;i<3000;i++){
  const at=.02+i/100,value=a.getEnvelope(at);assert.equal(value,b.getEnvelope(at));assert.ok(Math.abs(value-previous)<.13);previous=value;minimum=Math.min(minimum,value);maximum=Math.max(maximum,value);
 }
 assert.ok(minimum===0&&maximum<1&&maximum>.6);
 a.update({...initial,hz:451.3,x:.73,y:.21});a.stop(3);b.stop(3);a.disconnect();b.disconnect();
 assert.ok(context.sources.every(n=>n.stopped));assert.ok(context.nodes.every(n=>n.disconnected));
});
test('Dark Choir permits fractional pitches rather than snapping to a scale',()=>{
 const p=VOICE_PROFILES.choir,a=profilePitch(.4,p),b=profilePitch(.401,p);
 assert.ok(!p.scale);assert.notEqual(a,b);assert.ok(Math.abs(a-b)<.1);assert.ok(!Number.isInteger(a));
});
test('Cathedral impulse has pre-delay, decorrelated stereo and a decaying tail',()=>{
 const context=fakeContext(),room=createRoomImpulse(context),hall=createRoomImpulse(context,true);
 assert.equal(room.duration,1.9);assert.equal(hall.duration,4.8);
 const left=hall.getChannelData(0),right=hall.getChannelData(1);
 assert.ok(left.slice(0,280).every(v=>v===0));assert.notDeepEqual(left,right);
 const energy=(from,to)=>left.slice(from*8000,to*8000).reduce((s,v)=>s+v*v,0);
 assert.ok(energy(.2,1)>energy(3.2,4)*1000);
 assert.ok(left.every(Number.isFinite)&&right.every(Number.isFinite));
});

test('Automatic choir drift holds stable notes near boundaries and stays in a vocal register',()=>{
 assert.equal(choralDriftNote(60.49,60),60);assert.equal(choralDriftNote(60.6,60),60);assert.equal(choralDriftNote(60.8,60),61);assert.equal(choralDriftNote(60.4,61),61);
 assert.equal(choralDriftNote(60.2,undefined),60);assert.ok(VOICE_PROFILES.choir.low>=48&&VOICE_PROFILES.choir.high<=79);
});

 test('Choir sections stagger phrases and provide substantial breath gaps',()=>{
 const a=choirPhrases(0,123),b=choirPhrases(1,123);
 assert.notDeepEqual(a.starts,b.starts);
 assert.ok(a.envelope.filter(v=>v===0).length/a.envelope.length>.15);
 assert.ok(a.starts.length>8);assert.ok(a.envelope.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 });
