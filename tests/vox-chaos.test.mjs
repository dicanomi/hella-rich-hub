import test from 'node:test';
import assert from 'node:assert/strict';
import {chaosPacket,chaosMutation,createChaos,chaosEnvelope,chaosPulse,chaosVoiceRange} from '../client/src/vox/chaos.js';
import {VOICE_PROFILES} from '../client/src/vox/voice-profiles.js';
test('Every theme has distinct, bounded original chaos accents with soft edges',()=>{
 const signatures=new Set();for(const key of Object.keys(VOICE_PROFILES)){const data=chaosPacket(key,42,.8);assert.deepEqual(data,chaosPacket(key,42,.8));assert.equal(Math.abs(data[0]),0);assert.ok(Math.abs(data.at(-1))<.0001);assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.4));assert.ok(data.some(x=>Math.abs(x)>.01));signatures.add(data.slice(100,150).join(','))}assert.equal(signatures.size,Object.keys(VOICE_PROFILES).length);
});
test('Voice mutations enter and leave smoothly and restore original tuning',()=>{
 const event={at:1,duration:2,semitones:8,vowel:.3};assert.deepEqual(chaosMutation(event,0),{semitones:0,vowel:0});assert.deepEqual(chaosMutation(event,1),{semitones:0,vowel:0});assert.deepEqual(chaosMutation(event,2),{semitones:8,vowel:.3});assert.deepEqual(chaosMutation(event,4),{semitones:0,vowel:0});
});
test('Chaos adds signals, mutates an active voice and stops cleanly on bypass',()=>{
 let tick,cleared=false,changes=0;const nodes=[];const param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v}});
 const node=()=>{const n={gain:param(),pan:param(),connect(){},disconnect(){this.disconnected=true},start(){this.started=true},stop(){this.stopped=true}};nodes.push(n);return n};
 const ctx={currentTime:0,state:'running',createGain:node,createStereoPanner:node,createBufferSource:node,createBuffer(){return {copyToChannel(){}}}},chaos=createChaos(ctx,{getActive:()=>[2],random:()=>.75,onChange:()=>changes++,setTimer(fn){tick=fn},clearTimer(){cleared=true}});
 chaos.update(true,.8,'computer');ctx.currentTime=1;tick();assert.ok(nodes.some(n=>n.started));assert.equal(chaos.visual(2,1).pulse,0);assert.ok(chaos.visual(2,1.3).pulse>0);ctx.currentTime=1.5;assert.ok(chaos.mutation(2).semitones>0);chaos.update(false,.8,'computer');assert.deepEqual(chaos.mutation(2),{semitones:0,vowel:0});assert.equal(chaos.out.gain.value,0);assert.equal(chaos.visual(2,1.3).pulse,0);assert.ok(changes>0);chaos.stop();assert.ok(cleared);assert.ok(nodes.every(n=>n.disconnected));
});

test('CHAOS visual pulses read the actual packet envelope on the audio clock',()=>{
 const data=new Float32Array(1600);data.fill(.2,320,480);data.fill(.4,960,1120);const event={at:5,amount:.8,envelope:chaosEnvelope(data)};
 assert.equal(chaosPulse(event,4.999),0);assert.equal(chaosPulse(event,5.01),0);assert.ok(Math.abs(chaosPulse(event,5.024)-.4)<1e-6);assert.ok(Math.abs(chaosPulse(event,5.064)-.8)<1e-6);assert.equal(chaosPulse(event,5.2),0);
});
test('Choir and chant use human-scale CHAOS variation instead of octave siren sweeps',()=>{
 for(const theme of ['choir','chant']){const range=chaosVoiceRange(theme,1);assert.ok(range.pitch<=.5);assert.ok(range.vowel<=.15)}assert.equal(chaosVoiceRange('computer',1).pitch,12);
});
