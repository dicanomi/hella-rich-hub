// Synthesis characters share the same playable vowel field and signal path.
export const VOICE_PROFILES = {
  robot: { label:'ROBOT', harmonicPower:1.05, detune:3, layer:.42, vibratoRate:1.2, vibratoDepth:2.5, ringDepth:.24, ringRatio:.5, formantScale:1, bandwidth:.74, attack:.18, release:.35, glide:.11, low:48, high:84 },
  dream: { label:'DREAM', harmonicPower:1.65, detune:7, layer:.6, vibratoRate:4.1, vibratoDepth:12, ringDepth:0, ringRatio:1, formantScale:.9, bandwidth:1.4, attack:.55, release:.85, glide:.32, low:48, high:84 },
  choir: { label:'DARK CHOIR', harmonicPower:1.3, detune:11, layer:.72, vibratoRate:5.1, vibratoDepth:8, ringDepth:.025, ringRatio:1, formantScale:1.16, bandwidth:.95, attack:.65, release:.75, glide:.24, low:60, high:84, scale:[0,2,4,5,7,9,10] },
};
export function profilePitch(y,profile) {
  const raw=profile.high-Math.min(1,Math.max(0,y))*(profile.high-profile.low);
  if(!profile.scale)return raw;
  let best=raw,distance=Infinity;
  for(let n=profile.low;n<=profile.high;n++)if(profile.scale.includes(n%12)&&Math.abs(n-raw)<distance){best=n;distance=Math.abs(n-raw)}
  return best;
}
// Smooth bounded flow. Manual dragging updates the same state, so release never snaps.
export function advanceDrift(state,seconds,time,index,rate,padX,padY) {
  const dt=Math.min(.08,Math.max(0,seconds)),speed=.012+Math.pow(rate,1.7)*.15;
  const phase=index*2.399963;
  const edge=(position,pad)=>Math.max(0,pad+.16-position)*12-Math.max(0,position-(.84-pad))*12;
  const tx=(Math.sin(time*.19+phase)+Math.cos(time*.11+phase*.7)*.5+edge(state.x,padX))*speed;
  const ty=(Math.cos(time*.16+phase)+Math.sin(time*.13+phase*.6)*.5+edge(state.y,padY))*speed;
  const mix=1-Math.exp(-dt/1.1);
  state.vx=(state.vx||0)+(tx-(state.vx||0))*mix;
  state.vy=(state.vy||0)+(ty-(state.vy||0))*mix;
  const x=state.x+state.vx*dt,y=state.y+state.vy*dt;
  state.x=Math.min(1-padX,Math.max(padX,x));state.y=Math.min(1-padY,Math.max(padY,y));
  if(x!==state.x)state.vx*=-.5;if(y!==state.y)state.vy*=-.5;
  return state;
}
