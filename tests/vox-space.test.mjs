import test from 'node:test';
import assert from 'node:assert/strict';
import {spaceSettings} from '../client/src/vox/space.js';
const effects=()=>({reverb:{enabled:true,amount:.35},echo:{enabled:true,amount:.5},delay:{enabled:true,amount:1}});
test('Effects mix independently and bypass retains each amount',()=>{
 const e=effects(),on=spaceSettings(e,120);assert.equal(on.reverbLevel,.35);assert.equal(on.echoLevel,.375);assert.equal(on.delayLevel,.75);
 e.echo.enabled=false;const off=spaceSettings(e,120);assert.equal(off.echoLevel,0);assert.equal(off.reverbLevel,on.reverbLevel);assert.equal(off.delayLevel,on.delayLevel);assert.equal(e.echo.amount,.5);
 e.echo.enabled=true;assert.deepEqual(spaceSettings(e,120),on);
});
test('Repeats stay on grid at every supported tempo with bounded feedback',()=>{
 for(const bpm of [20,120,320]){const e=effects(),s=spaceSettings(e,bpm);assert.equal(s.echoTime,60/bpm);assert.equal(s.delayTime,60/bpm*.75);assert.ok(s.echoTime<4);assert.ok(s.echoFeedback<.7);assert.ok(s.delayFeedback<.7)}
});
test('Invalid effect state is rejected before audio automation',()=>{
 assert.throws(()=>spaceSettings({},120),RangeError);const e=effects();e.echo.amount=1.1;assert.throws(()=>spaceSettings(e,120),RangeError);assert.throws(()=>spaceSettings(effects(),0),RangeError);
});

test('Separate racks own independent audio nodes and disconnect without touching another rack',async()=>{
 const {createSpaceEffect}=await import('../client/src/vox/space.js');const nodes=[];
 const parameter=()=>({value:0,ramps:[],cancelAndHoldAtTime(){},linearRampToValueAtTime(v,t){this.ramps.push([v,t]);this.value=v}});
 const node=()=>{const n={gain:parameter(),frequency:parameter(),Q:parameter(),delayTime:parameter(),pan:parameter(),connections:[],disconnected:false,connect(to){this.connections.push(to)},disconnect(){this.disconnected=true}};nodes.push(n);return n};
 const ctx={currentTime:0,createGain:node,createDelay:node,createBiquadFilter:node,createStereoPanner:node};
 const a=createSpaceEffect(ctx,node(),effects(),120),ownedA=[...nodes];
 const b=createSpaceEffect(ctx,node(),effects(),120),ownedB=nodes.slice(ownedA.length);
 const changed=effects();changed.echo.amount=.9;b.update(changed,90);
 assert.ok(ownedA.every(n=>n.gain.ramps.length===0&&n.delayTime.ramps.length===0));
 assert.ok(ownedB.some(n=>n.gain.ramps.length>0));
 b.disconnect();assert.ok(ownedB.every(n=>n.disconnected));assert.ok(ownedA.every(n=>!n.disconnected));a.disconnect();
});
