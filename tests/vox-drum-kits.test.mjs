import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {DRUM_SOUNDS,DRUM_KITS,loadDrumSample,createDrumVoice} from '../client/src/vox/drum-kits.js';
const base=new URL('../client/public/hella-vox-app/samples/drums/',import.meta.url);
test('Every drum option has a real local WAV with pinned provenance and intact bytes',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('sources.json',base)));assert.equal(manifest.length,29);assert.equal(Object.keys(DRUM_SOUNDS).length,29);
 for(const entry of manifest){assert.ok(DRUM_SOUNDS[entry.id]);const data=fs.readFileSync(new URL(entry.file,base));assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WAVE');assert.equal(crypto.createHash('sha256').update(data).digest('hex'),entry.sha256)}
 for(const kit of Object.values(DRUM_KITS)){assert.equal(kit.length,7);assert.ok(kit.every(id=>DRUM_SOUNDS[id]))}
});
test('Drum buffers load once per context and failed requests can retry',async()=>{
 globalThis.document={baseURI:'http://localhost/hella-vox-app/'};const ctx={decodeAudioData:async()=>({duration:1})};let calls=0;const fetcher=async()=>{calls++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}};
 const a=await loadDrumSample(ctx,'808-kick',fetcher),b=await loadDrumSample(ctx,'808-kick',fetcher);assert.equal(a,b);assert.equal(calls,1);
 await assert.rejects(loadDrumSample(ctx,'909-kick',async()=>({ok:false})));await loadDrumSample(ctx,'909-kick',fetcher);assert.equal(calls,2);
});
test('Drum hits start at the audio clock, transpose independently, and closed hats choke open hats',()=>{
 const nodes=[],param=()=>({value:0,setTargetAtTime(v,at){this.fade={v,at}}}),node=()=>{const n={gain:param(),playbackRate:param(),connect(){},disconnect(){},start(at){this.started=at},stop(at){this.stopped=at}};nodes.push(n);return n};
 const ctx={createGain:node,createStereoPanner:node,createBufferSource:node},open=createDrumVoice(ctx,'909-open-hat',{}),closed=createDrumVoice(ctx,'909-closed-hat',{});
 open.trigger(1,.1,440,.7);const source=nodes.find(n=>n.started===1);assert.equal(source.playbackRate.value,2);assert.equal(source.stopped,undefined);
 closed.trigger(1.5,.1,220);assert.equal(source.stopped,1.525);open.stop(2);closed.stop(2);open.disconnect();closed.disconnect();
});

test('A closed hat cannot choke another kit track using the same samples',()=>{
 const nodes=[],param=()=>({value:0,setTargetAtTime(){}}),node=()=>{const n={gain:param(),playbackRate:param(),connect(){},disconnect(){},start(at){this.started=at},stop(at){this.stopped=at}};nodes.push(n);return n};
 const ctx={createGain:node,createStereoPanner:node,createBufferSource:node},trackA={},trackB={};
 const open=createDrumVoice(ctx,'808-open-hat',{},trackA),otherClosed=createDrumVoice(ctx,'808-closed-hat',{},trackB),ownClosed=createDrumVoice(ctx,'808-closed-hat',{},trackA);
 open.trigger(1,.1,220);const source=nodes.find(n=>n.started===1);otherClosed.trigger(1.2,.1,220);assert.equal(source.stopped,undefined);ownClosed.trigger(1.4,.1,220);assert.equal(source.stopped,1.4249999999999998);
});
