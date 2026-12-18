import test from 'node:test';
import assert from 'node:assert/strict';
import {applyStepParameter,selectedValue} from '../client/src/vox/step-selection.js';
import {paintStep} from '../client/src/vox/sequencer.js';
const row=()=>({steps:[.3,0,.8,...Array(13).fill(0)],pitches:Array(16).fill(3),chances:Array(16).fill(.7)});
test('Track edit sets only the chosen parameter uniformly and establishes new-step defaults',()=>{
 const rows=[row(),row()];applyStepParameter(rows,[[0,0],[0,2]],'Strength',60,[0]);
 assert.deepEqual(rows[0].steps.slice(0,3),[.6,0,.6]);assert.equal(rows[0].pitches[0],3);assert.equal(rows[0].chances[2],.7);assert.equal(rows[1].steps[0],.3);
 applyStepParameter(rows,[[0,0],[0,2]],'Pitch',-7,[0]);applyStepParameter(rows,[[0,0],[0,2]],'Chance',45,[0]);paintStep(rows[0],1,true);
 assert.equal(rows[0].steps[1],.6);assert.equal(rows[0].pitches[1],-5);assert.equal(rows[0].chances[1],.45);
});
test('Multiple step edits stay scoped, show mixed values, and do not change row defaults',()=>{
 const rows=[row(),row()];assert.equal(selectedValue(rows,[[0,0],[0,2]],'Strength',0).mixed,true);
 applyStepParameter(rows,[[0,0],[1,2]],'Strength',55);
 assert.equal(rows[0].steps[0],.55);assert.equal(rows[1].steps[2],.55);assert.equal(rows[0].steps[2],.8);assert.equal(rows[1].steps[0],.3);assert.equal(rows[0].defaults,undefined);
 assert.deepEqual(selectedValue(rows,[[0,0],[1,2]],'Strength',0),{value:55,mixed:false});
});
test('Empty track can set defaults without inserting notes',()=>{
 const rows=[{steps:Array(16).fill(0),pitches:Array(16).fill(0),chances:Array(16).fill(1)}];applyStepParameter(rows,[],'Strength',42,[0]);assert.ok(rows[0].steps.every(v=>v===0));paintStep(rows[0],5,true);assert.equal(rows[0].steps[5],.42);
});

test('Pitch keeps tenths and clamps to the visible five-semitone range',()=>{const rows=[row()];applyStepParameter(rows,[[0,0]],'Pitch',1.7);assert.equal(selectedValue(rows,[[0,0]],'Pitch',0).value,1.7);applyStepParameter(rows,[[0,0]],'Pitch',99);assert.equal(rows[0].pitches[0],5)});
