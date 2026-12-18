// Three live transformations. No recordings, network calls or feedback loop.
class VoxTransform extends AudioWorkletProcessor {
 constructor(){super();this.alive=true;this.size=Math.ceil(sampleRate*2);this.buffers=[new Float32Array(this.size),new Float32Array(this.size)];this.write=0;this.clock=0;this.carrierPhase=0;this.character=.5;this.motion=.45;this.target={character:.5,motion:.45};this.weights=[1,0,0];this.mode=0;this.low=[0,0];this.phase=[0,.2,.4,.6];this.port.onmessage=({data})=>{
  if(data.type==='stop')this.alive=false;
  if(data.type==='settings'){this.mode=Math.max(0,Math.min(2,data.mode|0));this.target.character=Math.max(0,Math.min(1,Number(data.character)||0));this.target.motion=Math.max(0,Math.min(1,Number(data.motion)||0))}
  if(data.type==='clear'){this.buffers.forEach(b=>b.fill(0));this.low.fill(0);this.write=0}
 };
 }
 read(channel,delay){const p=(this.write-delay+this.size*2)%this.size,i=Math.floor(p),f=p-i,b=this.buffers[channel];return b[i]*(1-f)+b[(i+1)%this.size]*f}
 grain(c,phase,window){const second=(phase+.5)%1,w=Math.sin(Math.PI*phase)**2;return this.read(c,(.015+phase*window)*sampleRate)*w+this.read(c,(.015+second*window)*sampleRate)*(1-w)}
 process(inputs,outputs){if(!this.alive)return false;const input=inputs[0]||[],output=outputs[0],smooth=1-Math.exp(-1/(sampleRate*.04));
  for(let i=0;i<output[0].length;i++){
   this.character+=(this.target.character-this.character)*smooth;this.motion+=(this.target.motion-this.motion)*smooth;
   for(let m=0;m<3;m++)this.weights[m]+=((this.mode===m?1:0)-this.weights[m])*smooth;
   const a=this.character,m=this.motion,t=this.clock/sampleRate,window=.12+m*.16;
   const ratios=[.5,.75,1.008,-(.45+a*.65)];
   for(let j=0;j<4;j++)this.phase[j]=(this.phase[j]+(1-ratios[j])/(window*sampleRate)+1)%1;
   this.carrierPhase=(this.carrierPhase+2*Math.PI*(39+a*671)/sampleRate)%(2*Math.PI);
   for(let c=0;c<output.length;c++){
    const x=input[c]?.[i]??input[0]?.[i]??0;this.buffers[c][this.write]=x;
    // Possessed: octave-down and fifth layers with human-scale tremulous swells.
    const choir=(this.grain(c,this.phase[0],window)*.75+this.grain(c,this.phase[1],window)*a*.55+this.grain(c,this.phase[2],window)*.25)*( .85+.15*Math.sin(t*(1+m*5)));
    // Machine: non-harmonic ring modulation and nonlinear sideband folding.
    const carrier=Math.sin(this.carrierPhase+(m*4)*Math.sin(t*5.1));
    const machine=Math.tanh(x*(2+a*5))*carrier*.65+Math.sin(x*(3+a*9))*Math.sin(t*2*Math.PI*83)*m*.18;
    // Tape: reverse overlapping fragments with wow, paired with a slow forward head.
    const wow=.04+.008*m*Math.sin(t*3.7)+.002*m*Math.sin(t*21.1);
    const tape=this.grain(c,this.phase[3],window)*.8+this.read(c,wow*sampleRate)*.2;
    const mixed=choir*this.weights[0]+machine*this.weights[1]+tape*this.weights[2];
    const cutoff=2400+a*3600,coef=1-Math.exp(-2*Math.PI*cutoff/sampleRate);this.low[c]+=(mixed-this.low[c])*coef;
    output[c][i]=.8*Math.tanh(this.low[c]*1.4/.8);
   }
   this.write=(this.write+1)%this.size;this.clock++;
  }
  return true;
 }
}
registerProcessor('vox-transform',VoxTransform);
