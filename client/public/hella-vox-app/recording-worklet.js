// Captures the instrument's final stereo output. It does not access a microphone.
class VoxWavRecorder extends AudioWorkletProcessor {
 constructor(options){super();this.chunk=new ArrayBuffer(4096*4);this.view=new DataView(this.chunk);this.used=0;this.frames=0;this.limit=options.processorOptions.maxFrames;this.done=false;this.port.onmessage=event=>{if(event.data.type==='stop')this.finish()}}
 flush(){if(!this.used)return;const data=this.chunk.slice(0,this.used*4);this.port.postMessage({type:'chunk',data},[data]);this.used=0}
 finish(){if(this.done)return;this.flush();this.done=true;this.port.postMessage({type:'done'})}
 process(inputs,outputs){
  for(const channel of outputs[0]||[])channel.fill(0);
  if(this.done)return false;const input=inputs[0];if(!input?.length)return true;
  const left=input[0],right=input[1]||left;
  for(let i=0;i<left.length;i++){
   for(let c=0;c<2;c++){const value=Math.max(-1,Math.min(1,(c?right:left)[i]||0));this.view.setInt16(this.used*4+c*2,Math.round(value*(value<0?32768:32767)),true)}
   this.used++;this.frames++;if(this.used===4096)this.flush();if(this.frames>=this.limit){this.finish();return false}
  }
  return true;
 }
}
registerProcessor('vox-wav-recorder',VoxWavRecorder);
