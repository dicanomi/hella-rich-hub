import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function processor(){let Processor;const messages=[];const sandbox={sampleRate:48000,currentTime:0,Float32Array,Math,AudioWorkletProcessor:class{constructor(){this.port={postMessage:m=>messages.push(m)}}},registerProcessor:(name,p)=>{Processor=p}};vm.runInNewContext(fs.readFileSync(new URL('../client/public/hella-vox-app/alien-mic-worklet.js',import.meta.url),'utf8'),sandbox);return {node:new Processor(),messages,sandbox};}
test('Live mic processes bounded audio, detects speech, releases on silence and stops',()=>{
 const {node,messages,sandbox}=processor();let peak=0;
 for(let block=0;block<700;block++){
 const input=Float32Array.from({length:128},(_,i)=>block<350?.15*Math.sin(2*Math.PI*180*(block*128+i)/48000):0),output=new Float32Array(128);
 sandbox.currentTime=block*128/48000;assert.equal(node.process([[input]],[[output]]),true);
 for(const x of output){assert.ok(Number.isFinite(x)&&Math.abs(x)<=.55);peak=Math.max(peak,Math.abs(x))}
 }
 assert.ok(peak>.02);assert.ok(messages.some(m=>m.speaking));assert.equal(messages.at(-1).speaking,false);
 node.port.onmessage({data:{stop:true}});assert.equal(node.process([],[[new Float32Array(128)]]),false);
});
test('Mic waveform polarity never affects synthesized output; loud urgent input drives stronger reaction',()=>{
 const a=processor(),b=processor(),quiet=processor();
 for(let block=0;block<100;block++){
  const input=Float32Array.from({length:128},(_,i)=>.2*Math.sin((block*128+i)*.031));
  const inverted=Float32Array.from(input,x=>-x),soft=Float32Array.from(input,x=>x*.1);
  const oa=new Float32Array(128),ob=new Float32Array(128),oq=new Float32Array(128);
  a.node.process([[input]],[[oa]]);b.node.process([[inverted]],[[ob]]);quiet.node.process([[soft]],[[oq]]);
  assert.deepEqual(oa,ob);
 }
 assert.ok(a.messages.at(-1).urgency>quiet.messages.at(-1).urgency);
});
test('All three trigger characters differ and silence remains silent',()=>{
 const signatures=[];for(const kind of ['swarm','abyss','cipher']){const {node}=processor();node.port.onmessage({data:{kind}});const out=new Float32Array(128);node.process([[new Float32Array(128)]],[[out]]);assert.ok(out.every(x=>x===0));for(let i=0;i<30;i++)node.process([[Float32Array.from({length:128},(_,j)=>.15*Math.sin((i*128+j)*.03))]],[[out]]);signatures.push(Array.from(out).join(','))}assert.equal(new Set(signatures).size,3);
});

test('Vocoder follows vocal spectrum, not just loudness, and responds within 25ms',()=>{
 const a=processor(),b=processor();let difference=0,first=-1;
 for(let block=0;block<150;block++){
  const ia=Float32Array.from({length:128},(_,i)=>.15*Math.sin(2*Math.PI*300*(block*128+i)/48000));
  const ib=Float32Array.from({length:128},(_,i)=>.15*Math.sin(2*Math.PI*2200*(block*128+i)/48000));
  const oa=new Float32Array(128),ob=new Float32Array(128);a.node.process([[ia]],[[oa]]);b.node.process([[ib]],[[ob]]);
  for(let i=0;i<128;i++){difference+=Math.abs(oa[i]-ob[i]);if(first<0&&Math.abs(oa[i])>.005)first=block*128+i}
 }
 assert.ok(difference>10,'Different mouth resonances must produce different audio');
 assert.ok(first>=0&&first<1200,'Worklet onset within 25ms, excluding device latency');
});
test('Every selectable sound has a supported vocoder character with audible bounded output',async()=>{
 const {VOICE_PROFILES}=await import('../client/src/vox/voice-profiles.js');
 const signatures=new Set();
 for(const kind of Object.keys(VOICE_PROFILES)){
  const {node}=processor();node.port.onmessage({data:{kind}});assert.equal(node.kind,kind);
  const out=new Float32Array(128);let peak=0;
  for(let b=0;b<80;b++){const input=Float32Array.from({length:128},(_,i)=>.15*Math.sin((b*128+i)*.037));node.process([[input]],[[out]]);for(const x of out){assert.ok(Number.isFinite(x)&&Math.abs(x)<=.55);peak=Math.max(peak,Math.abs(x))}}
  assert.ok(peak>.005);signatures.add(Array.from(out).join(','));
 }
 assert.equal(signatures.size,Object.keys(VOICE_PROFILES).length);
});
