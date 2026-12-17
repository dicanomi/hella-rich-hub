import test from 'node:test';
import assert from 'node:assert/strict';
import { stepDrift, releaseVelocity } from '../client/src/vox/drift.js';
import { holdParameter, resumeAudio } from '../client/src/vox/audio-support.js';
const compact=[[.32,.20],[.68,.20],[.15,.50],[.5,.50],[.85,.50],[.32,.80],[.68,.80]];
const wide=[[.13,.23],[.38,.23],[.63,.23],[.88,.23],[.25,.72],[.5,.72],[.75,.72]];
for(const [width,height,size,positions] of [[300,250,78,compact],[1000,210,92,wide]])for(const rate of [0,.25,1]){
  test(`Shared flow avoids overlap on ${width}×${height} at speed ${rate}`,()=>{
    const voices=positions.map(([x,y])=>({x,y,size}));let travel=0;
    for(let i=0;i<5400;i++){
      const previous=voices.map(v=>[v.x,v.y]);stepDrift(voices,width,height,1/30,i/30,rate);
      voices.forEach((v,j)=>{
        assert.ok(v.x>=0&&v.x<=1&&v.y>=0&&v.y<=1);
        if(i>0){const distance=Math.hypot((v.x-previous[j][0])*width,(v.y-previous[j][1])*height);assert.ok(distance<3,'No sudden position jumps');travel+=distance}
        for(let k=0;k<j;k++)assert.ok(Math.hypot((v.x-voices[k].x)*width,(v.y-voices[k].y)*height)>=size*.98+10-.05,'Respect breathing silhouettes and gap');
      });
    }
    assert.ok(travel>1000,'Shapes keep exploring rather than sticking to edges');
  });
}
test('Flow gives a dragged shape priority and keeps neighbors outside it',()=>{
  const voices=compact.map(([x,y])=>({x,y,size:78}));voices[3].drag={};
  for(let i=0;i<900;i++)stepDrift(voices,300,250,1/30,i/30,1);
  assert.equal(voices[3].x,.5);assert.equal(voices[3].y,.5);
  for(let i=0;i<voices.length;i++)if(i!==3)assert.ok(Math.hypot((voices[i].x-.5)*300,(voices[i].y-.5)*250)>=86.4-.05);
});
test('Automation fallback anchors the current value when hold is unsupported',()=>{
  const calls=[];holdParameter({value:.37,cancelScheduledValues:t=>calls.push(['cancel',t]),setValueAtTime:(v,t)=>calls.push(['hold',v,t])},2);
  assert.deepEqual(calls,[['cancel',2],['hold',.37,2]]);
});
test('Audio startup waits for actual running state and reports blocked/closed sessions',async()=>{
  const context={state:'suspended',async resume(){this.state='running'}};
  await resumeAudio(context);assert.equal(context.state,'running');
  await assert.rejects(resumeAudio({state:'suspended',async resume(){}}),/paused/);
  await assert.rejects(resumeAudio({state:'closed'}),/closed/);
});
test('Resize and Scramble separation works with Drift switched off',()=>{
  const voices=Array.from({length:7},()=>({x:.5,y:.5,size:78}));
  stepDrift(voices,300,250,.08,0,.25,false);
  for(let i=0;i<7;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot((voices[i].x-voices[j].x)*300,(voices[i].y-voices[j].y)*250)>86.3);
  const snapshot=voices.map(v=>[v.x,v.y]);stepDrift(voices,300,250,.08,10,1,false);
  voices.forEach((v,i)=>assert.ok(Math.hypot((v.x-snapshot[i][0])*300,(v.y-snapshot[i][1])*250)<.1));
});

test('Throws bounce at walls and return to rest with Drift off',()=>{
 const v={x:.8,y:.5,size:62,vx:1,vy:0,motion:1};let bounced=false;
 for(let i=0;i<600;i++){stepDrift([v],600,400,1/60,i/60,.25,false);if(v.vx<0)bounced=true;assert.ok(v.x>=0&&v.x<=1)}
 assert.ok(bounced);assert.equal(v.motion,0);
 const x=v.x;stepDrift([v],600,400,1/30,11,.25,false);assert.equal(v.x,x);
});
test('A thrown shape transfers momentum to its neighbor without overlap',()=>{
 const a={x:.3,y:.5,size:62,vx:1,vy:0,motion:1},b={x:.5,y:.5,size:62};let transferred=false;
 for(let i=0;i<120;i++){stepDrift([a,b],600,400,1/60,i/60,.25,false);if(b.vx>.1)transferred=true;assert.ok(Math.hypot((a.x-b.x)*600,(a.y-b.y)*400)>=70.7)}assert.ok(transferred);
});
test('Thrown energy eases back into the original Drift flow',()=>{
 const v={x:.4,y:.4,size:62,vx:1,vy:-.4,motion:1};
 for(let i=0;i<1200;i++)stepDrift([v],600,400,1/60,i/60,.25,true);
 assert.equal(v.motion,0);assert.ok(Math.hypot(v.vx*600,v.vy*400)<30);const before=v.x;stepDrift([v],600,400,.08,21,.25,true);assert.notEqual(v.x,before);
});

test('Release sampling caps fast throws and ignores stale or cancelled-looking movement',()=>{
 const samples=[{x:.1,y:.4,t:0},{x:.9,y:.5,t:20}];const thrown=releaseVelocity(samples,25,600,400);
 assert.ok(Math.hypot(thrown.vx*600,thrown.vy*400)<=1200.001);assert.equal(thrown.motion,1);
 assert.equal(releaseVelocity(samples,200,600,400).motion,0);assert.equal(releaseVelocity([samples[1]],25,600,400).motion,0);
});
test('All seven expanded shapes fit the compact field while drifting',()=>{
 const voices=compact.map(([x,y])=>({x,y,size:70,active:true}));
 for(let i=0;i<1200;i++){stepDrift(voices,300,250,1/30,i/30,.25,true);for(let a=0;a<7;a++)for(let b=0;b<a;b++)assert.ok(Math.hypot((voices[a].x-voices[b].x)*300,(voices[a].y-voices[b].y)*250)>86.95)}
});
