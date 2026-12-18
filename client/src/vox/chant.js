import { holdParameter } from './audio-support.js';
const RATE=8000,banks=new WeakMap(),noiseCache=new WeakMap();
export const CHANT_SAMPLES=[{file:'c3.wav',root:48},{file:'f3.wav',root:53},{file:'c4.wav',root:59.85},{file:'f4.wav',root:64.7}];
export function loadChantSamples(context,baseUrl,fetcher=fetch){
  if(banks.has(context))return banks.get(context);
  const loading=Promise.all(CHANT_SAMPLES.map(async item=>{
    const response=await fetcher(new URL(item.file,baseUrl));if(!response.ok)throw new Error('Chant sample could not load');
    const buffer=await context.decodeAudioData(await response.arrayBuffer());return {...item,buffer};
  })).catch(error=>{banks.delete(context);throw error});banks.set(context,loading);return loading;
}
export function chantPattern(bpm,index=0,seed=1956){
  if(!Number.isFinite(bpm)||bpm<20||bpm>320)throw new RangeError('Invalid chant tempo');
  const beat=60/bpm,envelope=new Float32Array(Math.round(16*beat*RATE)),vowel=new Float32Array(envelope.length),consonant=new Float32Array(envelope.length);
  let state=(seed+index*7919)>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  let cursor=0,previous=0;
  for(const length of [1,1,.5,.5,1,2,1,1,1,2,1,.5,.5,1,2]){
    const duration=length*beat,color=[-.7,0,.8][Math.floor(random()*3)],peak=.62+random()*.32;
    const attack=Math.min(.035,duration*.17),release=Math.min(.075,duration*.23),close=duration*(.58+random()*.18);
    for(let sample=Math.round(cursor*RATE);sample<Math.min(envelope.length,Math.round((cursor+duration)*RATE));sample++){
      const t=Math.max(0,sample/RATE-cursor),edge=Math.max(0,Math.min(1,t/attack,(close+release-t)/release));
      envelope[sample]=peak*edge*edge*(3-2*edge);
      const blend=Math.min(1,t/.06);vowel[sample]=previous+(color-previous)*blend*blend*(3-2*blend);
      consonant[sample]=Math.min(1,t/.004)*Math.exp(-t/.018);
    }
    cursor+=duration;previous=color;
  }
  return {envelope,vowel,consonant};
}
export function sampleWeights(midi,samples=CHANT_SAMPLES){
  const result=samples.map(()=>0);
  if(midi<=samples[0].root){result[0]=1;return result}
  if(midi>=samples.at(-1).root){result[result.length-1]=1;return result}
  for(let i=0;i<samples.length-1;i++)if(midi<=samples[i+1].root){const mix=(midi-samples[i].root)/(samples[i+1].root-samples[i].root);result[i]=Math.cos(mix*Math.PI/2);result[i+1]=Math.sin(mix*Math.PI/2);break}
  return result;
}
export function createChantVoice(context,index,initial,samples,seed=Math.floor(Math.random()*4294967296)){
  let state=(seed+index*7919)>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const nodes=[],sources=[],controls=[],layers=[],keep=n=>{nodes.push(n);return n};
  const gain=value=>{const n=keep(context.createGain());n.gain.value=value;return n};
  const start=context.currentTime+.012,mix=gain(1),gate=gain(0),talkMix=gain(1),holdMix=gain(0),out=gain(0),panner=keep(context.createStereoPanner?context.createStereoPanner():context.createGain());
  const f1=keep(context.createBiquadFilter()),f2=keep(context.createBiquadFilter()),low=keep(context.createBiquadFilter());
  f1.type=f2.type='peaking';f1.Q.value=1.2;f2.Q.value=1.4;f1.gain.value=4;f2.gain.value=3;
  low.type='lowpass';low.Q.value=.6;mix.connect(f1);f1.connect(f2);f2.connect(low);low.connect(gate);gate.connect(talkMix);low.connect(holdMix);talkMix.connect(out);holdMix.connect(out);out.connect(panner);
  for(const item of samples){
    const weight=gain(0);weight.connect(mix);const pair=[];
    for(let lane=0;lane<2;lane++){
      const source=keep(context.createBufferSource()),level=gain(.5);source.buffer=item.buffer;source.loop=true;source.detune.value=(lane?5:-5)+(random()-.5)*3;source.connect(level);level.connect(weight);source.start(start,random()*item.buffer.duration);sources.push(source);pair.push(source);
    }
    layers.push({...item,weight,pair});
  }
  const phrase=chantPattern(initial.tempo,index,seed),pitchColor1=gain(150),pitchColor2=gain(650),noiseGate=gain(0),noiseLevel=gain(.014);
  function control(data,destination){const buffer=context.createBuffer(1,data.length,RATE);buffer.copyToChannel(data,0);const source=keep(context.createBufferSource());source.buffer=buffer;source.loop=true;source.connect(destination);source.start(start);sources.push(source);controls.push(source);return source}
  control(phrase.envelope,gate.gain);const color=control(phrase.vowel,pitchColor1);color.connect(pitchColor2);pitchColor1.connect(f1.frequency);pitchColor2.connect(f2.frequency);
  control(phrase.consonant,noiseGate.gain);
  if(!noiseCache.has(context)){
    const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate),data=new Float32Array(buffer.length);for(let i=0;i<data.length;i++)data[i]=random()*2-1;buffer.copyToChannel(data,0);noiseCache.set(context,buffer);
  }
  const noise=keep(context.createBufferSource()),noiseFilter=keep(context.createBiquadFilter());noise.buffer=noiseCache.get(context);noise.loop=true;noiseFilter.type='bandpass';noiseFilter.frequency.value=3400;noiseFilter.Q.value=.7;noise.connect(noiseFilter);noiseFilter.connect(noiseGate);noiseGate.connect(noiseLevel);noiseLevel.connect(talkMix);noise.start(start);sources.push(noise);
  let first=true,talking=initial.talk,bpm=initial.tempo,rate=1,phase=0,clock=start;
  const baseBpm=bpm;
  function target(param,value,smoothing=.22){if(first)param.value=value;else{holdParameter(param,context.currentTime);param.setTargetAtTime(value,context.currentTime,smoothing)}}
  function update({hz,x,tempo,talk}){
    const midi=69+12*Math.log2(hz/440),weights=sampleWeights(midi,samples);talking=talk;
    layers.forEach((layer,i)=>{const sourceHz=440*2**((layer.root-69)/12);layer.pair.forEach(source=>target(source.playbackRate,hz/sourceHz,.35));target(layer.weight.gain,weights[i]*.7,.3)});
    target(talkMix.gain,talk?1:0,.035);target(holdMix.gain,talk?0:1,.035);
    target(f1.frequency,520+x*220,.35);target(f2.frequency,1000+x*1200,.35);target(low.frequency,2400+x*4000,.35);
    if(panner.pan)target(panner.pan,(x-.5)*.74,.35);
    if(tempo!==bpm){const when=Math.max(start,context.currentTime);phase+=(when-clock)*rate;clock=when;rate=tempo/baseBpm;bpm=tempo;controls.forEach(source=>source.playbackRate.setValueAtTime(rate,when))}
    first=false;
  }
  update(initial);
  return {chant:true,out,panner,update,schedulePitch(hz,at){const weights=sampleWeights(69+12*Math.log2(hz/440),samples);layers.forEach((layer,i)=>{layer.pair.forEach(source=>source.playbackRate.setValueAtTime(hz/(440*2**((layer.root-69)/12)),at));layer.weight.gain.setValueAtTime(weights[i]*.7,at)})},
    getEnvelope(at){if(!talking)return .7;if(at<start)return 0;const sample=((Math.floor((phase+(at-clock)*rate)*RATE)%phrase.envelope.length)+phrase.envelope.length)%phrase.envelope.length;return phrase.envelope[sample]},
    stop(at){sources.forEach(source=>{try{source.stop(at)}catch{}})},
    disconnect(){nodes.forEach(node=>node.disconnect())},
  };
}
