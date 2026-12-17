import test from 'node:test';
import assert from 'node:assert/strict';
import {noiseSamples,AMBIENCE_THEMES,createAmbience} from '../client/src/vox/ambience.js';
import {createSpaceVoice} from '../client/src/vox/space-voices.js';
import {VOICE_PROFILES} from '../client/src/vox/voice-profiles.js';
const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},cancelScheduledValues(){},cancelAndHoldAtTime(){}});
function audio(){const nodes=[];const node=()=>{const n={gain:param(),frequency:param(),Q:param(),pan:param(),detune:param(),connect(){},disconnect(){this.disconnected=true},start(){},stop(){this.stopped=true}};nodes.push(n);return n};return {nodes,currentTime:0,sampleRate:8000,createGain:node,createOscillator:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource:node,createBuffer:(_,length)=>({copyToChannel(){},length})}}
test('White, pink and brown noise are bounded, tapered, repeatable and spectrally distinct',()=>{
 const detail=[];
 for(const color of ['white','pink','brown']){const data=noiseSamples(color,32000,42);assert.deepEqual(data,noiseSamples(color,32000,42));assert.equal(Math.abs(data[0]),0);assert.equal(Math.abs(data.at(-1)),0);let sum=0,diff=0;for(let i=1;i<data.length;i++){assert.ok(Number.isFinite(data[i])&&Math.abs(data[i])<=.85);sum+=data[i]**2;diff+=(data[i]-data[i-1])**2}assert.ok(Math.sqrt(sum/data.length)>.1);detail.push(diff/sum)}
 assert.ok(detail[0]>detail[1]&&detail[1]>detail[2]);assert.throws(()=>noiseSamples('red',100),RangeError);
});
test('Every sound theme has bounded filtered ambience and all three noise colors are used',()=>{
 for(const key of Object.keys(VOICE_PROFILES)){const p=AMBIENCE_THEMES[key];assert.ok(p);assert.ok(p.low>=80&&p.high<=2400&&p.low<p.high)}assert.equal(new Set(Object.values(AMBIENCE_THEMES).map(p=>p.color)).size,3);
});
test('Ambience crossfades, bypasses independently and cleans up all sources',()=>{
 const context=audio(),bed=createAmbience(context);bed.update('theremin',true,.2);bed.update('space',true,.2);bed.update('radio',false,.2);assert.ok(context.nodes.every(n=>!n.gain||Number.isFinite(n.gain.value)));bed.stop();assert.ok(context.nodes.every(n=>n.disconnected));assert.equal(context.nodes.filter(n=>n.stopped).length,3);
});
for(const kind of ['theremin','space','radio'])test(`${kind} supports smooth free pitch and full node cleanup`,()=>{
 const context=audio(),v=createSpaceVoice(context,kind,2,{hz:220.17,x:.4});v.update({hz:313.27,x:.8});assert.ok(v.getEnvelope(2)>0&&v.getEnvelope(2)<1);assert.ok(context.nodes.some(n=>n.frequency.value===313.27));v.stop(5);v.disconnect();assert.equal(context.nodes.filter(n=>n.stopped).length,4);assert.ok(context.nodes.every(n=>n.disconnected));
});
