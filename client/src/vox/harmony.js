import {keyShift} from './musical-grid.js';
function nearest(note,root,degrees){let best=note,d=Infinity;for(const degree of degrees){const n=root+degree+12*Math.round((note-root-degree)/12),distance=Math.abs(n-note);if(distance<d){best=n;d=distance}}return best}
const DETUNE=[-.035,.025,-.015,.04,-.025,.015,0];
export function harmonicNote(note,{root=0,free=false,beat=0,resolve=false}={},index=0){
 if(!Number.isFinite(note))note=60;
 if(free)return note;
 const shifted=note+keyShift(0,root);const resolving=resolve&&((beat%16)+16)%16>=12;
 const result=nearest(shifted,root,resolving?[0,3,7]:[0,2,3,5,7,8,10]);
 return result+DETUNE[((index%7)+7)%7];
}
export function harmonicHz(hz,state,index=0){return 440*2**((harmonicNote(69+12*Math.log2(Math.max(20,hz)/440),state,index)-69)/12)}
export function balanceTarget(rms,peak){if(!Number.isFinite(rms)||!Number.isFinite(peak))return .2;return Math.max(.12,Math.min(1,.18/Math.max(.001,rms),.85/Math.max(.001,peak)))}
export function createLevelBalance(ctx){
 const input=ctx.createGain(),output=ctx.createGain(),meter=ctx.createAnalyser();meter.fftSize=2048;input.connect(meter);input.connect(output);const samples=new Float32Array(2048);let stopped=false,current=1;
 const timer=setInterval(()=>{if(stopped||ctx.state!=='running')return;meter.getFloatTimeDomainData(samples);let sum=0,peak=0;for(const x of samples){sum+=x*x;peak=Math.max(peak,Math.abs(x))}const rms=Math.sqrt(sum/samples.length);if(rms<.0005)return;const target=balanceTarget(rms,peak);if(Math.abs(target-current)<.015)return;output.gain.setTargetAtTime(target,ctx.currentTime,target<current?.06:1.8);current=target},50);
 return {input,output,stop(){stopped=true;clearInterval(timer);input.disconnect();meter.disconnect();output.disconnect()}};
}
