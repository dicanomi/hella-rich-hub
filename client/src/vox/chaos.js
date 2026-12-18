import {harmonicHz} from './harmony.js';
import {holdParameter} from './audio-support.js';
import {AMBIENCE_WORLDS,atmospherePacket} from './ambience-worlds.js';
export function chaosPacket(theme,seed,amount,rate=16000,tune=hz=>hz){
 let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const duration=.25+random()*(.5+amount),world=AMBIENCE_WORLDS[theme]||AMBIENCE_WORLDS.radio;
 if(['dream','choir','chant','abyss','hybrid','warm'].includes(theme))return atmospherePacket(world,seed,duration,rate,tune);
 const data=new Float32Array(Math.ceil(duration*rate)),fax=['computer','binary','cipher'].includes(theme),space=['theremin','space'].includes(theme),base=world.base*(1+random()*5),slope=(random()-.5)*2200,syllables=3+Math.floor(random()*9);let phase=0,smooth=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration,cell=(u*syllables)%1,gate=space?1:Math.sin(Math.PI*cell)**2;
  const frequency=space?base*2**(Math.sin(u*6.28)*amount*2):fax?base*(1+Math.floor(u*syllables)%3*.47):Math.max(80,base+slope*t);
  phase+=Math.PI*2*tune(frequency)/rate;
  const modulation=fax?Math.sin(t*6.28*(55+amount*300))*2:Math.sin(phase*.513)*amount*4;
  const noise=space?0:(random()*2-1)*(cell<.1?.2:.025);
  smooth+=(Math.sin(phase+modulation)*gate*.2+noise-smooth)*.5;data[i]=smooth*Math.sin(Math.PI*u)**2;
 }
 return data;
}
export function chaosMutation(event,time){if(!event)return {semitones:0,vowel:0};const u=(time-event.at)/event.duration;if(u<0||u>1)return {semitones:0,vowel:0};const envelope=Math.sin(Math.PI*u)**2;return {semitones:event.semitones*envelope,vowel:event.vowel*envelope}}
export function chaosEnvelope(data,rate=16000){
 const stride=Math.max(1,Math.round(rate*.004)),values=new Float32Array(Math.ceil(data.length/stride));let peak=0;
 for(let i=0;i<data.length;i++){const value=Math.abs(data[i]);values[Math.floor(i/stride)]=Math.max(values[Math.floor(i/stride)],value);peak=Math.max(peak,value)}
 if(peak>0)for(let i=0;i<values.length;i++)values[i]/=peak;
 return {values,step:stride/rate,duration:data.length/rate};
}
export function chaosPulse(event,time){const age=time-event.at;if(age<0||age>=event.envelope.duration)return 0;return event.envelope.values[Math.floor(age/event.envelope.step)]*event.amount}
export function chaosVoiceRange(theme,amount){return ['choir','chant'].includes(theme)?{pitch:.45*amount,vowel:.14*amount}:{pitch:12*amount,vowel:.4*amount}}
export function createChaos(context,{getHarmony,getActive=()=>[],onChange=()=>{},random=Math.random,setTimer=setInterval,clearTimer=clearInterval}={}){
 const out=context.createGain();out.gain.value=0;let enabled=false,amount=.3,theme='radio',next=0,stopped=false;const mutations=new Map(),sources=new Set(),visuals=[];
 function update(on,value,character){const switched=theme!==character;theme=character;amount=Math.max(0,Math.min(1,value));if(switched||!on)mutations.clear();if(!on)visuals.length=0;if(on&&!enabled)next=context.currentTime+.25;enabled=on&&amount>0;holdParameter(out.gain,context.currentTime);out.gain.setTargetAtTime(enabled?amount*.85:0,context.currentTime,.06);if(!enabled)onChange()}
 const timer=setTimer(()=>{
  if(stopped||context.state!=='running'||!enabled)return;const now=context.currentTime;
  while(visuals.length&&now>visuals[0].at+visuals[0].envelope.duration+.3)visuals.shift();
  for(const [i,event]of mutations)if(now>event.at+event.duration)mutations.delete(i);
  if(now>=next){const data=chaosPacket(theme,Math.floor(random()*4294967295),amount,16000,hz=>getHarmony?harmonicHz(hz,getHarmony()):hz),buffer=context.createBuffer(1,data.length,16000);buffer.copyToChannel(data,0);const source=context.createBufferSource(),pan=context.createStereoPanner();source.buffer=buffer;pan.pan.value=(random()-.5)*1.7;source.connect(pan);pan.connect(out);const packet={source,pan};sources.add(packet);source.onended=()=>{source.disconnect();pan.disconnect();sources.delete(packet)};const at=now+.015;source.start(at);
   const active=getActive(),voice=active.length?active[Math.floor(random()*active.length)]:Math.floor(random()*7),range=chaosVoiceRange(theme,amount);
   visuals.push({voice,at,amount,envelope:chaosEnvelope(data)});
   if(active.length)mutations.set(voice,{at,duration:.4+random()*2,semitones:(random()*2-1)*range.pitch,vowel:(random()*2-1)*range.vowel,amount});
   next=now+.45+(1-amount)*4+random()*(1-amount)*5;
  }
  onChange();
 },50);
 return {out,update,visual(i,time){
   if(!enabled)return {pulse:0,twist:0,sway:0};let pulse=0;for(const event of visuals)if(event.voice===i)pulse=Math.max(pulse,chaosPulse(event,time));
   const event=mutations.get(i),mutation=chaosMutation(event,time),u=event?(time-event.at)/event.duration:-1,energy=u>=0&&u<=1?Math.sin(Math.PI*u)**2*event.amount:0;
   return {pulse:Math.max(pulse,energy*.65),twist:mutation.semitones/12*.7+energy*.3,sway:mutation.vowel*12+pulse*3};
  },mutation(i){return enabled?chaosMutation(mutations.get(i),context.currentTime):{semitones:0,vowel:0}},stop(){if(stopped)return;stopped=true;clearTimer(timer);mutations.clear();for(const p of sources){p.source.onended=null;p.source.stop();p.source.disconnect();p.pan.disconnect()}sources.clear();out.disconnect()}};
}
