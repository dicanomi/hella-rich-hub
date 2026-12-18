import { holdParameter } from './audio-support.js';
// Hysteresis keeps automatic drift on sung notes, without constraining manual pitch gestures.
export function choralDriftNote(midi,previous){return Number.isFinite(previous)&&Math.abs(midi-previous)<=.65?previous:Math.round(midi)}
const noiseBuffers=new WeakMap();
function randomSource(seed){let state=seed>>>0;return()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}}
function breathBuffer(context){
  if(noiseBuffers.has(context))return noiseBuffers.get(context);
  const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate),data=new Float32Array(buffer.length),random=randomSource(1956);
  for(let i=0;i<data.length;i++)data[i]=random()*2-1;
  buffer.copyToChannel(data,0);noiseBuffers.set(context,buffer);return buffer;
}
// Audio-rate phrase control gives every section syllables and genuine breath gaps.
export function choirPhrases(index,seed,seconds=97){
 const rate=8000,random=randomSource(seed+index*7919),envelope=new Float32Array(seconds*rate),starts=[];
 let cursor=.08+(index%4)*.19;
 while(cursor<seconds-2){
  const count=2+Math.floor(random()*4);starts.push(cursor);
  for(let n=0;n<count;n++){
   const duration=.55+random()*.85,attack=.12+random()*.1,release=.22+random()*.15,peak=.65+random()*.25;
   for(let i=Math.floor(cursor*rate);i<Math.min(envelope.length,Math.floor((cursor+duration)*rate));i++){
    const t=i/rate-cursor,edge=Math.max(0,Math.min(1,t/attack,(duration-t)/release));
    envelope[i]=peak*edge*edge*(3-2*edge);
   }
   cursor+=duration+.06+random()*.1;
  }
  cursor+=.8+random()*1.8;
 }
 return {rate,envelope,starts};
}
// A source/filter choir: independent singers, shaped breath and a quiet unstable
// overtone. Everything is synthesized locally; no sample or model download.
export function createChoirVoice(context,index,initial,seed=Math.floor(Math.random()*4294967296)){
  const random=randomSource(seed+index*7919),nodes=[],sources=[],singers=[],bands=[];
  const keep=node=>{nodes.push(node);return node};
  const gain=value=>{const node=keep(context.createGain());node.gain.value=value;return node};
  const filter=(type,frequency,Q=.7)=>{const node=keep(context.createBiquadFilter());node.type=type;node.frequency.value=frequency;node.Q.value=Q;return node};
  const start=context.currentTime+.01;
  function lfo(frequency,amplitude,phase=random()*Math.PI*2){
    const oscillator=keep(context.createOscillator()),depth=gain(amplitude);
    oscillator.setPeriodicWave(context.createPeriodicWave(new Float32Array([0,Math.sin(phase)]),new Float32Array([0,Math.cos(phase)])));
    oscillator.frequency.value=frequency;oscillator.connect(depth);oscillator.start(start);sources.push(oscillator);
    return {node:depth,frequency,amplitude,phase};
  }
  function glottalWave(phase,tilt){
    const real=new Float32Array(97),imag=new Float32Array(97);
    for(let h=1;h<imag.length;h++){
      const amplitude=Math.exp(-h/32)/Math.pow(h,tilt)*(1+.08*Math.cos(h*.67));
      real[h]=amplitude*Math.sin(h*phase);imag[h]=amplitude*Math.cos(h*phase);
    }
    return context.createPeriodicWave(real,imag);
  }
  const excitation=gain(1),out=gain(0),panner=keep(context.createStereoPanner?context.createStereoPanner():context.createGain());
  for(let i=0;i<3;i++){
    const oscillator=keep(context.createOscillator()),level=gain([.34,.31,.29][i]);
    oscillator.setPeriodicWave(glottalWave(random()*Math.PI*2,1.12+random()*.16));
    oscillator.detune.value=(i-1)*5+(random()-.5)*3;
    lfo(4.5+random()*1.1,4+random()*3).node.connect(oscillator.detune);
    const wander=lfo(.065+random()*.11,3+random()*5);wander.node.connect(oscillator.detune);

    oscillator.connect(level);level.connect(excitation);oscillator.start(start);sources.push(oscillator);singers.push({oscillator,ratio:1});
  }
  const shadow=keep(context.createOscillator()),shadowLevel=gain(.017);
  shadow.setPeriodicWave(glottalWave(random()*Math.PI*2,1.9));
  const ratio=[.5,1.002,.5][Math.floor(random()*3)];
  shadow.detune.value=(random()-.5)*17;
  lfo(.037+random()*.035,.01).node.connect(shadowLevel.gain);
  lfo(.083+random()*.03,13).node.connect(shadow.detune);
  shadow.connect(shadowLevel);shadowLevel.connect(excitation);shadow.start(start);sources.push(shadow);singers.push({oscillator:shadow,ratio});
  const breath=keep(context.createBufferSource()),breathLevel=gain(.045),breathHigh=filter('highpass',650),breathLow=filter('lowpass',5600);
  breath.buffer=breathBuffer(context);breath.loop=true;breath.connect(breathHigh);breathHigh.connect(breathLow);breathLow.connect(breathLevel);breathLevel.connect(excitation);breath.start(start,random()*1.9);sources.push(breath);
  const mix=gain(1),body=filter('lowpass',1700),bodyLevel=gain(.035);
  excitation.connect(body);body.connect(bodyLevel);bodyLevel.connect(mix);
  const air=filter('highpass',2300),airLevel=gain(.01);breathLow.connect(air);air.connect(airLevel);airLevel.connect(mix);
  const weights=[1,.76,.38,.16,.07],widths=[150,200,300,400,550];
  for(let i=0;i<5;i++){
    const resonator=filter('bandpass',1000),level=gain(weights[i]),wander=lfo(.06+random()*.10,10);
    wander.node.connect(resonator.frequency);excitation.connect(resonator);resonator.connect(level);level.connect(mix);
    bands.push({resonator,wander: wander.node,width:widths[i]});
  }
  const phrase=initial.sustain?{rate:8000,envelope:new Float32Array(8000).fill(.78),starts:[0]}:choirPhrases(index,seed);
  const highpass=filter('highpass',95),damping=filter('lowpass',6500),breathing=gain(0);
  const control=context.createBuffer(1,phrase.envelope.length,phrase.rate);if(initial.sustain)phrase.envelope.fill(.78);control.copyToChannel(phrase.envelope,0);
  const phraseSource=keep(context.createBufferSource());phraseSource.buffer=control;phraseSource.loop=true;phraseSource.connect(breathing.gain);phraseSource.start(start);sources.push(phraseSource);
  // Phrase buffer is the sole gain envelope, shared with the geometry clock.
  mix.connect(highpass);highpass.connect(damping);damping.connect(breathing);breathing.connect(out);out.connect(panner);
  let first=true,phraseIndex=-1,held=initial;
  function target(param,value,at,smoothing=.65){if(first)param.value=value;else{holdParameter(param,at);param.setTargetAtTime(value,at,smoothing)}}
  function update({hz,x,y,formants},at=context.currentTime){
    const elapsed=Math.max(0,at-start)%97;
    const next=phrase.starts.findLastIndex(t=>t<=elapsed);
    // Hold pitch and vowel for each utterance. Drift chooses the next utterance,
    // rather than dragging a sustained oscillator through an audible siren sweep.
    if(first||next!==phraseIndex){held={hz,x,y,formants};phraseIndex=next}
    ({hz,x,y,formants}=held);
    singers.forEach(({oscillator,ratio})=>target(oscillator.frequency,hz*ratio,at,.025));
    const frequencies=[formants[0]*1.09+hz*.08,formants[1]*1.09,formants[2]*1.1,formants[3]*1.11,4750+x*450];
    bands.forEach(({resonator,wander,width},i)=>{
      target(resonator.frequency,frequencies[i],at);target(resonator.Q,frequencies[i]/width,at);
      target(wander.gain,frequencies[i]*(i<2?.035:.015),at,1.1);
    });
    target(shadowLevel.gain,.017+x*.018,at,1.4);target(breathLevel.gain,.04+(1-y)*.025,at,.9);target(airLevel.gain,.007+(1-y)*.005,at,.9);
    target(damping.frequency,6500+(1-y)*2500,at,.9);
    if(panner.pan)target(panner.pan,(x-.5)*.74,at,.65);
    first=false;
  }
  update(initial);
  return {choir:true,out,panner,update,retune(hz){if(held)held.hz=hz;singers.forEach(({oscillator,ratio})=>target(oscillator.frequency,hz*ratio,context.currentTime,.14))},schedulePitch(hz,at){singers.forEach(({oscillator,ratio})=>oscillator.frequency.setValueAtTime(hz*ratio,at))},
    getEnvelope(at){const t=at-start;if(t<0)return 0;return phrase.envelope[Math.floor(t*phrase.rate)%phrase.envelope.length]},
    stop(at){sources.forEach(source=>{try{source.stop(at)}catch{}})},
    disconnect(){nodes.forEach(node=>node.disconnect())},
  };
}
export function createRoomImpulse(context,cathedral=false){
  const seconds=cathedral?4.8:1.9,buffer=context.createBuffer(2,Math.ceil(context.sampleRate*seconds),context.sampleRate);
  for(let channel=0;channel<2;channel++){
    const random=randomSource(1956+channel*8191),data=new Float32Array(buffer.length);let filtered=0;
    for(let i=0;i<data.length;i++){
      const t=i/context.sampleRate,age=t-(cathedral?.035:0);
      if(age<0)continue;
      filtered=filtered*.64+(random()*2-1)*.36;
      data[i]=cathedral?filtered*.22*Math.exp(-6.9078*age/4.1):(random()*2-1)*Math.pow(1-t/seconds,3.1)*.5;
    }
    if(cathedral)for(const [time,level] of [[.047,.18],[.079,.12],[.127,.075],[.183,.05]])data[Math.round((time+channel*.009)*context.sampleRate)]+=level;
    buffer.copyToChannel(data,channel);
  }
  return buffer;
}
