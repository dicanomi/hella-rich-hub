import test from 'node:test';
import assert from 'node:assert/strict';
import {catchPattern,createStepClock,stepOwner,paintStep,varyStep,stepTiming} from '../client/src/vox/sequencer.js';
test('Catch keeps the latest bar, row identity and velocity, and quantizes 16 steps',()=>{
 const p=catchPattern([{row:0,time:1,level:1},{row:2,time:2.25,level:.7},{row:2,time:2.26,level:.9},{row:6,time:3.99,level:.5}],4,120);
 assert.equal(p.length,7);assert.ok(p.every(r=>r.length===16));assert.equal(p[0].reduce((a,b)=>a+b),0);assert.equal(p[2][2],.9);assert.equal(p[6][15],.5);
});
test('Clock schedules sixteenths on audio time, respects mute/solo and displays the audible step',()=>{
 const ctx={currentTime:0},hits=[],rows=[{steps:Array(16).fill(1),mute:false,solo:false},{steps:Array(16).fill(.5),mute:false,solo:true}],clock=createStepClock(ctx,{getRows:()=>rows,getTempo:()=>120,onStep:(...args)=>hits.push(args),setTimer:()=>1,clearTimer:()=>{}});
 clock.start(.05);assert.equal(clock.position(0),-1);assert.equal(clock.position(.05),0);assert.equal(hits.length,1);assert.equal(hits[0][0],1);assert.equal(hits[0][1],.05);
 ctx.currentTime=.15;clock.tick();assert.equal(hits[1][1],.175);assert.equal(clock.position(.16),0);assert.equal(clock.position(.18),1);assert.equal(clock.nextBar(.18),2.05);assert.equal(clock.pulse(1,.18),.5);assert.equal(clock.pulse(0,.18),0);
 rows[1].mute=true;ctx.currentTime=.3;clock.tick();assert.equal(hits.length,2);clock.stop();assert.equal(clock.position(.3),-1);assert.equal(clock.pulse(1,.18),0);
});
test('Clock skips stalled notes, stops at a boundary, and supports tempo changes',()=>{
 const ctx={currentTime:0},hits=[],rows=[{steps:Array(16).fill(1)}];let tempo=120;
 const clock=createStepClock(ctx,{getRows:()=>rows,getTempo:()=>tempo,onStep:(...a)=>hits.push(a),setTimer:()=>1,clearTimer:()=>{}});clock.start(.05);ctx.currentTime=5;clock.tick();assert.ok(hits.length<4);assert.ok(hits.at(-1)[1]>=5);tempo=60;ctx.currentTime=5.1;clock.tick();assert.equal(hits.at(-1)[2],.25);clock.stopAt(5.5);ctx.currentTime=5.6;clock.tick();assert.equal(clock.running,false);
});

test('Painting preserves separate cells and erases only the requested step',()=>{
 const row={steps:Array(16).fill(0)};for(let i=1;i<5;i++)paintStep(row,i,true);
 assert.equal(row.steps.filter(Boolean).length,4);assert.equal(stepOwner(row,3),3);
 paintStep(row,2,false);assert.equal(row.steps[1],.8);assert.equal(row.steps[2],0);assert.equal(row.steps[3],.8);
});
test('Randomness is bounded and repeatable when disabled, while Chance can skip a step',()=>{
 assert.deepEqual(varyStep(1,0,()=>{throw Error('Off should not draw randomness')}),{play:true,pitch:0});
 assert.equal(varyStep(0,0).play,false);assert.equal(varyStep(.5,0,()=>.6).play,false);assert.equal(varyStep(.5,0,()=>.4).play,true);
 let seed=1956;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};let hits=0;
 for(let i=0;i<10000;i++){const event=varyStep(1,1,random);assert.ok(Math.abs(event.pitch)<=.1);hits+=event.play?1:0}
 assert.ok(hits>7900&&hits<8500);
});
test('Skipped notes neither trigger audio nor pulse shapes and old lengths cannot sustain',()=>{
 const row={steps:Array(16).fill(.8),lengths:Array(16).fill(16),chances:Array(16).fill(0),pitches:Array(16).fill(7)};row.chances[1]=1;
 const ctx={currentTime:0},hits=[],clock=createStepClock(ctx,{getRows:()=>[row],getTempo:()=>120,onStep:(...a)=>hits.push(a),setTimer:()=>1,clearTimer:()=>{}});
 clock.start(.05);assert.equal(hits.length,0);assert.equal(clock.pulse(0,.1),0);ctx.currentTime=.15;clock.tick();assert.equal(hits[0][2],.125);assert.equal(hits[0][4],7);
});

test('Swing delays alternate steps without drifting the bar or visual clock',()=>{
 const ctx={currentTime:0},hits=[],clock=createStepClock(ctx,{getRows:()=>[{steps:Array(16).fill(1)}],getTempo:()=>120,getSwing:()=>1,onStep:(...a)=>hits.push(a),setTimer:()=>1,clearTimer:()=>{}});
 clock.start(.05);for(let i=1;i<=205;i++){ctx.currentTime=i/100;clock.tick()}
 assert.ok(Math.abs(hits[1][1]-(.05+.125*4/3))<1e-9);
 assert.ok(Math.abs(hits[2][1]-.3)<1e-9);
 assert.ok(Math.abs(hits[16][1]-2.05)<1e-9);
 assert.equal(clock.position(2.05),0);assert.ok(Math.abs(clock.nextBar(2.1)-4.05)<1e-9);
 assert.ok(hits.every((h,i)=>!i||h[1]>hits[i-1][1]));
});

test('Kit clock crosses 100 bars without missing or delaying hits under 160ms timer jitter',()=>{
 for(const bpm of [20,98,320])for(const swing of [0,1]){
  const ctx={currentTime:0},hits=[],duration=60/bpm/4,start=.05,end=start+1600*duration;
  const clock=createStepClock(ctx,{lookAhead:.25,getRows:()=>[{steps:Array(16).fill(.8)}],getTempo:()=>bpm,getSwing:()=>swing,onStep:(row,at)=>hits.push({at,scheduledAt:ctx.currentTime}),setTimer:()=>1,clearTimer:()=>{}});
  clock.start(start);clock.stopAt(end-1e-7);let tick=0;
  while(ctx.currentTime<end){ctx.currentTime+=tick++%7===0?.16:.025;clock.tick()}
  assert.equal(hits.length,1600,`${bpm} BPM swing ${swing}`);
  hits.forEach((h,i)=>{const expected=start+i*duration+(i%2?duration*swing/3:0);assert.ok(Math.abs(h.at-expected)<1e-7);assert.ok(h.at>=h.scheduledAt,`late at step ${i}`)});
 }
});

test('Creature handoff joins the running kit bar without restarting or dropping kit events',()=>{
 const ctx={currentTime:0},kitHits=[],voiceHits=[],rows=[{steps:Array(16).fill(.8)}],options={getRows:()=>rows,getTempo:()=>98,lookAhead:.25,setTimer:()=>1,clearTimer:()=>{}};
 const kit=createStepClock(ctx,{...options,getSwing:()=>.28,onStep:(i,at)=>kitHits.push(at)}),voice=createStepClock(ctx,{...options,onStep:(i,at)=>voiceHits.push(at)});kit.start(.06);
 let joined=false,boundary;
 for(let n=1;n<4000;n++){ctx.currentTime=n*.01;if(!joined&&ctx.currentTime>1.23){boundary=kit.nextBar(ctx.currentTime+.15);voice.start(boundary);joined=true}kit.tick();voice.tick()}
 assert.equal(voiceHits[0],boundary);assert.ok(kitHits.some(t=>Math.abs(t-boundary)<1e-9));
 kitHits.forEach((at,i)=>assert.ok(Math.abs(at-(.06+i*60/98/4+(i%2?60/98/4*.28/3:0)))<1e-8));
});

test('Independent creature and kit schedulers stay aligned across tempo drags and different timer phases',async()=>{
 const {createTempoTimeline}=await import('../client/src/vox/tempo-timeline.js');const timeline=createTempoTimeline(73),ctx={currentTime:0},hits=[[],[],[]],clocks=hits.map(h=>createStepClock(ctx,{lookAhead:.25,getRows:()=>[{steps:Array(16).fill(1)}],getTempo:at=>timeline.bpmAt(at),setTimer:()=>1,clearTimer:()=>{},onStep:(row,at)=>h.push(at)}));clocks.forEach(c=>c.start(.05));
 for(let n=1;n<=2400;n++){ctx.currentTime=n*.01;if(n===83)timeline.set(135,ctx.currentTime);if(n===91)timeline.set(94,ctx.currentTime);if(n===100)timeline.set(135,ctx.currentTime);if(n===850)timeline.set(60,ctx.currentTime);if(n===1400)timeline.set(180,ctx.currentTime);clocks.forEach((c,i)=>{if(n%(i+2)===0)c.tick()})}
 const count=Math.min(...hits.map(h=>h.length));assert.ok(count>100);for(let i=0;i<count;i++){assert.ok(Math.abs(hits[0][i]-hits[1][i])<1e-8);assert.ok(Math.abs(hits[0][i]-hits[2][i])<1e-8);if(i)assert.ok(hits[0][i]>hits[0][i-1]);}
});
