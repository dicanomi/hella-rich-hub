import {holdParameter} from './audio-support.js';
export function grainSettings(texture,position,random=Math.random){
 const t=Math.max(0,Math.min(1,texture));return {duration:.07+t*.23,interval:1/(6+t*20),position:Math.max(0,Math.min(1,position+(random()-.5)*(.02+t*.24))),rate:2**((random()-.5)*t*5/12),pan:(random()-.5)*t*1.5};
}
export function cloudPeaks(channels,count=120){
 const length=channels[0]?.length||0,peaks=new Float32Array(count);for(let i=0;i<count;i++){const a=Math.floor(i*length/count),b=Math.floor((i+1)*length/count);let peak=0;for(let n=a;n<b;n++)for(const channel of channels)peak=Math.max(peak,Math.abs(channel[n]));peaks[i]=peak}return peaks;
}
export function createGrainCloud(context,input,{onState=()=>{},setTimer=setInterval,clearTimer=clearInterval,loadModule=()=>context.audioWorklet.addModule(new URL('cloud-capture-worklet.js',document.baseURI)),createNode=()=>new AudioWorkletNode(context,'vox-cloud-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'})}={}){
 const out=context.createGain();out.gain.value=0;let node,buffer,bufferData,enabled=false,mix=.35,texture=.45,position=.5,next=0,disposed=false,request=0;
 const grains=new Set(),window=Float32Array.from({length:128},(_,i)=>Math.sin(Math.PI*i/127)**2);
 const ready=Promise.resolve().then(loadModule).then(()=>{
  if(disposed)return;node=createNode();input.connect(node);node.connect(context.destination);
  node.port.onmessage=({data})=>{if(disposed||data.id!==request)return;const channels=data.channels,peaks=cloudPeaks(channels);
   if(channels[0].length<context.sampleRate*.2||!peaks.some(p=>p>.0001)){onState({error:'Play or sing a sound, then capture again.'});return}
   bufferData={channels,sampleRate:context.sampleRate};buffer=context.createBuffer(2,channels[0].length,context.sampleRate);channels.forEach((c,i)=>buffer.copyToChannel(c,i));next=context.currentTime+.02;onState({captured:true,peaks,duration:buffer.duration});
  };
  node.onprocessorerror=()=>onState({error:'Capture stopped. Restart audio to try again.'});
 });
 ready.catch(()=>onState({error:'Freeze capture is unavailable. Restart audio to try again.'}));
 const gain=(value)=>{holdParameter(out.gain,context.currentTime);out.gain.setTargetAtTime(value,context.currentTime,.06)};
 function schedule(){
  if(disposed||context.state!=='running'||!enabled||!buffer)return;
  const now=context.currentTime;next=Math.max(next,now+.01);
  while(next<now+.12){
   const p=grainSettings(texture,position),source=context.createBufferSource(),envelope=context.createGain(),pan=context.createStereoPanner();
   source.buffer=buffer;source.playbackRate.value=p.rate;pan.pan.value=p.pan;
   // Normalize overlapping windows as density rises; do not normalize quiet captures upward.
   const level=.65/Math.sqrt(Math.max(1,p.duration/p.interval));envelope.gain.setValueCurveAtTime(Float32Array.from(window,v=>v*level),next,p.duration);
   source.connect(envelope);envelope.connect(pan);pan.connect(out);
   const offset=p.position*Math.max(0,buffer.duration-p.duration*p.rate),grain={source,envelope,pan,at:next,duration:p.duration,position:p.position};grains.add(grain);
   source.onended=()=>{source.disconnect();envelope.disconnect();pan.disconnect();grains.delete(grain)};
   source.start(next,offset);source.stop(next+p.duration);next+=p.interval;
  }
 }
 const timer=setTimer(schedule,25);
 return {out,snapshot(){return bufferData},restore(data){if(!data?.channels?.[0]?.length)return;bufferData=data;buffer=context.createBuffer(2,data.channels[0].length,data.sampleRate);data.channels.forEach((c,i)=>buffer.copyToChannel(c,i));onState({captured:true,peaks:cloudPeaks(data.channels),duration:buffer.duration})},async capture(){await ready;if(disposed||!node)return;onState({capturing:true});node.port.postMessage({type:'capture',id:++request})},
  update(on,amount,density,scan){enabled=on;mix=Math.max(0,Math.min(1,amount));texture=density;position=scan;gain(enabled?mix:0)},
  clear(){request++;buffer=null;bufferData=null;enabled=false;node?.port.postMessage({type:'clear'});gain(0);onState({cleared:true})},
  visibleGrains(){const now=context.currentTime;return [...grains].filter(g=>g.at<=now&&g.at+g.duration>now).map(g=>({x:g.position,life:Math.sin(Math.PI*(now-g.at)/g.duration)}))},
  stop(){if(disposed)return;disposed=true;clearTimer(timer);request++;if(node){try{input.disconnect(node)}catch{}node.port.postMessage({type:'stop'});node.disconnect();node.port.close()}for(const g of grains){g.source.onended=null;g.source.stop();g.source.disconnect();g.envelope.disconnect();g.pan.disconnect()}grains.clear();out.disconnect()}
 };
}
