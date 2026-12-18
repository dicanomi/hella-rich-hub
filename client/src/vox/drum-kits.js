import {harmonicNote} from './harmony.js';
import {VOICE_PROFILES} from './voice-profiles.js';
const sounds808=['kick','snare','clap','closed-hat','open-hat','tom-low','tom-mid','tom-high','rim','cowbell','clave','maraca','cymbal'];
const sounds909=['kick','kick-short','snare','snare-short','clap','clap-soft','closed-hat','closed-hat-soft','open-hat','open-hat-long','tom-low','tom-mid','tom-high','rim','ride','cymbal'];
export const DRUM_SOUNDS=Object.fromEntries([['808',sounds808],['909',sounds909]].flatMap(([kit,sounds])=>sounds.map(sound=>[`${kit}-${sound}`,{label:`${kit} ${sound.replaceAll('-',' ')}`,drum:true,kit,sound}])));
export const SEQUENCE_SOUNDS={...VOICE_PROFILES,...DRUM_SOUNDS};
export const DRUM_KITS={808:['kick','snare','clap','closed-hat','open-hat','tom-low','cowbell'].map(s=>'808-'+s),909:['kick','snare','clap','closed-hat','open-hat','tom-low','rim'].map(s=>'909-'+s)};
const banks=new WeakMap(),hats=new WeakMap();
export function loadDrumSample(context,key,fetcher=fetch){
 if(!DRUM_SOUNDS[key])return Promise.reject(new Error('Unknown drum sample'));
 if(!banks.has(context))banks.set(context,new Map());const bank=banks.get(context);
 if(!bank.has(key))bank.set(key,(async()=>{const response=await fetcher(new URL(`samples/drums/${key}.wav`,document.baseURI));if(!response.ok)throw new Error('Drum sample could not load');return context.decodeAudioData(await response.arrayBuffer())})().catch(error=>{bank.delete(key);throw error}));
 return bank.get(key);
}
export function estimateDrumPitch(buffer){
 const data=buffer.getChannelData?.(0);if(!data)return null;const stride=Math.max(1,Math.floor(buffer.sampleRate/4000)),rate=buffer.sampleRate/stride,start=Math.floor(buffer.sampleRate*.06),count=Math.min(1600,Math.floor((data.length-start)/stride));if(count<200)return null;
 let best=0,lagBest=0;for(let lag=Math.ceil(rate/450);lag<=Math.floor(rate/38)&&lag<count/2;lag++){let dot=0,a=0,b=0;for(let i=0;i<count-lag;i++){const x=data[start+i*stride],y=data[start+(i+lag)*stride];dot+=x*y;a+=x*x;b+=y*y}const score=dot/Math.sqrt(Math.max(1e-15,a*b));if(score>best+.006){best=score;lagBest=lag}}
 return best>.72?rate/lagBest:null;
}
export function createDrumVoice(context,key,buffer,chokeGroup=context,getHarmony){
 const spec=DRUM_SOUNDS[key],out=context.createGain(),panner=context.createStereoPanner(),sources=new Set();out.connect(panner);
 if(!hats.has(chokeGroup))hats.set(chokeGroup,new Set());const openHats=hats.get(chokeGroup);
 const fundamental=/^(kick|tom)/.test(spec.sound)?estimateDrumPitch(buffer):null;
 const rateFor=hz=>{const offset=12*Math.log2(hz/220),state=getHarmony?.();if(!fundamental||!state||state.free)return hz/220;const note=69+12*Math.log2(fundamental/440);const target=harmonicNote(note+offset,{...state,resolve:spec.sound.startsWith('kick'),beat:12},0);return 2**((target-note)/12)};
 return {drum:true,out,panner,
 trigger(at,duration,hz,velocity=1){
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=rateFor(hz);gain.gain.value=velocity;source.connect(gain);gain.connect(out);
  if(spec.sound.startsWith('closed-hat'))for(const hit of openHats)if(hit.kit===spec.kit&&hit.at<=at){hit.gain.gain.setTargetAtTime(0,at,.003);try{hit.source.stop(at+.025)}catch{}}
  const hit={source,gain,kit:spec.kit,at,hz};sources.add(hit);if(spec.sound.startsWith('open-hat'))openHats.add(hit);
  source.onended=()=>{sources.delete(hit);openHats.delete(hit);source.disconnect();gain.disconnect()};source.start(at);
 },
 retune(){for(const hit of sources){hit.source.playbackRate.setTargetAtTime(rateFor(hit.hz),context.currentTime,.12)}},
 stop(at){sources.forEach(hit=>{try{hit.source.stop(at)}catch{}})},
 disconnect(){sources.forEach(hit=>{openHats.delete(hit);hit.source.disconnect();hit.gain.disconnect()});sources.clear();out.disconnect();panner.disconnect()}
 };
}
