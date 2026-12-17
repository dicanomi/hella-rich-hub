import {VOICE_PROFILES} from './voice-profiles.js';
const fail=()=>{throw new TypeError('Invalid VOX preset')};
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:fail();
const boolean=v=>typeof v==='boolean'?v:fail();
export function validatePreset(scene){
 if(!scene||scene.version!==1||!Object.hasOwn(VOICE_PROFILES,scene.character))return fail();
 const effects={};for(const key of ['reverb','echo','delay']){const e=scene.effects?.[key];if(!e)return fail();effects[key]={enabled:boolean(e.enabled),amount:number(e.amount,0,1)}}
 if(!Array.isArray(scene.voices)||scene.voices.length!==7)return fail();
 return {version:1,character:scene.character,talk:boolean(scene.talk),volume:number(scene.volume,0,1),tempo:number(scene.tempo,20,320),
  stutter:boolean(scene.stutter),random:boolean(scene.random),drift:boolean(scene.drift),driftSpeed:number(scene.driftSpeed,0,1),
  ambience:{enabled:boolean(scene.ambience?.enabled),amount:number(scene.ambience?.amount,0,1)},effects,
  voices:scene.voices.map(v=>({active:boolean(v?.active),x:number(v?.x,0,1),y:number(v?.y,0,1)}))};
}
export function calmPreset(character='dream'){
 const dream=character==='dream';character=dream?'dream':'space';
 const notes=dream?[60,67,72]:[48,55,60],p=VOICE_PROFILES[character],selected=[0,2,5];
 const fallback=[[.17,.67],[.35,.14],[.5,.47],[.88,.84],[.1,.14],[.83,.33],[.63,.86]];
 const voices=fallback.map(([x,y],i)=>{const slot=selected.indexOf(i);return {active:slot>=0,x:slot>=0?[.17,.5,.83][slot]:x,y:slot>=0?(p.high-notes[slot])/(p.high-p.low):y}});
 return validatePreset({version:1,character,talk:false,volume:.32,tempo:60,stutter:false,random:false,drift:true,driftSpeed:.08,
  ambience:{enabled:true,amount:.12},effects:{reverb:{enabled:true,amount:.48},echo:{enabled:false,amount:.18},delay:{enabled:false,amount:.14}},voices});
}
