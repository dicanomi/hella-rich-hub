export const RECORDING_LIMIT_SECONDS=300;
export function recordingFilename(character,bpm,date=new Date(),id=crypto.randomUUID()){
 const stamp=date.toISOString().replace(/[-:]/g,'').replace('.','-');
 const sound=String(character).replace(/[^a-z0-9-]/gi,'').slice(0,24)||'performance';
 return `hella-vox_${sound}_${Math.round(bpm)}bpm_${stamp}_${id.replace(/[^a-z0-9-]/gi,'')}.wav`;
}
export function wavFile(chunks,sampleRate,frames){
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>384000||!Number.isInteger(frames)||frames<0||frames>sampleRate*RECORDING_LIMIT_SECONDS)throw new RangeError('Invalid recording size');
 const bytes=frames*4,header=new ArrayBuffer(44),view=new DataView(header),label=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i))};
 label(0,'RIFF');view.setUint32(4,36+bytes,true);label(8,'WAVE');label(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,2,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*4,true);view.setUint16(32,4,true);view.setUint16(34,16,true);label(36,'data');view.setUint32(40,bytes,true);
 if(chunks.reduce((total,chunk)=>total+chunk.byteLength,0)!==bytes)throw new RangeError('Incomplete recording');
 let offset=0;const edge=Math.min(Math.round(sampleRate*.005),Math.floor(frames/2));
 const audio=chunks.map(chunk=>{
  const count=chunk.byteLength/4,start=offset;offset+=count;
  if(!edge||start>=edge&&offset<=frames-edge)return chunk;
  const copy=chunk.slice(0),pcm=new DataView(copy);
  for(let i=0;i<count;i++){const gain=Math.max(0,Math.min(1,(start+i)/edge,(frames-1-start-i)/edge));if(gain===1)continue;for(let channel=0;channel<2;channel++){const at=i*4+channel*2;pcm.setInt16(at,Math.round(pcm.getInt16(at,true)*gain),true)}}
  return copy;
 });
 return new Blob([header,...audio],{type:'audio/wav'});
}
const modules=new WeakMap();
export function createWavRecorder(context,source,{onState=()=>{},onTime=()=>{},onComplete=()=>{},onError=()=>{}}={}){
 let node=null,chunks=[],frames=0,phase='idle',filename='',stopping=null,resolveStop,timer,generation=0;
 function cleanup(){clearInterval(timer);if(node){try{source.disconnect(node)}catch{}node.disconnect();node.port.close();node=null}}
 function finish(){
  if(phase==='idle')return;
  try{const file=wavFile(chunks,context.sampleRate,frames);if(frames>0)onComplete(file,filename)}catch(error){onError(error)}
  cleanup();chunks=[];phase='idle';onState(phase);resolveStop?.();resolveStop=null;stopping=null;
 }
 async function start(name){
  if(phase!=='idle')return;const token=++generation;phase='starting';onState(phase);filename=name;chunks=[];frames=0;
  try{
   if(!context.audioWorklet||typeof AudioWorkletNode==='undefined')throw new Error('Recording is unavailable in this browser.');
   if(!modules.has(context))modules.set(context,context.audioWorklet.addModule(new URL('recording-worklet.js',document.baseURI)).catch(error=>{modules.delete(context);throw error}));
   await modules.get(context);if(token!==generation||phase!=='starting')return;
   node=new AudioWorkletNode(context,'vox-wav-recorder',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',processorOptions:{maxFrames:context.sampleRate*RECORDING_LIMIT_SECONDS}});
   node.port.onmessage=event=>{
    const message=event.data;
    if(message.type==='chunk'){chunks.push(message.data);frames+=message.data.byteLength/4;onTime(frames/context.sampleRate)}
    if(message.type==='done')finish();
   };
   node.onprocessorerror=()=>{onError(new Error('Recording stopped unexpectedly.'));finish()};
   source.connect(node);node.connect(context.destination);phase='recording';onState(phase);
   timer=setInterval(()=>onTime(frames/context.sampleRate),250);
  }catch(error){if(token===generation){cleanup();phase='idle';chunks=[];onState(phase);onError(error)}}
 }
 function stop(){
  if(phase==='idle')return Promise.resolve();
  if(phase==='starting'){generation++;phase='idle';onState(phase);return Promise.resolve()}
  if(stopping)return stopping;
  phase='stopping';onState(phase);stopping=new Promise(resolve=>resolveStop=resolve);node.port.postMessage({type:'stop'});return stopping;
 }
 return {start,stop,get state(){return phase}};
}
