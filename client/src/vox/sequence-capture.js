import {stretchChannels} from './time-stretch.js';
export function capturedSteps(channels){
 const length=channels[0]?.length||0;
 return Array.from({length:16},(_,s)=>{let peak=0;for(let i=Math.floor(s*length/16);i<Math.floor((s+1)*length/16);i++)for(const c of channels)peak=Math.max(peak,Math.abs(c[i]));return peak>1e-6?.8:0});
}
export function captureWindow(now,bpm,nextBoundary){
 const duration=240/bpm;let end=nextBoundary;
 while(end>now-.02)end-=duration;
 return {end:Math.max(0,end),duration};
}
export function createSequenceCapture(context,inputs){
 let node,request=0,stopped=false;const pending=new Map();
 const ready=context.audioWorklet.addModule(new URL('sequence-capture-worklet.js',document.baseURI)).then(()=>{
  if(stopped)return;node=new AudioWorkletNode(context,'vox-sequence-capture',{numberOfInputs:7,numberOfOutputs:1,outputChannelCount:[1],channelCount:2,channelCountMode:'explicit'});
  inputs.forEach((input,i)=>input.connect(node,0,i));node.connect(context.destination);
  node.port.onmessage=({data})=>{const p=pending.get(data.id);if(p){clearTimeout(p.timer);pending.delete(data.id);p.resolve(data)}};
 });ready.catch(()=>{});
 return {async capture(end,duration){await ready;if(stopped)throw Error('Capture stopped');return new Promise((resolve,reject)=>{const id=++request,timer=setTimeout(()=>{pending.delete(id);reject(Error('Capture timed out'))},3000);pending.set(id,{resolve,reject,timer});node.port.postMessage({type:'capture',id,end,duration})})},stop(){stopped=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Capture stopped'))}pending.clear();if(node){inputs.forEach(input=>input.disconnect(node));node.port.postMessage({type:'stop'});node.disconnect();node.port.close()}}};
}
export function createCapturedVoice(context,capture,destination){
 const buffer=context.createBuffer(2,capture.channels[0].length,capture.sampleRate);capture.channels.forEach((c,i)=>buffer.copyToChannel(c,i));const sources=new Set();let stretched,stretchedLength;
 return {trigger(at,duration,pitch,velocity,column,barDuration=duration*16){
  const targetLength=Math.round(barDuration*capture.sampleRate);
  if(Math.abs(targetLength-capture.channels[0].length)>1&&targetLength!==stretchedLength){
   const channels=stretchChannels(capture.channels,capture.sampleRate,targetLength);stretched=context.createBuffer(2,targetLength,capture.sampleRate);channels.forEach((c,i)=>stretched.copyToChannel(c,i));stretchedLength=targetLength;
  }
  const playing=Math.abs(targetLength-capture.channels[0].length)<=1?buffer:stretched;
  const source=context.createBufferSource(),gain=context.createGain(),rate=2**(pitch/12),edge=Math.min(.004,duration*.04);
  gain.gain.value=0;source.buffer=playing;source.loop=true;source.playbackRate.value=rate;source.connect(gain);gain.connect(destination);
  const start=Math.max(context.currentTime,at-edge),offset=((column*playing.duration/16-(at-start)*rate)%playing.duration+playing.duration)%playing.duration;
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(velocity/.8,at+edge);gain.gain.setValueAtTime(velocity/.8,at+duration-edge);gain.gain.linearRampToValueAtTime(0,at+duration+edge);
  source.start(start,offset);source.stop(at+duration+edge);const item={source,gain,rate};sources.add(item);source.onended=()=>{source.disconnect();gain.disconnect();sources.delete(item)};
 },retune(semitones){for(const item of sources){item.rate*=2**(semitones/12);item.source.playbackRate.setTargetAtTime(item.rate,context.currentTime,.12)}},stop(at=context.currentTime){for(const {source,gain} of sources){gain.gain.cancelScheduledValues(at);gain.gain.setTargetAtTime(0,at,.004);try{source.stop(at+.03)}catch{}}},disconnect(){for(const {source,gain} of sources){try{source.stop()}catch{}source.disconnect();gain.disconnect()}sources.clear()}};
}
