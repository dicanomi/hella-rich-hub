// 20-band channel vocoder: microphone band envelopes shape an independent alien carrier.
// No dry microphone path, prerecorded phrases, or syllable clock.
const VOCODER_CHARACTERS={
 warm:{base:130.81,shift:.92,noise:.06,shape:'pulse'},
 hybrid:{base:146.83,shift:.98,noise:.09,shape:'pulse'},
 robot:{base:110,shift:1,noise:.12,shape:'pulse'},dream:{base:165,shift:1.05,noise:.32,shape:'soft'},
 choir:{base:130,shift:.85,noise:.2,shape:'choir'},droid:{base:250,shift:1.25,noise:.08,shape:'chirp'},
 computer:{base:330,shift:1.1,noise:.06,shape:'pulse'},binary:{base:440,shift:1.35,noise:.05,shape:'data'},
 chant:{base:98,shift:.75,noise:.25,shape:'choir'},theremin:{base:220,shift:1.15,noise:.13,shape:'soft'},
 space:{base:55,shift:.65,noise:.26,shape:'soft'},radio:{base:185,shift:.95,noise:.35,shape:'pulse'},
 abyss:{base:73,shift:.78,noise:.22,shape:'alien'},swarm:{base:137,shift:1.16,noise:.3,shape:'alien'},cipher:{base:211,shift:1.4,noise:.16,shape:'alien'},
};
function band(frequency){
 const w=2*Math.PI*Math.min(sampleRate*.42,frequency)/sampleRate,alpha=Math.sin(w)/(2*3.6),den=1+alpha;
 return {b:alpha/den,a1:-2*Math.cos(w)/den,a2:(1-alpha)/den,x1:0,x2:0,y1:0,y2:0};
}
function filter(s,x){const y=s.b*(x-s.x2)-s.a1*s.y1-s.a2*s.y2;s.x2=s.x1;s.x1=x;s.y2=s.y1;s.y1=y;return y}
class AlienMic extends AudioWorkletProcessor {
 constructor(){
  super();this.harmony={root:0,free:true};this.guidedPitch=0;this.phase=0;this.other=0;this.rms=0;this.slow=0;this.urgency=0;this.envelope=0;this.frames=0;this.kind='abyss';this.hold=0;this.alive=true;this.seed=1956;
  this.attack=1-Math.exp(-1/(sampleRate*.003));this.release=1-Math.exp(-1/(sampleRate*.035));
  this.bands=Array.from({length:20},(_,i)=>{const f=100*Math.pow(65,i/19);return {f,input:band(f),carrier:band(f*.78),env:0}});
  this.port.onmessage=({data})=>{if(data.harmony){this.harmony={root:Number.isFinite(data.harmony.root)?data.harmony.root:0,free:!!data.harmony.free}}if(data.stop)this.alive=false;if(Object.hasOwn(VOCODER_CHARACTERS,data.kind)){this.kind=data.kind;const shift=VOCODER_CHARACTERS[this.kind].shift;this.bands.forEach(b=>{const c=band(b.f*shift);Object.assign(b.carrier,{b:c.b,a1:c.a1,a2:c.a2})})}};
 }
 process(inputs,outputs){
  const input=inputs[0]?.[0],output=outputs[0]?.[0];if(!this.alive)return false;if(!output)return true;
  const character=VOCODER_CHARACTERS[this.kind];
  for(let i=0;i<output.length;i++){
   const x=input?.[i]||0;this.rms=this.rms*.995+x*x*.005;const level=Math.sqrt(this.rms);
   this.slow+=(level-this.slow)*.00008;
   const urgency=Math.min(1,level*4+Math.max(0,level-this.slow)*12);
   this.urgency+=(urgency-this.urgency)*(urgency>this.urgency?.004:.0001);
   const target=Math.min(1,Math.max(0,(level-.003)*12));this.envelope+=(target-this.envelope)*(target>this.envelope?.012:.0015);
   const base=character.base*(character.shape==='chirp'?1+.15*Math.sin(this.other*2*Math.PI):1);
   let frequency=base*(1+this.urgency*.12);
   if(!this.harmony.free){const root=this.harmony.root,note=69+12*Math.log2(character.base/440)+((root+6)%12-6);let best=note,d=Infinity;for(const degree of [0,2,3,5,7,8,10]){const n=root+degree+12*Math.round((note-root-degree)/12);if(Math.abs(n-note)<d){d=Math.abs(n-note);best=n}}frequency=440*2**((best-69)/12)}
   if(!this.guidedPitch)this.guidedPitch=frequency;this.guidedPitch+=(frequency-this.guidedPitch)*(1-Math.exp(-1/(sampleRate*.08)));
   this.phase=(this.phase+this.guidedPitch/sampleRate)%1;
   this.other=(this.other+base*1.413/sampleRate)%1;
   this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
   const noise=this.seed/2147483648-1;
   // Rich harmonics carry vowels; synthesized noise carries consonants/whispers.
   let tone=(2*this.phase-1)*.55+(this.other<.37?.28:-.28);
   if(character.shape==='soft')tone=Math.sin(this.phase*2*Math.PI)*.5+(2*this.other-1)*.25;
   if(character.shape==='choir')tone=(2*this.phase-1)*.4+(2*this.other-1)*.4+Math.sin(this.phase*4*Math.PI)*.15;
   if(character.shape==='pulse'||character.shape==='data')tone=(this.phase<(character.shape==='data'?.23:.5)?.6:-.6)+(2*this.other-1)*.18;
   const carrier=tone+noise*character.noise;
   let sum=0;
   for(const b of this.bands){
    const magnitude=Math.abs(filter(b.input,x));
    b.env+=(magnitude-b.env)*(magnitude>b.env?this.attack:this.release);
    sum+=filter(b.carrier,carrier)*b.env;
   }
   const gate=Math.min(1,Math.max(0,(level-.0015)/.003));
   output[i]=Math.tanh(sum*32)*.5*gate;
  }
  this.frames+=output.length;
  if(this.frames>=sampleRate/60){this.frames=0;const level=Math.sqrt(this.rms);if(level>.012)this.hold=.42;else this.hold=Math.max(0,this.hold-1/60);this.port.postMessage({level,urgency:this.urgency,envelope:this.envelope,speaking:this.hold>0,time:currentTime})}
  return true;
 }
}
registerProcessor('alien-mic',AlienMic);
