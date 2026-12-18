import test from 'node:test';
import assert from 'node:assert/strict';
import {stepDrift,releaseVelocity} from '../client/src/vox/drift.js';
test('Eight creatures retain pulse clearance including microphone at desktop and phone sizes',()=>{
 for(const [width,height] of [[1100,240],[320,500]]){
  const cols=width>height*1.25?4:2,rows=8/cols,size=Math.max(28,Math.min(110,width/cols*.32,height/rows*.32)),r=Math.max(42,size*1.4);
  const bodies=Array.from({length:8},(_,i)=>({x:((i%cols)+.5)/cols,y:(Math.floor(i/cols)+.5)/rows,size,collisionRadius:r,active:true}));
  for(let f=0;f<240;f++)stepDrift(bodies,width,height,1/60,f/60,.4,true);
  for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)assert.ok(Math.hypot((bodies[i].x-bodies[j].x)*width,(bodies[i].y-bodies[j].y)*height)>=2*r-.1);
 }
});
test('Thrown eighth creature transfers motion and stays within walls',()=>{
 const bodies=[{x:.55,y:.5,size:50,collisionRadius:70,active:true},{x:.3,y:.5,size:50,collisionRadius:70,active:true,...releaseVelocity([{x:.2,y:.5,t:0},{x:.3,y:.5,t:50}],50,800,400)}];
 for(let f=0;f<40;f++)stepDrift(bodies,800,400,1/60,f/60,.25,false);
 assert.ok(bodies[0].x>.55);assert.ok(bodies[0].motion>0);
 for(const b of bodies)assert.ok(b.x*800>=70&&b.x*800<=730);
});
