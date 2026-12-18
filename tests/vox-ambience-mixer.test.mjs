import test from 'node:test';
import assert from 'node:assert/strict';
import {createAmbienceMixer,AMBIENCE_FADE_SECONDS} from '../client/src/vox/ambience-mixer.js';
function setup(){
 const gains=[],engines=[];let tick,cleared=false;
 const context={currentTime:0,createGain(){const n={gain:{value:0,ramps:[],holds:[],cancelAndHoldAtTime(t){this.holds.push(t)},linearRampToValueAtTime(v,t){this.ramps.push([v,t])},setTargetAtTime(v){this.value=v}},connect(){},disconnect(){this.disconnected=true}};gains.push(n);return n}};
 const factory=kind=>()=>{const e={kind,out:{connect(){}},updates:[],stops:0,update(...args){this.updates.push(args)},setPitch(v){this.pitch=v},setActivity(v){this.activity=v},stop(){this.stops++}};engines.push(e);return e};
 const mixer=createAmbienceMixer(context,{makeTransmission:factory('theme'),makeNoise:factory('noise'),setTimer(fn){tick=fn;return 1},clearTimer(){cleared=true}});
 return {context,gains,engines,mixer,tick:()=>tick(),cleared:()=>cleared};
}
test('Theme changes overlap old and new audio until fade completes without retuning old layers',()=>{
 const s=setup();s.mixer.update('radio',true,.2);s.context.currentTime=2;s.mixer.update('dream',true,.2);
 assert.equal(s.engines.length,2);assert.equal(s.engines[0].stops,0);assert.ok(s.engines[0].updates.every(u=>u[0]==='radio'));
 assert.deepEqual(s.gains[1].gain.ramps.at(-1),[0,2+AMBIENCE_FADE_SECONDS]);assert.deepEqual(s.gains[2].gain.ramps.at(-1),[1,2+AMBIENCE_FADE_SECONDS]);
 s.context.currentTime=3.3;s.tick();assert.equal(s.engines[0].stops,0);s.context.currentTime=3.5;s.tick();assert.equal(s.engines[0].stops,1);assert.ok(s.gains[1].disconnected);s.mixer.stop();
});
test('Rapid reversal reuses fading layer; level edits do not restart transitions',()=>{
 const s=setup();s.mixer.update('radio',true,.2);s.context.currentTime=.3;s.mixer.update('dream',true,.2);s.context.currentTime=.5;s.mixer.update('radio',true,.2);
 assert.equal(s.engines.length,2);const count=s.gains[1].gain.ramps.length;s.mixer.update('radio',true,.7);assert.equal(s.gains[1].gain.ramps.length,count);
 s.context.currentTime=2;s.tick();assert.equal(s.engines[0].stops,0);assert.equal(s.engines[1].stops,1);s.mixer.stop();
});
test('CALM noise crossfades too, bypass covers all tails and stop cleans every layer',()=>{
 const s=setup();s.mixer.update('radio',true,.2);s.mixer.setWorld('noise');s.mixer.update('dream',true,.12);assert.equal(s.engines[1].kind,'noise');assert.equal(s.engines[0].stops,0);
 s.mixer.setActivity(.8);assert.ok(s.engines.every(e=>e.activity===.8));s.mixer.update('dream',false,.12);assert.equal(s.gains[0].gain.value,0);assert.ok(s.engines.every(e=>e.updates.at(-1)[1]===false));
 s.mixer.stop();s.mixer.stop();assert.ok(s.cleared());assert.ok(s.engines.every(e=>e.stops===1));assert.ok(s.gains.every(g=>g.disconnected));
});

test('Pitch follows existing tails and newly selected atmospheres without restarting fades',()=>{
 const s=setup();s.mixer.setPitch(-7);s.mixer.update('radio',true,.2);assert.equal(s.engines[0].pitch,-7);
 s.mixer.update('dream',true,.2);assert.equal(s.engines[1].pitch,-7);const count=s.gains[1].gain.ramps.length;
 s.mixer.setPitch(12);assert.ok(s.engines.every(e=>e.pitch===12));assert.equal(s.gains[1].gain.ramps.length,count);s.mixer.stop();
});
