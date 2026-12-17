import { holdParameter } from './audio-support.js';
const RATE=8000;
export function robotPhrase(kind,index=0,seed=1956) {
  const duration=7.2+(index%3)*.43,pitch=new Float32Array(Math.round(duration*RATE)).fill(1),envelope=new Float32Array(pitch.length);
  let state=(seed+index*7919)>>>0;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  let cursor=.12+(index*.31)%1.1;
  const ratios=kind==='droid'?[.5,.75,1,1.5,2,3,4]:[.5,1,1.125,1.5,2,2.5,3,4];
  while(cursor<duration-.3){
    const count=3+Math.floor(random()*5);
    for(let note=0;note<count&&cursor<duration-.2;note++){
      const length=(kind==='droid'?.09:.055)+random()*(kind==='droid'?.22:.15);
      const from=ratios[Math.floor(random()*ratios.length)],to=ratios[Math.floor(random()*ratios.length)];
      const peak=.55+random()*.4;
      for(let sample=Math.round(cursor*RATE);sample<Math.min(pitch.length,Math.round((cursor+length)*RATE));sample++){
        const t=Math.max(0,sample/RATE-cursor),u=Math.min(1,t/length),ease=u*u*(3-2*u);
        pitch[sample]=kind==='droid'?from*Math.pow(to/from,ease):from+(to-from)*Math.min(1,t/.008);
        const edge=Math.max(0,Math.min(1,t/.006,(length-t)/.018));
        envelope[sample]=peak*edge*edge*(3-2*edge);
      }
      cursor+=length+.025+random()*.07;
    }
    cursor+=.45+random()*.9;
  }
  return {pitch,envelope,duration:pitch.length/RATE};
}
export function createDigitalVoice(context,kind,index,initial) {
  const carrier=context.createOscillator(),modulator=context.createOscillator(),fm=context.createGain();
  const filter=context.createBiquadFilter(),level=context.createGain(),gate=context.createGain();
  const talkMix=context.createGain(),holdMix=context.createGain(),out=context.createGain();
  const panner=context.createStereoPanner?context.createStereoPanner():context.createGain();
  const scale=context.createGain(),pitchSource=context.createBufferSource(),gateSource=context.createBufferSource();
  const phrase=robotPhrase(kind,index,Math.floor(Math.random()*4294967296));
  function buffer(data){const result=context.createBuffer(1,data.length,RATE);result.copyToChannel(data,0);return result}
  pitchSource.buffer=buffer(phrase.pitch);gateSource.buffer=buffer(phrase.envelope);pitchSource.loop=gateSource.loop=true;
  carrier.type=kind==='droid'?'sine':'square';carrier.frequency.value=0;
  modulator.type='sine';modulator.connect(fm);fm.connect(carrier.frequency);
  pitchSource.connect(scale);scale.connect(carrier.frequency);
  gate.gain.value=0;gateSource.connect(gate.gain);
  filter.type='lowpass';filter.Q.value=kind==='droid'?.7:.45;
  level.gain.value=kind==='droid'?.32:.2;out.gain.value=0;
  carrier.connect(filter);filter.connect(level);level.connect(gate);gate.connect(talkMix);talkMix.connect(out);
  level.connect(holdMix);holdMix.connect(out);out.connect(panner);
  const nodes=[carrier,modulator,fm,filter,level,gate,talkMix,holdMix,out,panner,scale,pitchSource,gateSource];
  const start=context.currentTime+.01;
  let talking=initial.talk,first=true;
  function target(param,value,smoothing=.2){
    if(first)param.value=value;
    else{holdParameter(param,context.currentTime);param.setTargetAtTime(value,context.currentTime,smoothing)}
  }
  function update({hz,x,talk}){
    talking=talk;
    target(scale.gain,talk?hz:0,.18);target(carrier.frequency,talk?0:hz,.18);
    target(talkMix.gain,talk?1:0,.035);target(holdMix.gain,talk?0:1,.035);
    target(modulator.frequency,hz*(kind==='droid'?1.2+x*3.8:2),.35);
    target(fm.gain,hz*(kind==='droid'?.04+x*.6:.012+x*.025),.35);
    target(filter.frequency,1200+x*(kind==='droid'?6500:3800),.35);
    if(panner.pan)target(panner.pan,(x-.5)*.74,.35);
    first=false;
  }
  update(initial);carrier.start(start);modulator.start(start);pitchSource.start(start);gateSource.start(start);
  return {digital:true,out,panner,update,
    getEnvelope(at){if(!talking)return .6;const sample=((Math.floor((at-start)*RATE)%phrase.envelope.length)+phrase.envelope.length)%phrase.envelope.length;return at<start?0:phrase.envelope[sample]},
    stop(at){for(const source of [carrier,modulator,pitchSource,gateSource])try{source.stop(at)}catch{}},
    disconnect(){nodes.forEach(node=>node.disconnect())},
  };
}
