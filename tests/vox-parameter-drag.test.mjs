import test from 'node:test';
import assert from 'node:assert/strict';
import {parameterDragValue} from '../client/src/vox/parameter-drag.js';
test('Vertical parameter drag increases upward, supports fine movement and clamps endpoints',()=>{
 assert.equal(parameterDragValue(98,-20,20,320),118);assert.equal(parameterDragValue(98,20,20,320),78);
 assert.equal(parameterDragValue(20,-20,0,100),30);assert.equal(parameterDragValue(20,-20,0,100,1,true),21);
 assert.equal(parameterDragValue(95,-100,0,100),100);assert.equal(parameterDragValue(25,1000,20,320),20);
});
