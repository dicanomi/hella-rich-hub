import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {recordingFilename,wavFile,RECORDING_LIMIT_SECONDS} from '../client/src/vox/recording.js';
test('Take names are structured, filename safe, and unique even within the same millisecond',()=>{
 const date=new Date('2026-12-17T23:12:31.123Z'),a=recordingFilename('dream',60,date,'abc-123'),b=recordingFilename('dream',60,date,'def-456');assert.notEqual(a,b);assert.match(a,/^hella-vox_dream_60bpm_20261217T231231-123Z_abc-123\.wav$/);assert.ok(!/[\/\\]/.test(recordingFilename('../dream',60,date,'abc')));
});
test('Stereo PCM WAV has correct header, data length, sample rate and short de-click fades',async()=>{
 const chunk=new ArrayBuffer(2000*4),data=new DataView(chunk);for(let i=0;i<2000;i++){data.setInt16(i*4,16000,true);data.setInt16(i*4+2,-12000,true)}
 const blob=wavFile([chunk],48000,2000),buffer=Buffer.from(await blob.arrayBuffer());assert.equal(blob.type,'audio/wav');assert.equal(buffer.toString('ascii',0,4),'RIFF');assert.equal(buffer.readUInt16LE(22),2);assert.equal(buffer.readUInt32LE(24),48000);assert.equal(buffer.readUInt32LE(40),8000);assert.equal(buffer.length,8044);assert.equal(buffer.readInt16LE(44),0);assert.equal(buffer.readInt16LE(buffer.length-2),0);assert.equal(buffer.readInt16LE(44+1000*4),16000);assert.equal(data.getInt16(0,true),16000,'Caller data is not mutated');
});
test('Incomplete and oversized recordings are rejected',()=>{
 assert.throws(()=>wavFile([new ArrayBuffer(4)],48000,2),/Incomplete/);assert.throws(()=>wavFile([],48000,48000*(RECORDING_LIMIT_SECONDS+1)),RangeError);
});
function processor(limit=10000){let Constructor;const messages=[];class Base{constructor(){this.port={postMessage:m=>messages.push(m)}}}
 vm.runInNewContext(fs.readFileSync(new URL('../client/public/hella-vox-app/recording-worklet.js',import.meta.url),'utf8'),{AudioWorkletProcessor:Base,registerProcessor:(_,value)=>Constructor=value,ArrayBuffer,DataView,Math});return {p:new Constructor({processorOptions:{maxFrames:limit}}),messages};
}
test('Worklet captures stereo, clips safely, flushes the final partial chunk once, and outputs silence',()=>{
 const {p,messages}=processor(),left=new Float32Array(128).fill(2),right=new Float32Array(128).fill(-2),out=[new Float32Array(128).fill(1),new Float32Array(128).fill(1)];
 assert.equal(p.process([[left,right]],[out]),true);assert.ok(out.every(channel=>channel.every(x=>x===0)));
 p.port.onmessage({data:{type:'stop'}});p.port.onmessage({data:{type:'stop'}});assert.equal(messages.filter(m=>m.type==='done').length,1);const chunks=messages.filter(m=>m.type==='chunk');assert.equal(chunks.length,1);assert.equal(chunks[0].data.byteLength,128*4);const pcm=new DataView(chunks[0].data);assert.equal(pcm.getInt16(0,true),32767);assert.equal(pcm.getInt16(2,true),-32768);assert.equal(p.process([[left,right]],[out]),false);
});
test('Worklet duplicates mono input and stops exactly at the frame limit',()=>{
 const {p,messages}=processor(200),input=new Float32Array(128).fill(.5);p.process([[input]],[[new Float32Array(128)]]);assert.equal(p.process([[input]],[[new Float32Array(128)]]),false);const chunk=messages.find(m=>m.type==='chunk');assert.equal(chunk.data.byteLength,800);const pcm=new DataView(chunk.data);assert.equal(pcm.getInt16(0,true),pcm.getInt16(2,true));assert.equal(messages.at(-1).type,'done');
});

test('Recorder cancels pending module startup, flushes a completed take and supports recording again',async()=>{
 const {createWavRecorder}=await import('../client/src/vox/recording.js');
 const oldNode=globalThis.AudioWorkletNode,oldDocument=globalThis.document;let current,finishLoading;
 globalThis.document={baseURI:'https://example.test/hella-vox-app/'};
 globalThis.AudioWorkletNode=class{constructor(){current=this;this.port={postMessage:()=>queueMicrotask(()=>this.port.onmessage({data:{type:'done'}})),close(){}}}connect(){}disconnect(){}};
 try{
  const context={sampleRate:48000,destination:{},audioWorklet:{addModule:()=>new Promise(resolve=>finishLoading=resolve)}};
  const source={connect(){},disconnect(){}},completed=[],states=[];
  const recorder=createWavRecorder(context,source,{onComplete:(file,name)=>completed.push({file,name}),onState:state=>states.push(state)});
  const first=recorder.start('first.wav');await recorder.stop();finishLoading();await first;assert.equal(recorder.state,'idle');assert.equal(current,undefined);
  await recorder.start('second.wav');assert.equal(recorder.state,'recording');current.port.onmessage({data:{type:'chunk',data:new ArrayBuffer(40)}});await recorder.stop();assert.equal(completed.length,1);assert.equal(completed[0].name,'second.wav');assert.equal(completed[0].file.size,84);assert.equal(recorder.state,'idle');
  await recorder.start('third.wav');current.port.onmessage({data:{type:'chunk',data:new ArrayBuffer(80)}});await recorder.stop();assert.equal(completed[1].name,'third.wav');assert.equal(completed[1].file.size,124);assert.ok(states.includes('stopping'));
 }finally{globalThis.AudioWorkletNode=oldNode;globalThis.document=oldDocument}
});
