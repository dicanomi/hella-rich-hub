import {keyShift} from './musical-grid.js';
import {harmonicHz} from './harmony.js';
// Original procedural alien transmissions. Shared audio-clock turns, no speech samples.
const TAU=Math.PI*2;
export const ALIEN_PERSONALITIES=[
 {name:'Commander',pitch:.72,mouth:.85,pace:.85,grit:.22,breath:.05,temper:.65},
 {name:'Scout',pitch:1.65,mouth:1.2,pace:1.35,grit:.04,breath:.12,temper:.85},
 {name:'Ancient',pitch:.48,mouth:.65,pace:.65,grit:.35,breath:.09,temper:.35},
 {name:'Mimic',pitch:1.12,mouth:1.4,pace:1.1,grit:.13,breath:.03,temper:.55},
 {name:'Accuser',pitch:.94,mouth:1.08,pace:1.25,grit:.28,breath:.07,temper:.95},
 {name:'Whisperer',pitch:1.3,mouth:.93,pace:.8,grit:.04,breath:.42,temper:.3},
 {name:'Intruder',pitch:.62,mouth:1.24,pace:1.05,grit:.4,breath:.15,temper:.8},
];
export function planAlienReply(previous,participants,random=Math.random){
 const candidates=participants.filter(i=>i!==previous?.speaker);
 const pool=candidates.length?candidates:participants;
 if(!pool.length)return null;
 const speaker=pool[Math.floor(random()*pool.length)];
 const motif=previous&&random()<.72?previous.motif.map(v=>v*(.88+random()*.24)):Array.from({length:8},()=>.55+random()*1.8);
 const personality=ALIEN_PERSONALITIES[speaker%7];
 const tension=previous?Math.min(1,(previous.tension??.2)+.035+random()*.07):.2;
 const interrupt=Boolean(previous)&&participants.length>1&&random()<.08+personality.temper*.14+tension*.12;
 const urgency=Math.min(1,tension*.65+personality.temper*.25+(interrupt?.2:random()*.1));
 return {speaker,motif,urgency,tension,intent:random()<.3?'question':random()<.5?'warning':'answer',seed:Math.floor(random()*4294967295),duration:.65+random()*3.3,
  gap:interrupt?-(.12+random()*.35):.12+random()**2*2.7*(1-urgency*.7),interrupt};
}
export function alienTransmission(kind,index,rate=24000,phrase={duration:2,seed:1956+index*7919,motif:[.7,1.2,.9,1.8,.6,1.4,1,.8]}){
 const duration=phrase.duration,data=new Float32Array(Math.ceil(rate*duration)),envelope=new Float32Array(Math.ceil(duration*100));
 let seed=phrase.seed>>>0,phase=0,low=0,breathLow=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const urgency=phrase.urgency??.5,personality=ALIEN_PERSONALITIES[index%7];
 // Stable alien phonemes: throaty, pinched, open and nasal mouth resonances.
 const vowels=[[310,980,2450],[480,1550,2900],[730,1180,2600],[250,1850,3300],[550,850,2200],[370,2200,3100]];
 const count=Math.max(2,Math.round((duration-.2)*(kind==='abyss'?3:kind==='swarm'?5:6)*personality.pace*( .8+urgency*.6)));
 const cells=Array.from({length:count},(_,i)=>{
  const word=phrase.motif[i%phrase.motif.length];
  return {phoneme:Math.floor(word*11)%vowels.length,length:.7+rand()*.7,stress:i%3===0?1:.65+rand()*.2,consonant:Math.floor(word*17)%3};
 });
 const total=cells.reduce((a,c)=>a+c.length,0);let cursor=.06;
 cells.forEach(c=>{c.start=cursor;c.length=c.length/total*(duration-.18);cursor+=c.length});
 const resonators=Array.from({length:3},()=>({y1:0,y2:0,a:0,r:0,g:0}));
 let ci=0;
 for(let n=0;n<data.length;n++){
  const t=n/rate,q=t/duration;
  while(ci<cells.length-1&&t>=cells[ci+1].start)ci++;
  const cell=cells[ci],u=Math.max(0,Math.min(1,(t-cell.start)/cell.length));
  const onset=Math.min(1,u*11),ending=Math.min(1,(1-u)*7);
  const gate=t>=cell.start&&t<cursor?Math.max(0,onset*ending)*cell.stress:0;
  const contour=phrase.intent==='question'?Math.pow(2,(q*q*5-2)/12):Math.pow(2,((1-q)*3-q*q*5)/12);
  const base=kind==='abyss'?68:kind==='swarm'?155:235;
  const hz=base*personality.pitch*contour*(1+urgency*.18)*(1+.035*Math.sin(t*31+index)+.018*Math.sin(t*71));
  phase+=TAU*(phrase.tune?phrase.tune(hz):hz)/rate;
  const noise=rand()*2-1;breathLow+=.12*(noise-breathLow);
  // Glottal harmonics and a subharmonic growl replace wide FM bleeps.
  const pulse=Math.sin(phase)+.48*Math.sin(2*phase)+.27*Math.sin(3*phase)+.17*Math.sin(4*phase)+.11*Math.sin(6*phase);
  const closure=cell.consonant===0&&u<.13?.12:1;
  const hiss=cell.consonant===1?Math.max(0,1-u*4):.09;
  const excitation=gate*(closure*(pulse*.21+Math.sin(phase*.5)*personality.grit)+(noise-breathLow)*(hiss*.4+personality.breath));
  if(n%64===0){
   const from=vowels[cells[Math.max(0,ci-1)].phoneme],to=vowels[cell.phoneme],blend=Math.min(1,u*3);
   resonators.forEach((r,j)=>{const f=(from[j]+(to[j]-from[j])*blend)*personality.mouth*(kind==='abyss'?.76:kind==='cipher'?1.14:1)*(1+.045*Math.sin(t*9));const bw=[100,160,220][j];r.r=Math.exp(-Math.PI*bw/rate);r.a=2*r.r*Math.cos(TAU*f/rate);r.g=1-r.r;});
  }
  let vocal=0;resonators.forEach((r,j)=>{const y=r.g*excitation+r.a*r.y1-r.r*r.r*r.y2;r.y2=r.y1;r.y1=y;vocal+=y*[1,.7,.4][j]});
  const edge=Math.min(1,t/.02,(duration-t)/.035);
  const staticBurst=t<.055?Math.sin(Math.PI*t/.055)**2*.045:0;
  const sample=(vocal*2.3+excitation*.12+noise*staticBurst)*edge;
  low+=.6*(sample-low);data[n]=Math.tanh(low*1.8)*.55;
  const ei=Math.min(envelope.length-1,Math.floor(t*100));envelope[ei]=Math.max(envelope[ei],gate);
 }
 return {data,envelope,duration};
}
// One conversation per audio context/character, shared only by currently enabled voices.
const conversations=new WeakMap();
const soloContexts=new WeakSet();
export function setAlienRecordingSolo(context,enabled){if(enabled)soloContexts.add(context);else soloContexts.delete(context)}
const listeners=new WeakMap();
export function alienListen(context,speaking,level=0,urgency=0){
 const prior=listeners.get(context)||{speaking:false,energy:0,urgency:0};
 listeners.set(context,{speaking,energy:speaking?Math.max(level,prior.speaking?prior.energy:0):prior.energy,urgency:speaking?Math.max(urgency,prior.speaking?prior.urgency:0):prior.urgency});
 if(speaking&&!prior.speaking)conversations.get(context)?.forEach(g=>g.members.forEach(v=>v.quiet()));
 if(!speaking&&prior.speaking)conversations.get(context)?.forEach(g=>g.replyToHuman(prior.energy,prior.urgency));
}

function conversation(context,kind){
 let groups=conversations.get(context);if(!groups){groups=new Map();conversations.set(context,groups)}
 if(groups.has(kind))return groups.get(kind);
 const members=new Map();let previous=null,pending=null,next=0,timer;
 const group={members,replyToHuman(energy,urgency){previous={speaker:7,motif:Array.from({length:8},(_,i)=>.7+Math.sin(i*1.7+energy*15)*.25+energy),urgency:Math.min(1,.15+energy*2+urgency*.7),tension:Math.min(1,.15+energy*2+urgency*.7)};pending=null;next=context.currentTime+.12+(1-urgency)*.6+Math.random()*.2;},join(index,voice){members.set(index,voice);if(!timer){next=context.currentTime+.12;timer=setInterval(tick,60)}},leave(index,voice){if(members.get(index)===voice)members.delete(index);if(!members.size){clearInterval(timer);timer=null;previous=null;pending=null;groups.delete(kind)}}};
 function tick(){
  if(context.state!=='running'||!members.size||soloContexts.has(context)||listeners.get(context)?.speaking)return;
  const now=context.currentTime;
  if(next>now+.22)return;
  const reply=pending&&members.has(pending.speaker)?pending:planAlienReply(previous,[...members.keys()]);
  const at=Math.max(now+.04,next);
  members.get(reply.speaker)?.speak(reply,at);
  previous=reply;
  pending=planAlienReply(reply,[...members.keys()]);
  next=at+reply.duration+pending.gap;
 }
 groups.set(kind,group);return group;
}
export function createAlienVoice(context,kind,index,initial){
 const filter=context.createBiquadFilter(),out=context.createGain(),panner=context.createStereoPanner();
 filter.type='bandpass';filter.Q.value=.65;out.gain.value=0;filter.connect(out);out.connect(panner);
 const sources=new Set(),phrases=[];let stopped=false,lastHarmony=initial.getHarmony?.();
 const group=conversation(context,kind);
 function update({hz,x}){filter.frequency.setTargetAtTime(Math.min(3800,Math.max(280,hz*3+x*1700)),context.currentTime,.12);panner.pan.setTargetAtTime((x-.5)*1.5,context.currentTime,.15)}
 const voice={alien:true,out,panner,update,setHarmony(next){if(lastHarmony&&!next.free){const ratio=2**(keyShift(lastHarmony.root,next.root)/12);sources.forEach(source=>source.playbackRate.setTargetAtTime(source.playbackRate.value*ratio,context.currentTime,.14))}lastHarmony={...next}},quiet(){sources.forEach(s=>{try{s.stop(context.currentTime+.02)}catch{}})},speak(reply,at){
  if(stopped)return;
  const rendered=alienTransmission(kind,index,24000,{...reply,tune:initial.getHarmony?hz=>harmonicHz(hz,initial.getHarmony(),index):undefined}),buffer=context.createBuffer(1,rendered.data.length,24000);
  buffer.copyToChannel(rendered.data,0);
  const source=context.createBufferSource();source.buffer=buffer;source.connect(filter);sources.add(source);
  const event={at,end:at+rendered.duration,envelope:rendered.envelope};phrases.push(event);
  source.onended=()=>{sources.delete(source);source.disconnect();const i=phrases.indexOf(event);if(i>=0)phrases.splice(i,1)};
  source.start(at);
 },getEnvelope(at){let value=0;for(const p of phrases)if(at>=p.at&&at<p.end)value=Math.max(value,p.envelope[Math.floor((at-p.at)*100)]||0);return value},
 stop(at){stopped=true;group.leave(index,voice);sources.forEach(s=>{try{s.stop(at)}catch{}})},
 disconnect(){stopped=true;group.leave(index,voice);sources.forEach(s=>{try{s.stop()}catch{}s.disconnect()});sources.clear();phrases.length=0;[filter,out,panner].forEach(n=>n.disconnect())}};
 update(initial);group.join(index,voice);return voice;
}
