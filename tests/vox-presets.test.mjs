import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePreset,calmPreset} from '../client/src/vox/presets.js';
test('CALM uses three sustained voices, slow motion and restrained sound levels',()=>{
 for(const character of ['space','dream']){const s=calmPreset(character);assert.equal(s.character,character);assert.equal(s.voices.filter(v=>v.active).length,3);assert.equal(s.stutter,false);assert.equal(s.random,false);assert.equal(s.drift,true);assert.ok(s.driftSpeed<=.1);assert.ok(s.volume<=.35);assert.ok(s.ambience.amount<=.15);assert.equal(s.effects.echo.enabled,false);assert.equal(s.effects.delay.enabled,false)}
});
test('Full presets round trip settings and seven voice positions without aliasing',()=>{
 const s=calmPreset();s.effects.echo.amount=.79;s.voices[3].active=true;const copy=validatePreset(JSON.parse(JSON.stringify(s)));assert.deepEqual(copy,s);copy.effects.echo.amount=0;assert.equal(s.effects.echo.amount,.79);
});
test('Malformed or unsafe preset data is rejected',()=>{
 for(const [key,value] of [['volume',NaN],['tempo',Infinity],['driftSpeed',2],['character','__proto__'],['talk','yes']]){const s=calmPreset();s[key]=value;assert.throws(()=>validatePreset(s))}
 const s=calmPreset();s.voices[0].x=-1;assert.throws(()=>validatePreset(s));s.voices=[];assert.throws(()=>validatePreset(s));
});
