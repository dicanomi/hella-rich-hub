import {holdParameter} from './audio-support.js';
export function createSpaceVoice(context,kind,index,initial){
 const nodes=[],sources=[],keep=n=>{nodes.push(n);return n},osc=()=>{const o=keep(context.createOscillator());sources.push(o);return o},gain=value=>{const g=keep(context.createGain());g.gain.value=value;return g};
 const carrier=osc(),body=osc(),vibrato=osc(),shimmer=osc(),depth=gain(0),fm=gain(0),mix=gain(.24),bodyGain=gain(.08),out=gain(0),panner=keep(context.createStereoPanner?context.createStereoPanner():context.createGain()),filter=keep(context.createBiquadFilter());
 carrier.type=kind==='radio'?'triangle':'sine';body.type='sine';filter.type='lowpass';filter.Q.value=.5;
 carrier.connect(mix);body.connect(bodyGain);bodyGain.connect(mix);mix.connect(filter);filter.connect(out);out.connect(panner);
 vibrato.connect(depth);depth.connect(carrier.detune);depth.connect(body.detune);shimmer.connect(fm);fm.connect(carrier.frequency);
 vibrato.frequency.value=kind==='theremin'?4.6+index*.06:.12+index*.017;
 let first=true;
 const target=(param,value,time=.4)=>{if(first)param.value=value;else{holdParameter(param,context.currentTime);param.setTargetAtTime(value,context.currentTime,time)}};
 function update({hz,x}){
  target(carrier.frequency,hz,kind==='theremin'?.24:.65);target(body.frequency,hz*(kind==='space'?.5:kind==='radio'?1.005:2),.65);
  target(depth.gain,kind==='theremin'?5+x*15:kind==='space'?3:1,.6);
  target(shimmer.frequency,kind==='space'?hz*.503:kind==='radio'?1.1+index*.17:hz*2,.7);
  target(fm.gain,kind==='space'?hz*(.015+x*.055):kind==='radio'?hz*.003:hz*.002,.7);
  target(filter.frequency,kind==='space'?650+x*1400:kind==='radio'?1100+x*1600:1700+x*2100,.7);
  target(bodyGain.gain,kind==='theremin'?.025+x*.05:kind==='space'?.16:.04,.6);
  if(panner.pan)target(panner.pan,(x-.5)*.6,.45);first=false;
 }
 update(initial);sources.forEach(s=>s.start());
 return {spaceVoice:true,out,panner,update,schedulePitch(hz,at){carrier.frequency.setValueAtTime(hz,at);body.frequency.setValueAtTime(hz*(kind==='space'?.5:kind==='radio'?1.005:2),at);if(kind!=='radio')shimmer.frequency.setValueAtTime(hz*(kind==='space'?.503:2),at);fm.gain.setValueAtTime(hz*(kind==='space'?(.015+initial.x*.055):kind==='radio'?.003:.002),at)},getEnvelope(at){return .64+.12*Math.sin(at*(kind==='theremin'?.7:.3)+index*1.7)},stop(at){sources.forEach(s=>{try{s.stop(at)}catch{}})},disconnect(){nodes.forEach(n=>n.disconnect())}};
}
