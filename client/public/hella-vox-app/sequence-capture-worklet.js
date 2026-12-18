// Silent, per-creature rolling audio history. No microphone is connected here.
class VoxSequenceCapture extends AudioWorkletProcessor {
 constructor(){super();this.size=Math.ceil(sampleRate*26);this.rows=Array.from({length:7},()=>[new Float32Array(this.size),new Float32Array(this.size)]);this.alive=true;
  this.port.onmessage=({data})=>{if(data.type==='stop'){this.alive=false;return}if(data.type!=='capture')return;
   const end=Math.min(currentFrame,Math.round(data.end*sampleRate)),length=Math.min(this.size,Math.round(data.duration*sampleRate));
   const channels=this.rows.map(row=>row.map(r=>{const out=new Float32Array(length);for(let i=0;i<length;i++){const frame=end-length+i;out[i]=frame>=0&&frame>=currentFrame-this.size?r[((frame%this.size)+this.size)%this.size]:0}return out}));
   this.port.postMessage({id:data.id,channels,sampleRate,end:end/sampleRate},channels.flat().map(c=>c.buffer));
  };
 }
 process(inputs,outputs){if(!this.alive)return false;const length=outputs[0][0].length;
  for(let row=0;row<7;row++)for(let c=0;c<2;c++){const input=inputs[row]?.[c]||inputs[row]?.[0],ring=this.rows[row][c];for(let i=0;i<length;i++)ring[(currentFrame+i)%this.size]=input?.[i]||0}
  return true;
 }
}
registerProcessor('vox-sequence-capture',VoxSequenceCapture);
