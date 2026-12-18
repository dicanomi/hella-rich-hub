// Synthesis characters share the same playable vowel field and signal path.
export const VOICE_PROFILES = {
  robot: { label:'ROBOT', harmonicPower:1.05, detune:3, layer:.42, vibratoRate:1.2, vibratoDepth:2.5, ringDepth:.24, ringRatio:.5, formantScale:1, bandwidth:.74, attack:.18, release:.35, glide:.11, low:48, high:84 },
  dream: { label:'DREAM', harmonicPower:1.65, detune:7, layer:.6, vibratoRate:4.1, vibratoDepth:12, ringDepth:0, ringRatio:1, formantScale:.9, bandwidth:1.4, attack:.55, release:.85, glide:.32, low:48, high:84 },
  choir: { label:'DARK CHOIR', attack:.9, release:1.1, glide:.12, low:48, high:79, choral:true, level:2.2 },
};
VOICE_PROFILES.droid={...VOICE_PROFILES.robot,label:'DROID',engine:'droid',attack:.12,release:.25};
VOICE_PROFILES.computer={...VOICE_PROFILES.robot,label:'COMPUTER',engine:'computer',attack:.09,release:.2};
VOICE_PROFILES.binary={...VOICE_PROFILES.robot,label:'BINARY',engine:'binary',attack:.07,release:.18};
VOICE_PROFILES.chant={label:'CHANT',sampled:true,attack:.16,release:.8,glide:.35,low:43,high:72,level:1.3};
VOICE_PROFILES.theremin={label:'THEREMIN',tone:'theremin',attack:.6,release:1.1,low:48,high:84};
VOICE_PROFILES.space={label:'DEEP SPACE',tone:'space',attack:1.3,release:1.6,low:36,high:67};
VOICE_PROFILES.radio={label:'SPACE RADIO',tone:'radio',attack:.7,release:1,low:48,high:79};
export function profilePitch(y,profile) {
  return profile.high-Math.min(1,Math.max(0,y))*(profile.high-profile.low);
}

for(const [key,label] of [["swarm","ALIEN SWARM"],["abyss","ALIEN ABYSS"],["cipher","ALIEN CIPHER"]])VOICE_PROFILES[key]={label,alien:key,attack:.08,release:.25,low:36,high:84,level:1.8};

VOICE_PROFILES.hybrid={label:'HYBRID',hybrid:true,attack:.2,release:.55,low:36,high:79,level:1.6};

VOICE_PROFILES.warm={label:"WARM",hybrid:true,warm:true,attack:.08,release:.5,low:36,high:72,level:1.9};
