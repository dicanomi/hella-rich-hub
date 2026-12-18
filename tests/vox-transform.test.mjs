import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function processor(rate=24000){let Processor;vm.runInNewContext(fs.readFileSync(new URL('../client/public/hella-vox-app/transform-worklet.js',import.meta.url),'utf8'),{sampleRate:rate,Math,Float32Array,AudioWorkletProcessor:class{constructor(){this.port={}}},registerProcessor:(name,p)=>Processor=p});return new Processor()}
function render(mode,character=.5,motion=.45){const p=processor(),result=[];p.port.onmessage({data:{type:'settings',mode,character,motion}});for(let b=0;b<400;b++){const input=Float32Array.from({length:128},(_,i)=>.2*Math.sin((b*128+i)*2*Math.PI*220/24000)),out=[new Float32Array(128),new Float32Array(128)];p.process([[input]], [out]);result.push(...out[0])}return {p,result}}
test('Transform modes substantially change input and produce three distinct bounded outputs',()=>{
 const signatures=[];for(let mode=0;mode<3;mode++)for(const amount of [0,.5,1]){const {result}=render(mode,amount,amount);assert.ok(result.every(v=>Number.isFinite(v)&&Math.abs(v)<=.8));const tail=result.slice(12000);assert.ok(tail.reduce((s,v)=>s+v*v,0)/tail.length>.0001);if(amount===.5)signatures.push(tail.slice(0,1000));}
 assert.notDeepEqual(signatures[0],signatures[1]);assert.notDeepEqual(signatures[1],signatures[2]);
});
test('Transform is silent with no input and clear erases captured audio before mic focus changes',()=>{
 for(let mode=0;mode<3;mode++){const {p}=render(mode);p.port.onmessage({data:{type:'clear'}});const out=[new Float32Array(128),new Float32Array(128)];p.process([], [out]);assert.ok(out.every(c=>c.every(v=>v===0)));p.port.onmessage({data:{type:'stop'}});assert.equal(p.process([], [out]),false)}
});
test('Transform handles rapid mode and graph changes at Safari and desktop sample rates',()=>{
 for(const rate of [44100,48000]){const p=processor(rate);for(let b=0;b<500;b++){p.port.onmessage({data:{type:'settings',mode:b%3,character:(b%101)/100,motion:(b%77)/76}});const out=[new Float32Array(128),new Float32Array(128)];p.process([[new Float32Array(128).fill(.4)]],[out]);assert.ok(out.every(c=>c.every(v=>Number.isFinite(v)&&Math.abs(v)<=.8)))}}
});
