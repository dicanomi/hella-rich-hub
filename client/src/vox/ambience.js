import {holdParameter} from './audio-support.js';
export const AMBIENCE_THEMES={
 warm:{color:'pink',low:85,high:1100},
 hybrid:{color:'pink',low:100,high:1600},
 swarm:{color:"white",low:400,high:2400},abyss:{color:"brown",low:100,high:1800},cipher:{color:"white",low:700,high:2400},
 robot:{color:'pink',low:180,high:1600},dream:{color:'pink',low:100,high:2200},choir:{color:'brown',low:110,high:1300},
 droid:{color:'white',low:250,high:1400},computer:{color:'pink',low:220,high:1800},binary:{color:'white',low:300,high:1100},
 chant:{color:'brown',low:120,high:1200},theremin:{color:'pink',low:140,high:1800},space:{color:'brown',low:90,high:1100},radio:{color:'white',low:320,high:1500},
};
// Original procedural colored noise, normalized and tapered into a quiet seamless loop.
export function noiseSamples(color,length,seed=1956){
 if(!['white','pink','brown'].includes(color))throw new RangeError('Unknown noise color');
 let state=seed>>>0,brown=0,b0=0,b1=0,b2=0,sum=0;const data=new Float32Array(length);
 for(let i=0;i<length;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0;const white=state/2147483648-1;
  b0=.99765*b0+white*.099046;b1=.963*b1+white*.2965164;b2=.57*b2+white*1.0526913;
  brown=(brown+white*.02)/1.02;
  const x=color==='white'?white:color==='brown'?brown:(b0+b1+b2+white*.1848)*.05;
  data[i]=x;sum+=x*x;
 }
 const gain=.15/Math.max(.0001,Math.sqrt(sum/length)),edge=Math.min(4096,Math.floor(length/8));
 for(let i=0;i<length;i++){const fade=Math.min(1,i/edge,(length-1-i)/edge);data[i]=Math.max(-.85,Math.min(.85,data[i]*gain))*Math.sin(fade*Math.PI/2)**2}
 return data;
}
export function createAmbience(context){
 const nodes=[],sources=[],levels={},out=context.createGain();nodes.push(out);
 for(const color of ['white','pink','brown']){
  const data=noiseSamples(color,Math.round(context.sampleRate*17)),buffer=context.createBuffer(1,data.length,context.sampleRate);buffer.copyToChannel(data,0);
  const source=context.createBufferSource(),high=context.createBiquadFilter(),low=context.createBiquadFilter(),gain=context.createGain();source.buffer=buffer;source.loop=true;
  high.type='highpass';high.Q.value=.5;low.type='lowpass';low.Q.value=.5;gain.gain.value=0;
  source.connect(high);high.connect(low);low.connect(gain);gain.connect(out);source.start();sources.push(source);nodes.push(source,high,low,gain);levels[color]={gain,high,low};
 }
 let first=true;
 function update(theme,enabled,amount){
  const p=AMBIENCE_THEMES[theme]||AMBIENCE_THEMES.dream,now=context.currentTime;
  for(const [color,layer] of Object.entries(levels)){
   for(const [param,value] of [[layer.gain.gain,enabled&&color===p.color?Math.max(0,Math.min(1,amount))*.5:0],[layer.high.frequency,p.low],[layer.low.frequency,p.high]]){
    if(first&&param!==layer.gain.gain)param.value=value;else{holdParameter(param,now);param.setTargetAtTime(value,now,1.1)}
   }
  }
  first=false;
 }
 return {out,update,setPitch(value){const ratio=2**(Math.max(-12,Math.min(12,value))/12);for(const source of sources){holdParameter(source.playbackRate,context.currentTime);source.playbackRate.setTargetAtTime(ratio,context.currentTime,.08)}},stop(){sources.forEach(s=>s.stop());nodes.forEach(n=>n.disconnect())}};
}
