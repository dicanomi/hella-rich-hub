import {holdParameter} from './audio-support.js';
const modules=new WeakMap();
export function createTransform(context){
 const input=context.createGain(),output=context.createGain(),dry=context.createGain(),wet=context.createGain();input.connect(dry);dry.connect(output);wet.connect(output);wet.gain.value=0;
 let node,stopped=false,latest={enabled:false,material:'glass',tune:60,decay:.45,mix:.7};
 const target=(p,v)=>{holdParameter(p,context.currentTime);p.setTargetAtTime(v,context.currentTime,.045)};
 function apply(){if(stopped)return;const {enabled,material,tune,decay,mix}=latest,amount=enabled&&node?Math.max(0,Math.min(1,mix)):0;target(dry.gain,Math.cos(amount*Math.PI/2));target(wet.gain,Math.sin(amount*Math.PI/2));node?.port.postMessage({type:'settings',mode:Math.max(0,['glass','metal','hollow'].indexOf(material)),character:(tune-36)/48,motion:decay})}
 if(!modules.has(context))modules.set(context,Promise.resolve().then(()=>context.audioWorklet.addModule(new URL('/hella-vox-app/transform-worklet.js',document.baseURI))).catch(error=>{modules.delete(context);throw error}));
 const ready=modules.get(context).then(()=>{if(stopped)return;node=new AudioWorkletNode(context,'vox-transform',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'});input.connect(node);node.connect(wet);apply()});
 ready.catch(error=>console.error('Transform unavailable',error));
 return {input,output,ready,update(settings){latest={...latest,...settings};apply()},clear(){node?.port.postMessage({type:'clear'})},stop(){if(stopped)return;stopped=true;if(node){node.port.postMessage({type:'stop'});node.disconnect();node.port.close()}[input,output,dry,wet].forEach(n=>n.disconnect())}};
}
