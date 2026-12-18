import {warmPhrase} from './warm-groove.js';
import {holdParameter} from './audio-support.js';
export const HYBRID_DEFAULTS=Object.freeze({tone:.48,texture:.3,motion:.28,space:0});
export function hybridMacros(value={}){return Object.fromEntries(Object.entries(HYBRID_DEFAULTS).map(([k,d])=>[k,Number.isFinite(value[k])?Math.max(0,Math.min(1,value[k])):d]))}
export function hybridSettings(values,hz=220,x=.5){
 const m=hybridMacros(values);hz=Math.max(20,Math.min(8000,Number.isFinite(hz)?hz:220));x=Math.max(0,Math.min(1,Number.isFinite(x)?x:.5));
 return {...m,hz,cutoff:Math.min(15000,180*Math.pow(55,m.tone)*(.8+x*.4)),fm:hz*m.texture*m.texture*.42,drive:1+m.texture*2.6,rate:.035+m.motion*.48,depth:m.motion*650,detune:2+m.texture*6};
}
// Native band-limited sources and audio-rate modulation avoid frame-timed synthesis.
// Space defaults dry and belongs only to this voice, before the existing effects rack.
export function createHybridVoice(ctx,index,initial){
 const nodes=[],sources=[],keep=n=>(nodes.push(n),n),gain=v=>{const n=keep(ctx.createGain());n.gain.value=v;return n},osc=type=>{const n=keep(ctx.createOscillator());n.type=type;sources.push(n);return n};
 const a=osc('sawtooth'),b=osc('triangle'),sub=osc('sine'),fm=osc('sine'),lfo=osc('sine'),slow=osc('sine');
 const mix=gain(1),ag=gain(.2),bg=gain(.22),sg=gain(.12),fg=gain(0),motion=gain(0),drift=gain(0),drive=gain(1),level=gain(.65),out=gain(0),panner=keep(ctx.createStereoPanner());
 const shaper=keep(ctx.createWaveShaper()),hp=keep(ctx.createBiquadFilter()),lp=keep(ctx.createBiquadFilter()),lp2=keep(ctx.createBiquadFilter());
 const curve=new Float32Array(2049);for(let i=0;i<curve.length;i++){const x=i/(curve.length-1)*2-1;curve[i]=Math.tanh(x*1.3)/Math.tanh(1.3)}shaper.curve=curve;shaper.oversample='2x';
 hp.type='highpass';hp.frequency.value=28;hp.Q.value=.5;lp.type=lp2.type='lowpass';lp.Q.value=.65;lp2.Q.value=.55;
 a.connect(ag);b.connect(bg);sub.connect(sg);for(const n of [ag,bg,sg])n.connect(mix);mix.connect(drive);drive.connect(shaper);shaper.connect(hp);hp.connect(lp);lp.connect(lp2);lp2.connect(level);
 fm.connect(fg);fg.connect(b.frequency);lfo.connect(motion);motion.connect(lp.detune);slow.connect(drift);drift.connect(a.detune);drift.connect(b.detune);
 // Fixed unequal early reflections create width without retuning echoes or feedback.
 const left=keep(ctx.createDelay(.1)),right=keep(ctx.createDelay(.1)),wet=gain(0),dry=gain(1),pl=keep(ctx.createStereoPanner()),pr=keep(ctx.createStereoPanner());
 left.delayTime.value=.029+index*.0007;right.delayTime.value=.043+index*.0009;pl.pan.value=-.8;pr.pan.value=.8;
 const phrase=gain(initial.warm&&!initial.sequence?0:1);level.connect(dry);dry.connect(phrase);level.connect(left);level.connect(right);left.connect(pl);right.connect(pr);pl.connect(wet);pr.connect(wet);wet.connect(phrase);phrase.connect(out);out.connect(panner);
 let state={...initial},macros=hybridMacros(initial.macros),first=true;
 const target=(p,v,t=.05)=>{if(first)p.value=v;else{holdParameter(p,ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,t)}};
 // Cache by AudioParam, avoiding duplicate automation from animation-frame position updates.
 const cache=new Map();const set=(p,v,t=.05)=>{if(cache.get(p)===v)return;cache.set(p,v);target(p,v,t)};
 function pitch(hz,at){a.frequency.setValueAtTime(hz,at);b.frequency.setValueAtTime(hz,at);sub.frequency.setValueAtTime(hz*.5,at);fm.frequency.setValueAtTime(hz*2,at);fg.gain.setValueAtTime(hz*macros.texture**2*.42,at);state.hz=hz;for(const p of [a.frequency,b.frequency,sub.frequency,fm.frequency,fg.gain])cache.delete(p)}
 function update(next={}){state={...state,...next};if(next.macros)macros=hybridMacros(next.macros);const s=hybridSettings(macros,state.hz,state.x);
 if(next.hz!==undefined&&(!initial.warm||initial.sequence||first)){set(a.frequency,s.hz,.09);set(b.frequency,s.hz,.09);set(sub.frequency,s.hz*.5,.09);set(fm.frequency,s.hz*2,.09)}set(fg.gain,s.fm);
 set(a.detune,-s.detune);set(b.detune,s.detune);set(bg.gain,.16+s.texture*.13);set(drive.gain,s.drive);set(level.gain,.65/Math.sqrt(s.drive));
 set(lp.frequency,initial.warm?Math.min(index===0?1600:3400,s.cutoff):s.cutoff);set(lp2.frequency,initial.warm?3800:Math.min(18000,s.cutoff*1.7));set(lfo.frequency,s.rate*(1+index*.071));set(slow.frequency,.073+index*.011);set(motion.gain,s.depth);set(drift.gain,s.motion*3);
 set(wet.gain,s.space*.23);set(dry.gain,1-s.space*.12);set(panner.pan,((state.x??.5)-.5)*.65);first=false;
 }
 update(initial);sources.forEach(s=>s.start());
 let timer,lastStep=-1,visual=[];
 if(initial.warm&&!initial.sequence){
  const tick=()=>{if(ctx.state!=='running')return;const now=ctx.currentTime,beat=initial.beatAt(now),bpm=initial.bpmAt(now);const first=Math.floor(beat*4);if(lastStep<first-2)lastStep=first-1;
   for(let step=lastStep+1;step<=Math.floor((beat+.12*bpm/60)*4);step++){
    lastStep=step;const event=warmPhrase(index,step);if(!event)continue;const at=Math.max(now+.005,now+(step/4-beat)*60/bpm),duration=event.length*60/bpm;
    // A fixed motif around the user's pitch keeps physical drift from becoming a siren.
    const hz=(initial.tune?.(state.hz*2**(event.offset/12))??state.hz*2**(event.offset/12))*(index===0?.5:1);a.frequency.setTargetAtTime(hz,at,.018);b.frequency.setTargetAtTime(hz,at,.018);sub.frequency.setTargetAtTime(hz*.5,at,.018);
    phrase.gain.setTargetAtTime(event.level,at,index===0?.009:.11);phrase.gain.setTargetAtTime(0,at+duration,index===0?.065:.55);visual.push({at,end:at+duration,level:event.level});
   }visual=visual.filter(e=>e.end>now-3);
  };timer=setInterval(tick,25);tick();
 }

 return {hybrid:true,out,panner,update,setMacros(value){update({macros:value})},schedulePitch:pitch,getEnvelope(at){if(initial.warm&&!initial.sequence)return Math.max(0,...visual.filter(e=>at>=e.at).map(e=>e.level*Math.exp(-Math.max(0,at-e.end)/.4)));return .65+macros.motion*.15*Math.sin(at*(.6+index*.07)+index)},stop(at){clearInterval(timer);sources.forEach(s=>{try{s.stop(at)}catch{}})},disconnect(){clearInterval(timer);nodes.forEach(n=>n.disconnect())}};
}
