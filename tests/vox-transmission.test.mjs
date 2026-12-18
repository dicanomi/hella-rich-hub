import test from 'node:test';
import assert from 'node:assert/strict';
import {transmissionPacket,transmissionDecision,createTransmissionAmbience} from '../client/src/vox/transmission-ambience.js';
test('Transmission packets vary, remain bounded and have soft edges',()=>{
 const a=transmissionPacket(42),b=transmissionPacket(43);assert.deepEqual(a,transmissionPacket(42));assert.notDeepEqual(a,b);
 assert.equal(a[0],0);assert.ok(Math.abs(a.at(-1))<.0001);
 assert.ok(a.some(v=>Math.abs(v)>.05));assert.ok(a.every(v=>Number.isFinite(v)&&Math.abs(v)<.4));
});
test('Signals wait for both a vocal pause and their independent cooldown',()=>{
 assert.equal(transmissionDecision(10,9,8,0,true),true);
 for(const args of [[10,9.96,8,0,true],[10,9,11,0,true],[10,9,8,.2,true],[10,9,8,0,false]])assert.equal(transmissionDecision(...args),false);
});
test('Live scheduler ducks during voices, answers pauses, bypasses and releases resources',()=>{
 const nodes=[],sources=[];let tick,cleared=false;
 const param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v}});
 const node=()=>{const n={gain:param(),playbackRate:param(),detune:param(),frequency:param(),Q:param(),pan:param(),connect(){},disconnect(){this.disconnected=true},start(){this.started=true},stop(){this.stopped=true}};nodes.push(n);return n};
 const ctx={currentTime:0,state:'running',createGain:node,createOscillator:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){const n=node();sources.push(n);return n},createBuffer(){return {copyToChannel(){}}}};
 const bed=createTransmissionAmbience(ctx,{random:()=>.5,setTimer(fn){tick=fn;return 7},clearTimer(id){assert.equal(id,7);cleared=true}});
 bed.update('radio',true,.2);bed.setPitch(-12);assert.equal(nodes[4].detune.value,-1200);ctx.currentTime=2;bed.setActivity(.6);tick();assert.equal(sources.length,0);assert.equal(nodes[1].gain.value,.55);
 bed.setActivity(0);ctx.currentTime=2.03;tick();assert.equal(sources.length,0);
 ctx.currentTime=2.6;tick();assert.equal(sources.length,1);assert.ok(sources[0].started);assert.equal(sources[0].playbackRate.value,.5);bed.setPitch(12);assert.equal(sources[0].playbackRate.value,2);assert.equal(nodes[5].detune.value,1200);assert.equal(nodes[1].gain.value,1);
 ctx.currentTime=2.7;bed.setActivity(.8);tick();assert.equal(nodes[1].gain.value,.55);
 bed.update('radio',false,.2);bed.setActivity(0);ctx.currentTime=30;tick();assert.equal(sources.length,1);assert.equal(bed.out.gain.value,0);
 bed.stop();bed.stop();assert.ok(cleared);assert.ok(nodes.every(n=>n.disconnected));assert.ok(sources[0].stopped);
});

test('Overlapping voices cannot starve transmission indefinitely',()=>{
 for(let now=2;now<5.5;now+=.1)assert.equal(transmissionDecision(now,now,2,.8,true),false);
 assert.equal(transmissionDecision(5.5,5.5,2,.8,true),true);
 assert.equal(transmissionDecision(5.5,5.5,2,.8,false),false);
 assert.equal(transmissionDecision(2.1,2,2,.035,true),true);
});
