import {keyShift} from './musical-grid.js';
import {harmonicHz} from './harmony.js';
import {AMBIENCE_WORLDS,atmospherePacket} from './ambience-worlds.js';
import {holdParameter} from './audio-support.js';
export function transmissionPacket(seed,duration=1.2,rate=16000,tune=hz=>hz){
 let state=seed>>>0,phase=0,smoothed=0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const base=180+random()*900,slope=(random()-.5)*210,syllables=3+Math.floor(random()*5),data=new Float32Array(Math.ceil(duration*rate));
 const motif=Array.from({length:syllables},()=>.7+random()*.8);
 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration,part=u*syllables,cell=part%1;
  const gate=Math.sin(Math.PI*cell)**4,edge=Math.sin(Math.PI*u)**2;
  phase+=2*Math.PI*tune(base*motif[Math.min(syllables-1,Math.floor(part))]+slope*t)/rate;
  const staticLevel=cell<.09||cell>.93?.22:.015;
  const raw=Math.sin(phase+.8*Math.sin(phase*.497))*.18*gate+(random()*2-1)*staticLevel;
  smoothed+=(raw-smoothed)*.35;data[i]=smoothed*edge;
 }
 return data;
}
// Prefer short conversational gaps, but never starve the radio behind a continuous choir.
export function transmissionDecision(now,lastSpeech,nextSignal,activity,enabled){return enabled&&now>=nextSignal&&((activity<.12&&now-lastSpeech>=.075)||now>=nextSignal+3.5)}
export function createTransmissionAmbience(context,{random=Math.random,setTimer=setInterval,clearTimer=clearInterval}={}){
 const out=context.createGain(),duck=context.createGain(),bed=context.createGain(),filter=context.createBiquadFilter(),osc=context.createOscillator(),shadow=context.createOscillator(),shadowGain=context.createGain(),wobble=context.createOscillator(),depth=context.createGain();
 const nodes=[out,duck,bed,filter,osc,shadow,shadowGain,wobble,depth],packets=new Set();
 out.gain.value=0;duck.gain.value=1;bed.gain.value=.13;shadowGain.gain.value=.45;
 filter.type='lowpass';filter.frequency.value=740;filter.Q.value=.7;osc.type='triangle';osc.frequency.value=193;shadow.type='sine';shadow.frequency.value=281.3;wobble.frequency.value=.037;depth.gain.value=5;
 wobble.connect(depth);depth.connect(osc.frequency);shadow.connect(shadowGain);shadowGain.connect(filter);osc.connect(filter);filter.connect(bed);bed.connect(duck);duck.connect(out);
 [osc,shadow,wobble].forEach(s=>s.start());
 let world=AMBIENCE_WORLDS.radio;
 let pitch=0,harmony=null;
 let enabled=false,activity=0,lastSpeech=context.currentTime,nextSignal=context.currentTime+.6,nextDrift=0,stopped=false;
 const target=(p,v,t)=>{holdParameter(p,context.currentTime);p.setTargetAtTime(v,context.currentTime,t)};
 function update(theme,on,amount){const next=AMBIENCE_WORLDS[theme]||AMBIENCE_WORLDS.radio;if(next!==world){world=next;nextDrift=0;osc.type=world.type;target(wobble.frequency,world.motion,.8)}enabled=on&&amount>0;target(out.gain,enabled?Math.max(0,Math.min(1,amount)):0,on?.35:.08);if(!enabled)nextSignal=context.currentTime+1;}
 function setPitch(value){nextDrift=0;pitch=Math.max(-12,Math.min(12,value));for(const oscillator of [osc,shadow])target(oscillator.detune,harmony&&!harmony.free?0:pitch*100,.08);for(const packet of packets)target(packet.source.playbackRate,2**((harmony&&!harmony.free?keyShift(packet.root??harmony.root,harmony.root):pitch)/12),.14);}
 function setActivity(value){activity=value;if(value>=.12)lastSpeech=context.currentTime;}
 function tick(){
  if(stopped||context.state!=='running'||!enabled)return;
  const now=context.currentTime;
  target(duck.gain,activity>=.12?.55:1,activity>=.12?.04:.22);
  if(now>=nextDrift){target(osc.frequency,(harmony&&!harmony.free?harmonicHz(world.base*2**(pitch/12),harmony):world.base*(.92+random()*.16)),2.5);target(shadow.frequency,(harmony&&!harmony.free?harmonicHz(world.base*world.ratio*2**(pitch/12),harmony):world.base*world.ratio*(.98+random()*.04)),3.2);target(filter.frequency,world.cutoff*(.8+random()*.4),2);nextDrift=now+5+random()*11;}
  if(!transmissionDecision(now,lastSpeech,nextSignal,activity,enabled))return;
  const duration=world.packet==='radio'?.45+random()*1.5:1.2+random()*2.8,seed=Math.floor(random()*4294967295),data=world.packet==='radio'?transmissionPacket(seed,duration,16000,hz=>harmony&&!harmony.free?harmonicHz(hz*2**(pitch/12),harmony):hz):atmospherePacket(world,seed,duration,16000,hz=>harmony&&!harmony.free?harmonicHz(hz*2**(pitch/12),harmony):hz);
  const buffer=context.createBuffer(1,data.length,16000);buffer.copyToChannel(data,0);
  const source=context.createBufferSource(),pan=context.createStereoPanner(),level=context.createGain();source.buffer=buffer;source.playbackRate.value=harmony&&!harmony.free?1:2**(pitch/12);pan.pan.value=(random()-.5)*1.7;level.gain.value=1.8+random()*.5;
  source.connect(pan);pan.connect(level);level.connect(duck);
  const packet={source,pan,level,root:harmony?.root};packets.add(packet);source.onended=()=>{source.disconnect();pan.disconnect();level.disconnect();packets.delete(packet)};source.start(now+.02);
  nextSignal=now+duration+1.2+random()*world.density*2;
 }
 const timer=setTimer(tick,50);
 return {out,update,setActivity,setPitch,setHarmony(value){harmony={...value};nextDrift=0;setPitch(pitch)},stop(){if(stopped)return;stopped=true;clearTimer(timer);for(const p of packets){p.source.onended=null;p.source.stop();p.source.disconnect();p.pan.disconnect();p.level.disconnect()}packets.clear();[osc,shadow,wobble].forEach(s=>s.stop());nodes.forEach(n=>n.disconnect())}};
}
