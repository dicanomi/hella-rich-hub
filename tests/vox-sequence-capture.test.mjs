import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {capturedSteps,captureWindow,createCapturedVoice} from '../client/src/vox/sequence-capture.js';
import {validSession} from '../client/src/vox/session-recovery.js';
test('Capture window uses a completed kit-aligned bar, not the click time',()=>{
 assert.deepEqual(captureWindow(7.3,120,8.05),{end:6.050000000000001,duration:2});
 const w=captureWindow(100,20,108);assert.equal(w.duration,12);assert.equal(w.end,96);
});
test('Captured grid retains quiet sustained energy and real rests without invented hits',()=>{
 const c=new Float32Array(160);c.fill(.00002,20,40);const steps=capturedSteps([c,c]);assert.deepEqual(steps,[0,0,.8,.8,...Array(12).fill(0)]);
});
test('Worklet captures independent stereo creature samples at the requested audio frame',()=>{
 let Processor,result;const sandbox={sampleRate:16,currentFrame:0,Float32Array,AudioWorkletProcessor:class{constructor(){this.port={postMessage:x=>result=x}}},registerProcessor:(name,p)=>Processor=p};vm.createContext(sandbox);vm.runInContext(fs.readFileSync('client/public/hella-vox-app/sequence-capture-worklet.js','utf8'),sandbox);
 const p=new Processor();for(let frame=0;frame<96;frame+=8){sandbox.currentFrame=frame;p.process(Array.from({length:7},(_,r)=>[Float32Array.from({length:8},(_,i)=>r*100+frame+i),Float32Array.from({length:8},(_,i)=>-r*100-frame-i)]),[[new Float32Array(8)]])}
 sandbox.currentFrame=96;p.port.onmessage({data:{type:'capture',id:1,end:5,duration:2}});
 assert.equal(result.channels[3][0].length,32);assert.deepEqual([...result.channels[3][0]],Array.from({length:32},(_,i)=>348+i));assert.equal(result.channels[3][1][31],-379);
});
test('Captured audio plays at unity pitch and level with overlapping click-free slice edges',()=>{
 const nodes=[],curves=[];const context={currentTime:0,createBuffer:(n,len,rate)=>({duration:len/rate,copyToChannel(){}}),createBufferSource(){const s={playbackRate:{},connect(){},disconnect(){},start(...x){this.startArgs=x},stop(...x){this.stopArgs=x}};nodes.push(s);return s},createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime:(v,t)=>curves.push([v,t]),linearRampToValueAtTime:(v,t)=>curves.push([v,t]),cancelScheduledValues(){},setTargetAtTime(){}}}}};
 const capture={sampleRate:100,channels:[new Float32Array(200),new Float32Array(200)]};const voice=createCapturedVoice(context,capture,{});
 voice.trigger(2,.125,0,.8,0);voice.trigger(2.125,.125,0,.8,1);
 assert.equal(nodes[0].playbackRate.value,1);assert.equal(nodes[1].playbackRate.value,1);assert.ok(nodes[0].stopArgs[0]>nodes[1].startArgs[0]);assert.ok(curves.every(([v])=>v>=0&&v<=1));
});
test('Recovery rejects incompatible and malformed session structures',()=>{
 assert.equal(validSession(null),false);assert.equal(validSession({version:2}),false);
 const s={version:1,mode:'seq',preset:{version:1},rows:Array.from({length:7},()=>({steps:Array(16).fill(.8)})),kits:[]};assert.equal(validSession(s),true);s.rows[0].steps[0]=Infinity;assert.equal(validSession(s),false);
});
