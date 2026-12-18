// Original procedural environments. No recordings or remote audio services.
export const AMBIENCE_WORLDS={
 warm:{name:'Tape room',base:73.42,ratio:2,cutoff:650,type:'sine',motion:.019,packet:'glass',density:8},
 hybrid:{name:'Magnetic field',base:110,ratio:1.5,cutoff:850,type:'sine',motion:.026,packet:'glass',density:5},
 robot:{name:'Reactor room',base:110,ratio:1.51,cutoff:900,type:'triangle',motion:.09,packet:'metal',density:2.8},
 dream:{name:'Floating lights',base:196,ratio:1.5,cutoff:1100,type:'sine',motion:.025,packet:'glass',density:5},
 choir:{name:'Empty cathedral',base:98,ratio:1.498,cutoff:700,type:'sine',motion:.018,packet:'choir',density:5},
 chant:{name:'Buried sanctuary',base:73.42,ratio:2.003,cutoff:600,type:'triangle',motion:.021,packet:'choir',density:4},
 droid:{name:'Service bay',base:165,ratio:1.334,cutoff:1600,type:'triangle',motion:.07,packet:'metal',density:2},
 computer:{name:'Mainframe',base:130.81,ratio:2.01,cutoff:1800,type:'triangle',motion:.04,packet:'data',density:1.5},
 binary:{name:'Data stream',base:196,ratio:2.5,cutoff:2200,type:'sine',motion:.12,packet:'data',density:1},
 theremin:{name:'Silver screen',base:146.83,ratio:1.501,cutoff:1400,type:'sine',motion:.045,packet:'glide',density:4},
 space:{name:'Orbital drift',base:82.41,ratio:1.502,cutoff:650,type:'sine',motion:.014,packet:'glass',density:6},
 radio:{name:'Abandoned transmission',base:220,ratio:1.364,cutoff:900,type:'triangle',motion:.037,packet:'radio',density:2.75},
 swarm:{name:'Hive chamber',base:174,ratio:1.189,cutoff:1900,type:'triangle',motion:.16,packet:'insect',density:1.5},
 abyss:{name:'Below the signal',base:65.41,ratio:2.119,cutoff:550,type:'sine',motion:.019,packet:'abyss',density:4},
 cipher:{name:'Numbers station',base:247,ratio:1.414,cutoff:2000,type:'triangle',motion:.063,packet:'data',density:2},
};
export function atmospherePacket(world,seed,duration,rate=16000,tune=hz=>hz){
 let state=seed>>>0,phase=0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const data=new Float32Array(Math.ceil(duration*rate)),base=world.base*(2+Math.floor(random()*3)),offset=random()*6.28;
 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration,edge=Math.sin(Math.PI*u)**2;let hz=base,sample;
  if(world.packet==='glide'||world.packet==='abyss')hz*=Math.pow(2,(world.packet==='abyss'?-.7:.5)*Math.sin(u*Math.PI));
  if(world.packet==='data')hz*=1+Math.floor(u*9)%3;
  phase+=2*Math.PI*tune(hz)/rate;
  if(world.packet==='metal')sample=(Math.sin(phase)+.3*Math.sin(phase*2.731))*Math.exp(-u*4);
  else if(world.packet==='choir')sample=(Math.sin(phase)+Math.sin(phase*1.004+offset)+.25*Math.sin(phase*3))*.38;
  else if(world.packet==='glass')sample=(Math.sin(phase)+.25*Math.sin(phase*2.003))*.7*Math.exp(-u*2);
  else if(world.packet==='data')sample=Math.sin(phase)*Math.sin(Math.PI*((u*9)%1))**8;
  else if(world.packet==='insect')sample=Math.sin(phase+3*Math.sin(phase*.493))*Math.sin(Math.PI*((u*13)%1))**4;
  else sample=Math.sin(phase+Math.sin(t*5+offset)*.5)*.8;
  data[i]=sample*edge*.16;
 }
 return data;
}
