import { holdParameter } from './audio-support.js';
export const SPACE_MODES = ['reverb', 'echo', 'delay'];

export function spaceSettings(effects, bpm) {
  if (!Number.isFinite(bpm) || bpm < 20 || bpm > 320) throw new RangeError('Invalid Space tempo');
  for(const mode of SPACE_MODES)if(!effects[mode]||typeof effects[mode].enabled!=='boolean'||!Number.isFinite(effects[mode].amount)||effects[mode].amount<0||effects[mode].amount>1)throw new RangeError('Invalid effect settings');
  const level=mode=>effects[mode].enabled?effects[mode].amount:0;
  return {echoTime:60/bpm,delayTime:60/bpm*.75,
    echoFeedback:.18+effects.echo.amount*.46,delayFeedback:.2+effects.delay.amount*.42,
    reverbLevel:level('reverb'),echoLevel:level('echo')*.75,delayLevel:level('delay')*.75};
}

export function createSpaceEffect(context, reverb, initialEffects, initialBpm = 120) {
 const owned=[],make=method=>{const node=context[method]();owned.push(node);return node};
 const input=make('createGain'),output=make('createGain'),reverbLevel=make('createGain');owned.push(reverb);input.connect(reverb);reverb.connect(reverbLevel);reverbLevel.connect(output);
 const tone=()=>{const n=make('createBiquadFilter');n.type='lowpass';n.frequency.value=4200;n.Q.value=.3;return n};
 const pan=value=>{const n=make(context.createStereoPanner?'createStereoPanner':'createGain');if(n.pan)n.pan.value=value;return n};
 const delay=()=>{const n=context.createDelay(4);owned.push(n);return n};
 const banks=Array.from({length:2},()=>{
  const echo=delay(),left=delay(),right=delay(),echoFeedback=make('createGain'),leftFeedback=make('createGain'),rightFeedback=make('createGain'),echoLevel=make('createGain'),delayLevel=make('createGain'),mix=make('createGain');mix.gain.value=0;
  input.connect(echo);echo.connect(echoLevel);echoLevel.connect(mix);const et=tone();echo.connect(et);et.connect(echoFeedback);echoFeedback.connect(echo);
  input.connect(left);const pl=pan(-.8),pr=pan(.8),lt=tone(),rt=tone();left.connect(pl);right.connect(pr);pl.connect(delayLevel);pr.connect(delayLevel);delayLevel.connect(mix);left.connect(lt);lt.connect(leftFeedback);leftFeedback.connect(right);right.connect(rt);rt.connect(rightFeedback);rightFeedback.connect(left);mix.connect(output);
  return {echo,left,right,echoFeedback,leftFeedback,rightFeedback,echoLevel,delayLevel,mix};
 });
 let first=true,current=0,lastBpm=initialBpm;
 const ramp=(parameter,value,at)=>{holdParameter(parameter,at);parameter.linearRampToValueAtTime(value,at+.035)};
 function update(effects,bpm){
  const s=spaceSettings(effects,bpm),now=context.currentTime;
  if(first||bpm!==lastBpm){
   const next=first?0:1-current,b=banks[next];
   // Retune the silent delay bank, then crossfade. Ramping delayTime on an
   // audible bank creates a tape-speed pitch sweep during every BPM change.
   b.echo.delayTime.value=s.echoTime;b.left.delayTime.value=b.right.delayTime.value=s.delayTime;
   if(first)b.mix.gain.value=1;else{ramp(banks[current].mix.gain,0,now);ramp(b.mix.gain,1,now)}current=next;lastBpm=bpm;
  }
  const pairs=[[reverbLevel.gain,s.reverbLevel],...banks.flatMap(b=>[[b.echoFeedback.gain,s.echoFeedback],[b.leftFeedback.gain,s.delayFeedback],[b.rightFeedback.gain,s.delayFeedback],[b.echoLevel.gain,s.echoLevel],[b.delayLevel.gain,s.delayLevel]])];
  for(const [parameter,value] of pairs){if(first)parameter.value=value;else ramp(parameter,value,now)}first=false;
 }
 update(initialEffects,initialBpm);
 return {input,output,update,disconnect(){owned.forEach(n=>n.disconnect())}};
}
