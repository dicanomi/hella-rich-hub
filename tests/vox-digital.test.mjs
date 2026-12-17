import test from 'node:test';
import assert from 'node:assert/strict';
import { robotPhrase, createDigitalVoice } from '../client/src/vox/digital-voices.js';
for(const kind of ['droid','computer','binary'])test(`${kind} phrases have smooth bounded envelopes, audible syllables and actual pauses`,()=>{
  const phrase=robotPhrase(kind,2,123),again=robotPhrase(kind,2,123),other=robotPhrase(kind,3,123);
  assert.deepEqual(phrase,again);assert.notDeepEqual(phrase.pitch,other.pitch);
  assert.ok(phrase.pitch.every(v=>Number.isFinite(v)&&v>=.5&&v<=4));
  assert.ok(phrase.envelope.every(v=>v>=0&&v<=1));
  const silent=phrase.envelope.filter(v=>v===0).length;
  assert.ok(silent>phrase.envelope.length*.2&&silent<phrase.envelope.length*.9);
  for(let i=1;i<phrase.envelope.length;i++)assert.ok(Math.abs(phrase.envelope[i]-phrase.envelope[i-1])<.04);
});
test('Digital voice preserves connections while switching between TALK and HOLD and exposes matching visual envelope',()=>{
  const nodes=[],param=()=>({value:0,cancelAndHoldAtTime(){},setTargetAtTime(v){this.value=v}});
  const node=()=>{const n={gain:param(),frequency:param(),Q:param(),pan:param(),connect(){},disconnect(){this.disconnected=true},start(){},stop(){this.stopped=true}};nodes.push(n);return n};
  const context={currentTime:0,createOscillator:node,createGain:node,createBiquadFilter:node,createStereoPanner:node,
    createBufferSource:node,createBuffer:(_,length)=>{const data=new Float32Array(length);return{copyToChannel:v=>data.set(v),getChannelData:()=>data}}};
  const voice=createDigitalVoice(context,'droid',1,{hz:440,x:.5,talk:true});
  assert.equal(voice.getEnvelope(0),0);voice.update({hz:330,x:.8,talk:false});assert.equal(voice.getEnvelope(1),.6);
  voice.update({hz:550,x:.2,talk:true});assert.ok(voice.getEnvelope(1)>=0&&voice.getEnvelope(1)<=1);
  voice.stop(2);voice.disconnect();assert.ok(nodes.every(n=>n.disconnected));
  assert.equal(nodes.filter(n=>n.stopped).length,4);
});
