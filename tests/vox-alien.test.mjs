import test from 'node:test';
import assert from 'node:assert/strict';
import {planAlienReply,alienTransmission} from '../client/src/vox/alien-voices.js';
test('Conversation uses enabled callers, varies timing and produces interruptions without fixed cycles',()=>{
 let seed=42;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let previous=null,interruptions=0;const lengths=new Set();
 for(let i=0;i<150;i++){const reply=planAlienReply(previous,[1,4,6],random);assert.ok([1,4,6].includes(reply.speaker));assert.notEqual(reply.speaker,previous?.speaker);assert.ok(reply.duration>.6&&reply.duration<4);lengths.add(reply.duration);if(reply.gap<0)interruptions++;previous=reply}
 assert.ok(lengths.size>140);assert.ok(interruptions>5&&interruptions<60);
 assert.equal(planAlienReply(previous,[]),null);
 assert.equal(planAlienReply(previous,[4],random).speaker,4);
});
test('Generated phrases are finite, bounded and have silent edges in all characters',()=>{
 for(const kind of ['swarm','abyss','cipher'])for(const duration of [.65,3.95]){
 const p=alienTransmission(kind,2,24000,{duration,seed:123,motif:[.6,1.8,.8,1.2]});
 assert.ok(p.data.every(x=>Number.isFinite(x)&&Math.abs(x)<.6));
 assert.equal(p.data[0],0);assert.ok(Math.abs(p.data.at(-1))<.0001);
 assert.ok(p.envelope.some(x=>x>.5));
 }
});
test('Caller identities differ and exchanges escalate in urgency',()=>{
 let previous=null;for(let i=0;i<20;i++)previous=planAlienReply(previous,[0,1,2,3,4,5,6],()=>.5);
 assert.equal(previous.tension,1);assert.ok(previous.urgency>.7);
 const phrase={duration:1.2,seed:45,motif:[.8,1.2,.7,1.6],urgency:.7};
 const signatures=new Set(Array.from({length:7},(_,i)=>Array.from(alienTransmission('abyss',i,24000,phrase).data.slice(3000,3020)).join(',')));
 assert.equal(signatures.size,7);
});
