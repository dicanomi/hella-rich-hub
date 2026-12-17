import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPE_NAMES, buildSculpture, projectPoint } from '../client/public/hella-vox-app/sculptures.js';
import { buildSequencedPatterns, buildStutterPattern, createStutter } from '../client/public/hella-vox-app/stutter.js';

test('All seven wireframes have valid, bounded 3D geometry and connected edges',()=>{
  assert.equal(SHAPE_NAMES.length,7);
  for(let i=0;i<7;i++)for(const layer of buildSculpture(i)) {
    assert.ok(layer.vertices.length>=4);assert.ok(layer.edges.length>=6);
    const connected=new Set(layer.edges.flat());
    assert.equal(connected.size,layer.vertices.length);
    for(const v of layer.vertices)assert.ok(v.length===3&&v.every(Number.isFinite)&&Math.hypot(...v)<=1.00001);
    for(const [a,b] of layer.edges)assert.ok(a!==b&&a>=0&&b>=0&&a<layer.vertices.length&&b<layer.vertices.length);
    for(const v of layer.vertices)for(const rotation of [0,Math.PI/2,Math.PI])assert.ok(projectPoint(v,.5,rotation,.3).every(Number.isFinite));
  }
});
test('Seven-voice Random includes both new voices and retains one shared rhythm',()=>{
  const base=buildStutterPattern(120),channels=buildSequencedPatterns(120,[0,1,2,3,4,5,6],123);
  assert.equal(channels.length,7);
  assert.ok(channels.every(c=>c.some(v=>v>.1)));
  for(let i=0;i<base.length;i++) {
    assert.ok(channels.filter(c=>c[i]>.04).length<=1);
    assert.equal(Math.max(...channels.map(c=>c[i])),base[i]);
  }
});
test('Audio gates expose seven inputs and matching envelopes for new voices',()=>{
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},cancelAndHoldAtTime(){}});
  const context={currentTime:0,createGain:()=>({gain:param(),connect(){},disconnect(){}}),
    createBuffer:(_,length)=>{const data=new Float32Array(length);return{copyToChannel:input=>data.set(input),getChannelData:()=>data}},
    createBufferSource:()=>({connect(){},disconnect(){},start(){},stop(){}})};
  const effect=createStutter(context,120,7);assert.equal(effect.inputs.length,7);
  for(const time of [.03,.15,.37])for(const i of [5,6])assert.equal(effect.getEnvelope(i,time),effect.getEnvelope(0,time));
});
