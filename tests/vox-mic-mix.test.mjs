import test from 'node:test';
import assert from 'node:assert/strict';
import {createMicMix} from '../client/src/vox/mic-mix.js';
globalThis.document={baseURI:'http://localhost/'};globalThis.AudioWorkletNode=class{constructor(){this.links=[];this.port={postMessage(){},close(){}}}connect(node){this.links.push(node)}disconnect(){}};
const param=()=>({value:0,setTargetAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},cancelAndHoldAtTime(){}});
function context(){const nodes=[];const node=(type)=>{const n={type,links:[],connect(other){this.links.push(other)}};for(const key of ['gain','frequency','Q','pan','delayTime','threshold','knee','ratio','attack','release'])n[key]=param();nodes.push(n);return n};return {nodes,currentTime:0,sampleRate:48000,audioWorklet:{addModule:async()=>{}},createGain:()=>node('gain'),createConvolver:()=>node('convolver'),createDelay:()=>node('delay'),createBiquadFilter:()=>node('filter'),createStereoPanner:()=>node('pan'),createDynamicsCompressor:()=>node('compressor')}}
function reaches(start,target,seen=new Set()){if(start===target)return true;if(seen.has(start))return false;seen.add(start);return start.links.some(n=>reaches(n,target,seen))}
test('Mic recording includes its own effects and cannot receive creature or ambience mix',()=>{
 const ctx=context(),effects={reverb:{amount:.48,enabled:true},echo:{amount:.18,enabled:true},delay:{amount:.14,enabled:true}},bus=createMicMix(ctx,{},effects,98);
 const main=ctx.createGain(),creatures=ctx.createGain(),ambience=ctx.createGain();creatures.connect(main);ambience.connect(main);bus.monitor.connect(main);
 assert.ok(reaches(bus.input,bus.recordSource));assert.ok(reaches(bus.input,main));
 assert.equal(reaches(creatures,bus.recordSource),false);assert.equal(reaches(ambience,bus.recordSource),false);
 for(const n of ctx.nodes.filter(n=>n.type==='convolver'||n.type==='delay')){assert.ok(reaches(bus.input,n));assert.ok(reaches(n,bus.recordSource))}
 const cloud=ctx.createGain();bus.addRecordingSource(cloud);assert.ok(reaches(cloud,bus.recordSource));assert.equal(reaches(cloud,bus.monitor),false);
 bus.update(effects,98,.4,false);const recordGain=ctx.nodes.find(n=>n.links.includes(bus.recordSource));assert.equal(recordGain.gain.value,.4);
 bus.update(effects,98,.4,true);assert.equal(recordGain.gain.value,0);
});
