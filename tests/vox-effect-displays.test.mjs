import test from 'node:test';
import assert from 'node:assert/strict';
import {effectCurve,ambienceDrag} from '../client/src/vox/effect-displays.js';
for(const kind of ['reverb','echo','delay','stutter','drift','ambience'])test(`${kind} responds across the full control range without leaving its graph`,()=>{
 assert.notDeepEqual(effectCurve(kind,0),effectCurve(kind,1));
 for(const v of [0,.25,.5,1])for(const phase of [0,.3,.9])for(const [x,y]of effectCurve(kind,v,phase)){assert.ok(Number.isFinite(x)&&Number.isFinite(y));assert.ok(x>=0&&x<=600&&y>=0&&y<=120)}
});

test('Ambience pitch tightens wave spacing while level controls height',()=>{
 const crossings=points=>points.slice(1).filter((p,i)=>(p[1]-60)*(points[i][1]-60)<0).length;
 const low=effectCurve('ambience',.8,0,-12),mid=effectCurve('ambience',.8,0,0),high=effectCurve('ambience',.8,0,12);
 assert.ok(crossings(low)<crossings(mid));assert.ok(crossings(mid)<crossings(high));
 for(const pitch of [-12,0,12]){
  assert.ok(effectCurve('ambience',0,0,pitch).every(p=>p[1]===60));
  const full=effectCurve('ambience',1,0,pitch),half=effectCurve('ambience',.5,0,pitch);
  full.forEach((p,i)=>assert.ok(Math.abs((p[1]-60)/2-(half[i][1]-60))<1e-10));
 }
});

test('Ambience XY drag keeps axes independent, clamps bounds and supports fine control',()=>{
 const start={pitch:0,level:50};
 assert.deepEqual(ambienceDrag(start,100,0,200,100),{pitch:12,level:50});
 assert.deepEqual(ambienceDrag(start,0,-20,200,100),{pitch:0,level:70});
 assert.deepEqual(ambienceDrag(start,-1000,1000,200,100),{pitch:-12,level:0});
 assert.deepEqual(ambienceDrag(start,100,-20,200,100,true),{pitch:1,level:52});
});
