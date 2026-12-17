// Synthesis characters share the same playable vowel field and signal path.
export const VOICE_PROFILES = {
  robot: { label:'ROBOT', harmonicPower:1.05, detune:3, layer:.42, vibratoRate:1.2, vibratoDepth:2.5, ringDepth:.24, ringRatio:.5, formantScale:1, bandwidth:.74, attack:.18, release:.35, glide:.11, low:48, high:84 },
  dream: { label:'DREAM', harmonicPower:1.65, detune:7, layer:.6, vibratoRate:4.1, vibratoDepth:12, ringDepth:0, ringRatio:1, formantScale:.9, bandwidth:1.4, attack:.55, release:.85, glide:.32, low:48, high:84 },
  choir: { label:'DARK CHOIR', harmonicPower:1.3, detune:11, layer:.72, vibratoRate:5.1, vibratoDepth:8, ringDepth:.025, ringRatio:1, formantScale:1.16, bandwidth:.95, attack:.65, release:.75, glide:.24, low:60, high:84, scale:[0,2,4,5,7,9,10] },
};
VOICE_PROFILES.droid={...VOICE_PROFILES.robot,label:'DROID',engine:'droid',attack:.12,release:.25};
VOICE_PROFILES.computer={...VOICE_PROFILES.robot,label:'COMPUTER',engine:'computer',attack:.09,release:.2};
export function profilePitch(y,profile) {
  const raw=profile.high-Math.min(1,Math.max(0,y))*(profile.high-profile.low);
  if(!profile.scale)return raw;
  let best=raw,distance=Infinity;
  for(let n=profile.low;n<=profile.high;n++)if(profile.scale.includes(n%12)&&Math.abs(n-raw)<distance){best=n;distance=Math.abs(n-raw)}
  return best;
}
