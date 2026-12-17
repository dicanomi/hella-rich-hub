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
