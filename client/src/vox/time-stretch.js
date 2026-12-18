// Waveform-similarity overlap-add. One shared alignment for stereo channels.
// Grain samples play at their original rate; only their placement changes.
export function stretchChannels(channels,sampleRate,targetLength){
 const size=channels[0].length;targetLength=Math.max(1,Math.round(targetLength));
 if(targetLength===size)return channels;
 const window=Math.round(sampleRate*.08),hop=Math.round(window/4),search=Math.round(sampleRate*.015),stride=Math.max(1,Math.round(sampleRate/4000));
 const output=channels.map(()=>new Float32Array(targetLength)),weight=new Float32Array(targetLength),hann=Float32Array.from({length:window},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(window-1)));
 const wrap=i=>((i%size)+size)%size;let previous;
 for(let out=-window+hop;out<targetLength;out+=hop){
  const nominal=Math.round(out*size/targetLength);let offset=nominal;
  if(previous!==undefined){
   const reference=previous+hop;let best=-Infinity;
   for(let candidate=nominal-search;candidate<=nominal+search;candidate+=stride){
    let dot=0,aa=0,bb=0;
    for(let k=0;k<32;k++){const j=Math.round(k*(window-hop-1)/31),a=channels[0][wrap(reference+j)],b=channels[0][wrap(candidate+j)];dot+=a*b;aa+=a*a;bb+=b*b;}
    const score=dot/Math.sqrt(aa*bb+1e-20)-Math.abs(candidate-nominal)/search*.002;
    if(score>best){best=score;offset=candidate;}
   }
  }
  previous=offset;
  for(let j=Math.max(0,-out);j<window&&out+j<targetLength;j++){const w=hann[j],i=out+j;weight[i]+=w;for(let c=0;c<channels.length;c++)output[c][i]+=channels[c][wrap(offset+j)]*w;}
 }
 for(let i=0;i<targetLength;i++)for(let c=0;c<channels.length;c++)output[c][i]/=weight[i]||1;
 return output;
}
