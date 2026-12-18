import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {grainSettings,cloudPeaks,createGrainCloud} from '../client/src/vox/grain-cloud.js';
function processor(){let Processor;const messages=[];vm.runInNewContext(fs.readFileSync(new URL('../client/public/hella-vox-app/cloud-capture-worklet.js',import.meta.url),'utf8'),{sampleRate:1000,Float32Array,Math,AudioWorkletProcessor:class{constructor(){this.port={postMessage:m=>messages.push(m)}}},registerProcessor:(name,p)=>Processor=p});return {node:new Processor(),messages}}
test('Capture retains exactly the last two seconds in chronological order and keeps stereo silence',()=>{
 const {node,messages}=processor();for(let block=0;block<30;block++)node.process([[Float32Array.from({length:100},(_,i)=>(block*100+i)/10000),new Float32Array(100)]],[[new Float32Array(100),new Float32Array(100)]]);
 node.port.onmessage({data:{type:'capture',id:7}});const m=messages[0];assert.equal(m.id,7);assert.equal(m.channels[0].length,2000);assert.ok(Math.abs(m.channels[0][0]-.1)<1e-7);assert.ok(Math.abs(m.channels[0].at(-1)-.2999)<1e-7);assert.ok(m.channels[1].every(x=>x===0));
});
test('Capture is a silent sidechain, clear removes previous audio, and stop ends processing',()=>{
 const {node,messages}=processor(),output=new Float32Array(128);node.process([[new Float32Array(128).fill(.2)]],[[output]]);assert.ok(output.every(x=>x===0));node.port.onmessage({data:{type:'clear'}});node.port.onmessage({data:{type:'capture',id:1}});assert.equal(messages[0].channels[0].length,0);node.port.onmessage({data:{type:'stop'}});assert.equal(node.process([],[]),false);
});
test('Grain texture raises density, uses bounded scan/pitch/pan and nonzero windows',()=>{
 assert.ok(grainSettings(1,.5).interval<grainSettings(0,.5).interval);
 for(const t of [0,.5,1])for(const x of [0,.5,1])for(const random of [()=>0,()=>1]){const p=grainSettings(t,x,random);assert.ok(p.position>=0&&p.position<=1);assert.ok(p.duration>=.07&&p.duration<=.31);assert.ok(p.rate>.8&&p.rate<1.2);assert.ok(Math.abs(p.pan)<=.75)}
 const peaks=cloudPeaks([Float32Array.from([0,.2,-.8,.1]),Float32Array.from([0,.5,0,0])],2);assert.ok(Math.abs(peaks[0]-.5)<1e-6);assert.ok(Math.abs(peaks[1]-.8)<1e-6);
});

test('Cloud schedules windowed grains, recaptures without cutting active grains, and cleans up',async()=>{
 const nodes=[],sources=[],messages=[],states=[];let tick,cleared=false;
 const param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v},setValueCurveAtTime(curve){this.curve=curve}});
 const make=()=>{const n={gain:param(),pan:param(),playbackRate:param(),connect(){},disconnect(){this.disconnected=true},start(...args){this.started=args},stop(...args){this.stopped=args}};nodes.push(n);return n};
 const input=make(),capture=make();capture.port={postMessage:m=>messages.push(m),close(){this.closed=true}};
 const ctx={currentTime:0,state:'running',sampleRate:1000,destination:make(),createGain:make,createStereoPanner:make,createBufferSource(){const n=make();sources.push(n);return n},createBuffer:(c,length,rate)=>({duration:length/rate,copyToChannel(){}})};
 const cloud=createGrainCloud(ctx,input,{loadModule:async()=>{},createNode:()=>capture,setTimer(fn){tick=fn;return 5},clearTimer(){cleared=true},onState:s=>states.push(s)});
 await cloud.capture();const id=messages.at(-1).id;capture.port.onmessage({data:{id,channels:[new Float32Array(1000).fill(.2),new Float32Array(1000).fill(.1)]}});
 assert.ok(states.some(s=>s.captured));cloud.update(true,.4,.6,.5);tick();assert.ok(sources.length>0);assert.ok(nodes.some(n=>n.gain.curve?.[0]===0));
 const first=sources[0],firstStop=first.stopped;await cloud.capture();capture.port.onmessage({data:{id:messages.at(-1).id,channels:[new Float32Array(1000).fill(.3),new Float32Array(1000).fill(.1)]}});assert.equal(first.stopped,firstStop);
 cloud.clear();assert.equal(cloud.out.gain.value,0);assert.equal(messages.at(-1).type,'clear');cloud.stop();cloud.stop();assert.ok(cleared);assert.ok(capture.port.closed);assert.ok(sources.every(s=>s.disconnected));
});
