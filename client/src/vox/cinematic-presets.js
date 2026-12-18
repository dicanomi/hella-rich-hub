import {calmPreset,validatePreset} from './presets.js';
const steps=hits=>hits.map(row=>Array.from({length:16},(_,s)=>row[s]||0));
export const CINEMATIC_SCENES={
 warm:{label:'Warm Groove',mode:'auto',character:'warm',tempo:104,drift:.035,ambience:.06,reverb:.28,echo:.10,delay:.12,active:[0,2,3,5],
  percussion:{kit:'808',level:.36,fx:.12,swing:.12,randomness:.08,chance:.96,steps:steps([{0:.8,4:.7,8:.76,12:.7},{4:.3,12:.34},{},{2:.22,6:.19,10:.24,14:.18},{14:.12},{},{11:.1}])}},
 dark:{label:'Dark Ambient',mode:'auto',character:'space',tempo:54,drift:.07,ambience:.22,reverb:.65,echo:.23,delay:.16,active:[0,2,5],
  percussion:{kit:'808',level:.3,fx:.55,swing:.2,randomness:.65,chance:.58,steps:steps([{0:.65,11:.3},{12:.23},{6:.16},{3:.15,10:.18,15:.12},{7:.18},{5:.3,14:.2},{9:.2}])}},
 industrial:{label:'Industrial Tension',mode:'seq',character:'robot',tempo:94,drift:.18,ambience:.12,reverb:.34,echo:.22,delay:.32,active:[0,2,4],
  themes:['robot','binary','space','computer','radio','droid','chant'],
  percussion:{kit:'909',level:.48,fx:.3,swing:.16,randomness:.4,chance:.78,steps:steps([{0:.85,6:.5,8:.75,14:.4},{4:.65,12:.78},{12:.32},{0:.3,3:.18,6:.35,8:.25,11:.17,14:.4},{10:.27},{5:.38,15:.45},{2:.22,9:.35,13:.2}])}},
 transmissions:{label:'Creepy Transmissions',mode:'auto',character:'abyss',tempo:68,drift:.16,ambience:.26,reverb:.53,echo:.38,delay:.24,active:[0,1,3,5],
  percussion:{kit:'808',level:.25,fx:.6,swing:.36,randomness:.8,chance:.45,steps:steps([{0:.45,13:.25},{9:.2},{5:.13},{3:.12,11:.15},{14:.2},{6:.27,15:.2},{2:.18,10:.23}])}}
};
export function cinematicPreset(key){
 const scene=CINEMATIC_SCENES[key];if(!scene)throw new TypeError('Unknown cinematic scene');
 const preset=calmPreset();preset.character=scene.character;preset.talk=true;preset.tempo=scene.tempo;preset.volume=.35;preset.driftSpeed=scene.drift;preset.ambience.amount=scene.ambience;
 preset.voices.forEach((v,i)=>{v.active=scene.active.includes(i);v.y=[.82,.64,.72,.55,.9,.48,.68][i]});
 if(key==='warm'){preset.voices.forEach((v,i)=>v.y=(72-[48,48,55,60,67,60,64][i])/36);preset.drift=false;}
 for(const effect of ['reverb','echo','delay'])preset.effects[effect]={enabled:true,amount:scene[effect]};
 const creatureRows=Array.from({length:7},(_,i)=>({theme:scene.themes?.[i]||scene.character,steps:Array.from({length:16},(_,s)=>s===(i*2)%16||i<2&&s===(i*2+8)%16?.48:0),pitches:Array(16).fill(i===2?-12:0),chances:Array(16).fill(i===0?.88:.6),mute:false,solo:false}));
 return {label:scene.label,mode:scene.mode,preset:validatePreset(preset),percussion:structuredClone(scene.percussion),creatureRows};
}
