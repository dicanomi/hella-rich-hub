class VoxCloudCapture extends AudioWorkletProcessor {
 constructor(){super();this.size=Math.round(sampleRate*2);this.ring=[new Float32Array(this.size),new Float32Array(this.size)];this.head=0;this.frames=0;this.alive=true;this.port.onmessage=({data})=>{
  if(data.type==='stop')this.alive=false;
  if(data.type==='clear'){this.ring.forEach(c=>c.fill(0));this.head=this.frames=0;}
  if(data.type==='capture'){
   const length=Math.min(this.size,this.frames),channels=this.ring.map(r=>{const out=new Float32Array(length);for(let i=0;i<length;i++)out[i]=r[(this.head-length+i+this.size)%this.size];return out});
   this.port.postMessage({type:'capture',id:data.id,channels},channels.map(c=>c.buffer));
  }
 };
 }
 process(inputs,outputs){if(!this.alive)return false;const input=inputs[0]||[],length=outputs[0]?.[0]?.length||128;
  for(let i=0;i<length;i++){for(let c=0;c<2;c++)this.ring[c][this.head]=input[c]?.[i]??input[0]?.[i]??0;this.head=(this.head+1)%this.size;this.frames=Math.min(this.size,this.frames+1)}
  return true; // Silent sidechain: capture is never routed back into its own input.
 }
}
registerProcessor('vox-cloud-capture',VoxCloudCapture);
