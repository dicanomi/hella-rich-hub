import {createTransmissionAmbience} from './transmission-ambience.js';
import {createAmbience} from './ambience.js';
import {holdParameter} from './audio-support.js';
export const AMBIENCE_FADE_SECONDS=1.4;
// Separate environments overlap through gain ramps; no live oscillator is retuned.
export function createAmbienceMixer(context,{makeTransmission=createTransmissionAmbience,makeNoise=createAmbience,setTimer=setInterval,clearTimer=clearInterval}={}){
 const out=context.createGain();out.gain.value=0;
 const layers=new Map();let world='transmission',current,activity=0,pitch=0,stopped=false,harmony={root:0,free:false};
 function ramp(layer,value){const now=context.currentTime;holdParameter(layer.gain.gain,now);layer.gain.gain.linearRampToValueAtTime(value,now+AMBIENCE_FADE_SECONDS);layer.retireAt=value?Infinity:now+AMBIENCE_FADE_SECONDS;}
 function release(key,layer){layer.engine.stop();layer.gain.disconnect();layers.delete(key);}
 const timer=setTimer(()=>{for(const [key,layer]of layers)if(context.currentTime>=layer.retireAt)release(key,layer)},100);
 return {out,setWorld(value){world=value},
  update(theme,enabled,amount){
   if(stopped)return;
   const key=world+':'+theme;
   if(key!==current){
    for(const layer of layers.values())ramp(layer,0);
    let layer=layers.get(key);
    if(!layer){
     const engine=(world==='noise'?makeNoise:makeTransmission)(context),gain=context.createGain();gain.gain.value=0;engine.out.connect(gain);gain.connect(out);
     layer={engine,gain,theme,retireAt:Infinity};layers.set(key,layer);engine.setActivity?.(activity);engine.setPitch?.(pitch);engine.setHarmony?.(harmony);
    }
    ramp(layer,1);current=key;
   }
   for(const layer of layers.values())layer.engine.update(layer.theme,enabled,1);
   holdParameter(out.gain,context.currentTime);out.gain.setTargetAtTime(enabled?Math.max(0,Math.min(1,amount)):0,context.currentTime,enabled?.15:.06);
  },
  setHarmony(value){if(value.root===harmony.root&&value.free===harmony.free)return;harmony={...value};for(const layer of layers.values())layer.engine.setHarmony?.(harmony)},
  setPitch(value){pitch=Math.max(-12,Math.min(12,value));for(const layer of layers.values())layer.engine.setPitch?.(pitch)},
  setActivity(value){activity=value;for(const layer of layers.values())layer.engine.setActivity?.(value)},
  stop(){if(stopped)return;stopped=true;clearTimer(timer);for(const [key,layer]of layers)release(key,layer);out.disconnect()}
 };
}
