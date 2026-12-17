import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHANT_SAMPLES, chantPattern, sampleWeights, loadChantSamples, createChantVoice } from '../client/src/vox/chant.js';
for(const bpm of [20,120,320])test(`CHANT ${bpm} BPM: full four-bar phrase, smooth edges and varied mouth shapes`,()=>{
 const p=chantPattern(bpm,1,123);assert.equal(p.envelope.length,Math.round(16*60/bpm*8000));
 assert.ok(p.envelope.some(v=>v>.5)&&p.envelope.some(v=>v===0));
 assert.ok(p.envelope.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 for(let i=1;i<p.envelope.length;i++)assert.ok(Math.abs(p.envelope[i]-p.envelope[i-1])<.03);
 assert.ok(Math.min(...p.vowel.filter((_,i)=>i%1000===0))<0&&Math.max(...p.vowel.filter((_,i)=>i%1000===0))>0);
});
test('Sample interpolation stays between neighboring recordings with bounded equal-power gain',()=>{
 for(let note=40;note<=80;note+=.1){const weights=sampleWeights(note);assert.ok(weights.filter(v=>v>0).length<=2);assert.ok(weights.every(v=>v>=0&&v<=1));assert.ok(Math.abs(weights.reduce((s,v)=>s+v*v,0)-1)<1e-12)}
});
test('Only one set of four sample requests is made per audio context',async()=>{
 let requests=0;const context={decodeAudioData:async()=>({duration:2.44})},fetcher=async()=>{requests++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}};
 const a=loadChantSamples(context,'https://example.test/samples/',fetcher),b=loadChantSamples(context,'https://example.test/samples/',fetcher);
 assert.equal(a,b);assert.equal((await a).length,4);assert.equal(requests,4);
});
test('Sample assets are small mono PCM loops with a CC0 provenance file',()=>{
 let bytes=0;
 for(const {file} of CHANT_SAMPLES){const b=fs.readFileSync(new URL('../client/public/hella-vox-app/samples/'+file,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),32000);assert.equal(b.readUInt16LE(34),16);bytes+=b.length;let peak=0;for(let i=44;i<b.length;i+=2)peak=Math.max(peak,Math.abs(b.readInt16LE(i)/32768));assert.ok(peak<.81);assert.ok(Math.abs(b.readInt16LE(44)-b.readInt16LE(b.length-2))/32768<.15)}
 assert.ok(bytes<650000);assert.match(fs.readFileSync(new URL('../client/public/hella-vox-app/samples/CC0-1.0.txt',import.meta.url),'utf8'),/CC0 1.0 Universal/);
});
test('CHANT holds voices, tracks tempo changes and stops every source cleanly',()=>{
 const nodes=[],sources=[],param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v}});
 const node=source=>{const n={gain:param(),Q:param(),frequency:param(),pan:param(),detune:param(),playbackRate:param(),connect(){},disconnect(){this.disconnected=true},start(){},stop(){this.stopped=true}};nodes.push(n);if(source)sources.push(n);return n};
 const context={currentTime:0,sampleRate:8000,createGain:()=>node(),createBiquadFilter:()=>node(),createStereoPanner:()=>node(),createBufferSource:()=>node(true),createBuffer:(_,length)=>({length,duration:length/8000,copyToChannel(){}})};
 const bank=CHANT_SAMPLES.map(s=>({...s,buffer:{duration:2.44}}));const initial={hz:220,x:.4,tempo:120,talk:true},voice=createChantVoice(context,0,initial,bank,123);
 assert.equal(voice.getEnvelope(0),0);context.currentTime=1;voice.update({...initial,tempo:180,talk:false});assert.equal(voice.getEnvelope(1),.7);
 voice.update({...initial,tempo:180});assert.ok(Number.isFinite(voice.getEnvelope(2)));voice.stop(3);voice.disconnect();assert.ok(sources.every(n=>n.stopped));assert.ok(nodes.every(n=>n.disconnected));
});
