import test from 'node:test';
import assert from 'node:assert/strict';
import {STUTTER_RATES,MINOR_SCALE,inKey,creaturePitch,keyShift} from '../client/src/vox/musical-grid.js';
import {buildStutterPattern,buildSequencedPatterns} from '../client/src/vox/stutter.js';
import {createCapturedVoice} from '../client/src/vox/sequence-capture.js';
test('All divisions retain the master bar length and distribute one shared rhythmic envelope',()=>{
 for(const [label,beats] of STUTTER_RATES){const base=buildStutterPattern(73,8000,beats),channels=buildSequencedPatterns(73,[0,1,2],1956,7,beats);assert.equal(base.length,Math.round(16*60/73*8000),label);for(let i=0;i<base.length;i+=97)assert.equal(Math.max(...channels.map(c=>c[i])),base[i],label);}
 assert.equal(STUTTER_RATES.find(r=>r[0]==='1/8 T')[1],.5*2/3);
 assert.equal(STUTTER_RATES.find(r=>r[0]==='1/8 dotted')[1],.5*1.5);
});
test('Every root stays in minor with bounded individual detuning',()=>{for(let root=0;root<12;root++)for(let note=36;note<90;note+=.37){const snapped=inKey(note,root);assert.ok(MINOR_SCALE.includes(((snapped-root)%12+12)%12));for(let i=0;i<7;i++)assert.ok(Math.abs(creaturePitch(note,root,i)-snapped)<=.041);}assert.equal(keyShift(11,0),1);assert.equal(keyShift(0,11),-1)});
test('73 to 135 BPM preserves sample pitch; only explicit pitch edits change playback rate',()=>{
 const nodes=[];const context={currentTime:0,createBuffer:(n,len,rate)=>({duration:len/rate,copyToChannel(){}}),createBufferSource(){const s={playbackRate:{},connect(){},disconnect(){},start(...args){this.startArgs=args},stop(){}};nodes.push(s);return s},createGain(){return {connect(){},disconnect(){},gain:{setValueCurveAtTime(c){assert.ok(c.every(v=>Number.isFinite(v)&&v>=0&&v<=.5))},setValueAtTime(){},linearRampToValueAtTime(){}}}}};
 const capture={sampleRate:48000,channels:[new Float32Array(Math.round(240/73*48000)),new Float32Array(Math.round(240/73*48000))]};const voice=createCapturedVoice(context,capture,{});voice.trigger(1,60/135/4,0,.8,3);assert.equal(nodes.length,1);assert.ok(nodes.every(n=>n.playbackRate.value===1));nodes.length=0;voice.trigger(2,60/135/4,12,.8,4);assert.ok(nodes.every(n=>n.playbackRate.value===2));
});

test('Rendered time stretch keeps a 220 Hz stereo tone at both slower and faster tempos',async()=>{
 const {stretchChannels}=await import('../client/src/vox/time-stretch.js');const sr=12000,len=Math.round(240/73*sr),left=Float32Array.from({length:len},(_,i)=>.2*Math.sin(2*Math.PI*220*i/sr)),right=left.map(x=>-x);
 for(const bpm of [50,135]){const output=stretchChannels([left,right],sr,240/bpm*sr);assert.equal(output[0].length,Math.round(240/bpm*sr));let peak=0,frequency=0;for(let f=210;f<=230;f+=.5){let a=0,b=0;for(let i=sr*.2;i<Math.min(output[0].length-sr*.2,sr*2);i+=3){a+=output[0][i]*Math.cos(2*Math.PI*f*i/sr);b+=output[0][i]*Math.sin(2*Math.PI*f*i/sr)}if(a*a+b*b>peak){peak=a*a+b*b;frequency=f}}assert.equal(frequency,220);for(let i=0;i<output[0].length;i+=37){assert.ok(Number.isFinite(output[0][i]));assert.ok(Math.abs(output[0][i]+output[1][i])<1e-6);}}
});
