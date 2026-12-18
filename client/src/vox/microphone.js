const loaded=new WeakMap();
export async function createAlienMicrophone(context,kind,onLevel){
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('Microphone requires localhost or HTTPS and a supported browser.');
 if(!context.audioWorklet)throw new Error('This browser does not support live microphone processing.');
 let stream,nodes=[];
 let sessionType;try{if(navigator.audioSession){sessionType=navigator.audioSession.type;navigator.audioSession.type="play-and-record"}}catch{}
 const restore=()=>{try{if(sessionType&&navigator.audioSession)navigator.audioSession.type=sessionType}catch{}};
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,latency:{ideal:.01},echoCancellation:true,noiseSuppression:false,autoGainControl:false},video:false});
  if(!loaded.has(context))loaded.set(context,context.audioWorklet.addModule(new URL('alien-mic-worklet.js?v=vocoder-28',document.baseURI)).catch(e=>{loaded.delete(context);throw e}));
  await loaded.get(context);
  const source=context.createMediaStreamSource(stream),processor=new AudioWorkletNode(context,'alien-mic',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]}),filter=context.createBiquadFilter(),out=context.createGain(),inputScope=context.createAnalyser();nodes=[source,processor,filter,out,inputScope];
  inputScope.fftSize=512;const inputSamples=new Float32Array(512);source.connect(inputScope);
  filter.type='lowpass';filter.Q.value=.5;out.gain.value=1;
  source.connect(processor);processor.connect(filter);filter.connect(out);
  let stopped=false;
  const api={out,setHarmony(harmony){processor.port.postMessage({harmony})},readInput(){inputScope.getFloatTimeDomainData(inputSamples);return inputSamples},setCharacter(next){processor.port.postMessage({kind:next});filter.frequency.setTargetAtTime(['abyss','chant','space'].includes(next)?5800:8500,context.currentTime,.08)},stop(){if(stopped)return;stopped=true;processor.port.postMessage({stop:true});processor.port.onmessage=null;stream.getTracks().forEach(t=>t.stop());nodes.forEach(n=>n.disconnect());processor.port.close();restore()}};
  processor.port.onmessage=({data})=>onLevel(data);
  stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{api.stop();onLevel({ended:true,level:0,speaking:false})}));
  api.setCharacter(kind);return api;
 }catch(e){stream?.getTracks().forEach(t=>t.stop());nodes.forEach(n=>n.disconnect());restore();throw e}
}
