import {WARM_MACROS} from './warm-groove.js';
import {harmonicNote,harmonicHz,createLevelBalance} from './harmony.js';
import {createHybridVoice,HYBRID_DEFAULTS,hybridMacros} from './hybrid.js';
import {createTempoTimeline} from './tempo-timeline.js';
import {STUTTER_RATES,inKey,creaturePitch,keyShift} from './musical-grid.js';
import {createSessionRecovery} from './session-recovery.js';
import {createSequenceCapture,createCapturedVoice,capturedSteps,captureWindow} from './sequence-capture.js';
import {bindParameterControls} from './parameter-drag.js';
import {cinematicPreset} from './cinematic-presets.js';
import {createPercussion} from './percussion.js';
import {createStepClock,catchPattern,stepTiming} from './sequencer.js';
import {createSequencerPanel} from './sequencer-panel.js';
import {createChaos} from './chaos.js';
import {createTransform as createResonator} from './transform.js';
import {createTransformPanel as createResonatorPanel} from './transform-panel.js';
import {createGrainCloud} from './grain-cloud.js';
import {createCloudPanel} from './cloud-panel.js';
import {AMBIENCE_WORLDS} from './ambience-worlds.js';
import {createEffectDisplays} from './effect-displays.js';
import {createAmbienceMixer} from './ambience-mixer.js';
import {createMicMix} from './mic-mix.js';
import {createAlienMicrophone} from './microphone.js';
import {createAlienVoice,alienTransmission,alienListen,setAlienRecordingSolo} from './alien-voices.js';
import {calmPreset,validatePreset} from './presets.js';
import {createWavRecorder,recordingFilename} from './recording.js';
import {createSpaceVoice} from './space-voices.js';
import {AMBIENCE_THEMES} from './ambience.js';
import { createChantVoice, loadChantSamples } from './chant.js';
import { createChoirVoice, createRoomImpulse, choralDriftNote } from './choir.js';
import { createDigitalVoice } from './digital-voices.js';
import { createSculpture, SHAPE_NAMES, stepBreath } from './sculptures.js';
import { createStutter } from './stutter.js';
import { createSpaceEffect } from './space.js';
import { VOICE_PROFILES, profilePitch } from './voice-profiles.js';
import { stepDrift, releaseVelocity } from './drift.js';
import { holdParameter, resumeAudio } from './audio-support.js';
'use strict';
const $ = id => document.getElementById(id);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const field=$('field'), stage=$('stage'), grid=$('grid');
const names=['Cinder','Oona','Moss','Ion','Nova','Tide','Halo'];
const colors=['#df8273','#e5bc63','#a3bd85','#83aebf','#8fa9cf','#82c7b7','#d2a0ab'];
const compactPositions=[[.32,.20],[.68,.20],[.15,.50],[.5,.50],[.85,.50],[.32,.80],[.68,.80]];
const widePositions=[[.13,.23],[.38,.23],[.63,.23],[.88,.23],[.25,.72],[.5,.72],[.75,.72]];
const defaults=window.innerWidth>760?widePositions:compactPositions;
const sizes=[1,.98,.98,.98,1,.98,1];
const vowels=['OOO','AHH','EEE','WAH'];
// Parallel resonant filters approximate the spectral peaks of synthetic vowels.
const formants=[
  [350,850,2380,3250],[780,1180,2750,3600],[285,2290,3100,3700],[540,1520,2450,3550]
];
const voiceGains=[1,.69,.3,.12], bandwidths=[110,160,230,320];
const noteNames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
let character='radio',talkEnabled=true,keyRoot=0,stutterRate=12;
let hybridState={...HYBRID_DEFAULTS},freePitch=false,levelBalance;
const harmonyState=(at=ctx?.currentTime||0,resolve=false)=>({root:keyRoot,free:freePitch,beat:tempoTimeline?.beatAt(at)||0,resolve});
const musicalPitch=(note,index=0,at,resolve=false)=>harmonicNote(note,harmonyState(at,resolve),index);
const profile=()=>VOICE_PROFILES[character];
const pitchOf=y=>musicalPitch(profilePitch(y,profile()));
const hzOf=y=>440*2**((pitchOf(y)-69)/12);
const noteOf=y=>{let n=Math.round(pitchOf(y));return noteNames[n%12]+(Math.floor(n/12)-1)};
const vowelAt=x=>vowels[Math.round(clamp(x,0,1)*3)];
const vowelFreq=x=>{let a=clamp(x,0,1)*3,i=Math.min(2,Math.floor(a)),t=a-i;return formants[i].map((v,j)=>v+(formants[i+1][j]-v)*t)};
const voices=defaults.map(([x,y],i)=>({i,x,y,active:false,audio:null,el:null,drag:null}));
let sequenceRandomness=.25,sequenceSwing=0,percussion,fxTarget=0;
let canvasMode='auto',autoGate,sequenceClock,sequencePanel,sequenceGeneration=0,modeTimer;
const sequenceRows=voices.map((v,i)=>({theme:['radio','droid','choir','binary','space','dream','computer'][i],steps:Array.from({length:16},(_,step)=>step===(i*2)%16?.8:0),mute:false,solo:false}));
const rowGenerations=Array(7).fill(0);
let restoredActive=null,recoveryReady=false,restoredCloud=null;const recovery=createSessionRecovery();
let sequenceCaptured=false,modeRevision=0,sequenceCapture,sequenceBus,capturePending=false;
const sequenceVoices=[],autoHistory=[],autoEdges=Array(7).fill(false);
let recorder,recordingUrl,recordingMic=false,micMix,micSolo=false,creatureMonitor;
let mic=null,micPending=false,micGeneration=0,micLevel=0,micLast=0,micShape,micElement,micActive=false,micBody,micExitTimer;
function stopMic(){
 if(recordingMic&&recorder?.state!=='idle')recorder?.stop();
 $('recordSource').hidden=true;$('record').title='Record full mix';$('micInput').hidden=true;
 micGeneration++;micPending=false;mic?.stop();mic=null;micActive=false;micLevel=0;
 if(ctx)alienListen(ctx,false);
 $('micToggle').setAttribute('aria-pressed','false');$('micToggle').title='Enable microphone (headphones recommended)';
 setMicFocus(false);clearTimeout(micExitTimer);
 if(micElement&&!micElement.hidden){
  micBody.drag=null;micBody.vx=micBody.vy=micBody.motion=0;
  stage.classList.add('mic-exit','creatures-returning');
  const generation=micGeneration;
  micExitTimer=setTimeout(()=>{if(generation!==micGeneration)return;micElement.hidden=true;stage.classList.remove('mic-exit','creatures-returning');layout()},reducedMotion.matches?0:400);
 }
}
$('micToggle').addEventListener('click',async()=>{
 if(recorder&&recorder.state!=='idle')await recorder.stop();
 if(mic||micPending){stopMic();return}
 if(!initAudio())return;
 micPending=true;const generation=++micGeneration,session=ctx;
 $('micToggle').title='Waiting for microphone permission; click to cancel';$('micInput').hidden=false;$('micInputStatus').textContent='CONNECTING';
 try{
  await resumeAudio(session);
  const capture=await createAlienMicrophone(session,character,data=>{
   if(generation!==micGeneration)return;
   if(data.ended){stopMic();return}
   micLevel=data.envelope/9;micLast=performance.now();micActive=data.speaking;
   alienListen(session,!hushed&&data.speaking,data.level,data.urgency);
  });
  if(generation!==micGeneration||ctx!==session||document.hidden){capture.stop();return}
  mic=capture;mic.setHarmony?.(harmonyState());micPending=false;
  if(!micMix){micMix=createMicMix(ctx,roomForCharacter(),effects,tempo);micMix.monitor.connect(resonator.input);micMix.monitor.connect(cloudInput);micMix.addRecordingSource(cloud.out)}
  mic.out.connect(micMix.input);micMix.update(effects,tempo,+$('volume').value/100,hushed);$('recordSource').hidden=false;$('record').title='Record mic + effects';
  $('micInput').hidden=false;$('micInputStatus').textContent='INPUT';$('micToggle').setAttribute('aria-pressed','true');$('micToggle').title='Turn microphone off';
  if(!micElement)createMicCreature();
  clearTimeout(micExitTimer);stage.classList.remove('mic-exit','creatures-returning');
  micElement.hidden=false;setMicFocus(true);layout();
  if(!experienceStarted){experienceStarted=true;hushed=false;applyControls();voices.forEach(startVoice)}
  updateStatus();notify('Vocoder on. Your voice shapes the alien sound. Use headphones.');
 }catch(error){if(generation===micGeneration){stopMic();notify(error.name==='NotAllowedError'?'Microphone permission was declined. Enable it in your browser to try again.':error.message||'Microphone unavailable.')}}
});

function physicsBodies(){return mic&&micBody?[...voices,micBody]:voices}
function renderMic(){if(!micBody)return;micElement.style.left=micBody.x*100+'%';micElement.style.top=micBody.y*100+'%'}
function reflowCreatures(){
 const r=grid.getBoundingClientRect(),bodies=physicsBodies(),cols=r.width>r.height*1.25?4:2,rows=Math.ceil(bodies.length/cols);
 bodies.forEach((v,i)=>{v.x=((i%cols)+.5)/cols;v.y=(Math.floor(i/cols)+.5)/rows;v.vx=v.vy=v.motion=0;v.drag=null});needsSeparation=true;
}
function createMicCreature(){
 micElement=document.createElement('button');micElement.type='button';micElement.className='blob mic-creature';micElement.setAttribute('aria-label','Your microphone creature. Drag and throw, or use arrow keys to move.');micElement.innerHTML='<canvas class="sculpture" aria-hidden="true"></canvas><span class="voice-tag">08 · YOU</span>';field.appendChild(micElement);
 micBody={i:7,x:.5,y:.5,active:true,size:80,el:micElement,vx:0,vy:0,motion:0,drag:null};micShape=createSculpture(micElement.querySelector('canvas'),7,'#b54d46');
 micElement.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;ev.preventDefault();micElement.focus();micBody.vx=micBody.vy=micBody.motion=0;micBody.drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ox:micBody.x,oy:micBody.y,samples:[{x:micBody.x,y:micBody.y,t:ev.timeStamp}]};micElement.setPointerCapture(ev.pointerId);micElement.classList.add('dragging')});
 micElement.addEventListener('pointermove',ev=>{const d=micBody.drag;if(!d||d.id!==ev.pointerId)return;const r=grid.getBoundingClientRect(),pad=micBody.collisionRadius;micBody.x=clamp(d.ox+(ev.clientX-d.x)/r.width,pad/r.width,1-pad/r.width);micBody.y=clamp(d.oy+(ev.clientY-d.y)/r.height,pad/r.height,1-pad/r.height);d.samples.push({x:micBody.x,y:micBody.y,t:ev.timeStamp});d.samples=d.samples.filter(p=>ev.timeStamp-p.t<140);renderMic();needsSeparation=true});
 const finish=(ev,cancel=false)=>{const d=micBody.drag;if(!d||d.id!==ev.pointerId)return;micBody.drag=null;if(!cancel){const r=grid.getBoundingClientRect();Object.assign(micBody,releaseVelocity(d.samples,ev.timeStamp,r.width,r.height))}micElement.classList.remove('dragging');needsSeparation=true};
 micElement.addEventListener('pointerup',ev=>finish(ev));micElement.addEventListener('pointercancel',ev=>finish(ev,true));micElement.addEventListener('lostpointercapture',ev=>finish(ev,true));
 micElement.addEventListener('keydown',ev=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;ev.preventDefault();ev.stopPropagation();micBody.x+=ev.key==='ArrowLeft'?-.03:ev.key==='ArrowRight'?.03:0;micBody.y+=ev.key==='ArrowUp'?-.03:ev.key==='ArrowDown'?.03:0;needsSeparation=true;renderMic()});
}

let ambience,ambienceWorld='transmission',ambienceEnabled=false,ambienceAmount=.2,ambiencePitch=0;
let chaos,chaosEnabled=false,chaosAmount=.3;
let resonator,resonatorPanel,resonatorClearTimer;const resonatorSettings={enabled:false,material:'glass',tune:60,decay:.45,mix:.7};
let cloud,cloudPanel,cloudInput,cloudEnabled=false,cloudCaptured=false,cloudTexture=.45,cloudMix=.35,cloudPosition=.5;
let ctx,master,dry,wet,reverb,spaceEffect,analyser,compressor,waves={},rooms={},roomGeneration=0,stutter,toastTimer,resizeQueued=false;
let tempoTimeline;
let tempo=98,stutterEnabled=false,hushed=false,randomEnabled=false,driftEnabled=false,driftSpeed=1,driftTime=0,needsSeparation=false,tempoTimer,experienceStarted=false;
const effects={reverb:{amount:.35,enabled:true},echo:{amount:.25,enabled:false},delay:{amount:.25,enabled:false}};
try{const saved=JSON.parse(localStorage.getItem('vox-effects'));for(const mode of Object.keys(effects)){const item=saved?.[mode];if(item&&typeof item.enabled==='boolean'&&Number.isFinite(item.amount)&&item.amount>=0&&item.amount<=1)effects[mode]={...item}}}catch{}
function saveEffects(){try{localStorage.setItem('vox-effects',JSON.stringify(effects))}catch{}}
const releasing=new Set();
const audioCtor=window.AudioContext||window.webkitAudioContext;
function param(p,value,t=.045){if(!ctx)return;const now=ctx.currentTime;holdParameter(p,now);p.setTargetAtTime(value,now,t)}
function notify(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3100)}
function initAudio(){
  if(ctx?.state==='closed')ctx=undefined;
  if(ctx){if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>notify('Tap again to enable sound.'));return true}
  if(!audioCtor){notify('Web Audio is not supported in this browser. Try Chrome or Safari.');return false}
  try{
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    ctx=new audioCtor({latencyHint:'interactive'});
    ctx.addEventListener('statechange',()=>{$('audioPower').textContent=ctx?.state==='running'?'Restart audio':'Enable audio'});
    master=ctx.createGain();master.gain.value=hushed?0:.40;resonator=createResonator(ctx);resonator.output.connect(master);
    dry=ctx.createGain();dry.gain.value=.82;wet=ctx.createGain();wet.gain.value=.21;
    tempoTimeline=createTempoTimeline(tempo);stutter=createStutter(ctx,tempo,voices.length);stutter.setRate(STUTTER_RATES[stutterRate][1]);sequenceCapture=createSequenceCapture(ctx,stutter.taps);sequenceBus=ctx.createGain();sequenceBus.gain.value=0;sequenceBus.connect(dry);sequenceBus.connect(wet);
    autoGate=ctx.createGain();stutter.output.connect(autoGate);autoGate.connect(dry);autoGate.connect(wet);
    stutter.setEnabled(stutterEnabled);
    stutter.setRandom(randomEnabled);
    reverb=ctx.createConvolver();
    rooms={};reverb.buffer=roomForCharacter();
    spaceEffect=createSpaceEffect(ctx,reverb,effects,tempo);
    creatureMonitor=ctx.createGain();creatureMonitor.connect(resonator.input);
    dry.connect(creatureMonitor);wet.connect(spaceEffect.input);spaceEffect.output.connect(creatureMonitor);
    compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=15;compressor.ratio.value=5;compressor.attack.value=.008;compressor.release.value=.22;
    analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.72;
    ambience=createAmbienceMixer(ctx);ambience.setHarmony(harmonyState());ambience.setWorld(ambienceWorld);ambience.out.connect(creatureMonitor);
    chaos=createChaos(ctx,{getHarmony:()=>harmonyState(undefined,true),getActive:()=>voices.filter(v=>v.active).map(v=>v.i),onChange:()=>voices.forEach(updateVoice)});chaos.out.connect(creatureMonitor);
    cloudInput=ctx.createGain();creatureMonitor.connect(cloudInput);
    cloud=createGrainCloud(ctx,cloudInput,{onState:cloudState});cloud.out.connect(resonator.input);if(restoredCloud){const on=cloudEnabled;cloud.restore(restoredCloud);cloudEnabled=on;restoredCloud=null;}
    levelBalance?.stop();levelBalance=createLevelBalance(ctx);master.connect(levelBalance.input);levelBalance.output.connect(compressor);compressor.connect(analyser);analyser.connect(ctx.destination);
    for(const [key,p] of Object.entries(VOICE_PROFILES)){
      if(p.hybrid||p.engine||p.choral||p.sampled||p.tone||p.alien)continue;
      const real=new Float32Array(65),imag=new Float32Array(65);
      for(let i=1;i<imag.length;i++)imag[i]=(i%2===0?.82:1)/Math.pow(i,p.harmonicPower);
      waves[key]=ctx.createPeriodicWave(real,imag);
    }
    applyControls();ctx.resume().catch(()=>notify('Tap again to enable sound.'));return true;
  }catch(err){notify('Unable to start audio. Try reloading in Chrome or Safari.');console.error(err);return false}
}
function roomForCharacter(){
  const key=(profile().choral||profile().sampled)?'cathedral':'room';
  return rooms[key]??=(createRoomImpulse(ctx,Boolean(profile().choral||profile().sampled)));
}
function makeVoice(v,bank){
  const profile=()=>VOICE_PROFILES[v.theme||character],hzOf=y=>440*2**((musicalPitch(profilePitch(y,profile()),v.i)-69)/12);

  if(profile().hybrid){v.audio=createHybridVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,macros:hybridState,warm:profile().warm,tune:hz=>freePitch?hz:440*2**((musicalPitch(69+12*Math.log2(hz/440)-keyShift(0,keyRoot),v.i)-69)/12),sequence:!!v.sequence,beatAt:at=>tempoTimeline.beatAt(at),bpmAt:at=>tempoTimeline.bpmAt(at)});v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return}
  if(profile().alien){v.audio=createAlienVoice(ctx,profile().alien,v.i,{hz:hzOf(v.y),x:v.x,getHarmony:()=>harmonyState(undefined,true)});v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return}
  if(profile().tone){v.audio=createSpaceVoice(ctx,profile().tone,v.i,{hz:hzOf(v.y),x:v.x});v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return}

  if(profile().sampled){
    v.audio=bank?createChantVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,tempo,talk:v.sequence?false:talkEnabled},bank):createChoirVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,y:v.y,formants:vowelFreq(v.x),sustain:Boolean(v.sequence)});
    v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return;
  }
  if(profile().choral){
    v.audio=createChoirVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,y:v.y,formants:vowelFreq(v.x),sustain:Boolean(v.sequence)});
    v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return;
  }
  if(profile().engine){
    v.audio=createDigitalVoice(ctx,profile().engine,v.i,{hz:hzOf(v.y),x:v.x,talk:v.sequence?false:talkEnabled,getHarmony:()=>harmonyState(undefined,true)});
    v.audio.panner.connect(v.destination||stutter.inputs[v.i]);rebalance();return;
  }
  const source=ctx.createOscillator(),layer=ctx.createOscillator(),layerGain=ctx.createGain(),sum=ctx.createGain(),out=ctx.createGain(),panner=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  source.setPeriodicWave(waves[v.theme||character]);layer.setPeriodicWave(waves[v.theme||character]);
  source.frequency.value=layer.frequency.value=hzOf(v.y);source.detune.value=-3;layer.detune.value=4;
  layerGain.gain.value=.38;source.connect(sum);layer.connect(layerGain);layerGain.connect(sum);
  const resonators=voiceGains.map((g,i)=>{
    const filter=ctx.createBiquadFilter(),amp=ctx.createGain();filter.type='bandpass';
    filter.frequency.value=vowelFreq(v.x)[i];filter.Q.value=filter.frequency.value/bandwidths[i];amp.gain.value=g;
    sum.connect(filter);filter.connect(amp);amp.connect(out);return filter;
  });
  // Fundamental adds body at the high end of the field.
  const fundamental=ctx.createOscillator(),fg=ctx.createGain();fundamental.type='sine';fundamental.frequency.value=hzOf(v.y);fg.gain.value=.18;fundamental.connect(fg);fg.connect(out);
  const lfo=ctx.createOscillator(),vib=ctx.createGain();lfo.frequency.value=4.6+v.i*.34;vib.gain.value=8+v.i*1.4;lfo.connect(vib);vib.connect(source.detune);vib.connect(layer.detune);vib.connect(fundamental.detune);
  const ring=ctx.createGain(),ringOsc=ctx.createOscillator(),ringDepth=ctx.createGain();
  ring.gain.value=1-profile().ringDepth;ringDepth.gain.value=profile().ringDepth;
  ringOsc.connect(ringDepth);ringDepth.connect(ring.gain);ringOsc.start();
  out.gain.value=0;out.connect(ring);ring.connect(panner);panner.connect(v.destination||stutter.inputs[v.i]);
  if(panner.pan)panner.pan.value=(v.x-.5)*.74;
  source.start();layer.start();fundamental.start();lfo.start();
  v.audio={source,layer,fundamental,lfo,vib,layerGain,sum,out,panner,resonators,fg,ring,ringOsc,ringDepth,schedulePitch(hz,at){[source,layer,fundamental].forEach(o=>o.frequency.setValueAtTime(hz,at));ringOsc.frequency.setValueAtTime(hz*profile().ringRatio,at)}};
  rebalance();updateVoice(v);
}
function rebalance(){const n=voices.filter(v=>v.active).length;const gain=.43*(profile().level||1)/Math.sqrt(Math.max(1,randomEnabled&&stutterEnabled?1:n));voices.forEach(v=>{if(v.active&&v.audio)param(v.audio.out.gain,gain,profile().attack)})}
function updateVoice(v){
  if(!v.audio||!v.active)return;
  const mutation=chaos?.mutation(v.i)||{semitones:0,vowel:0},x=clamp(v.x+mutation.vowel,0,1);
  const a=v.audio,p=VOICE_PROFILES[v.theme||character];let baseHz=440*2**((musicalPitch(profilePitch(v.y,p),v.i,undefined,driftEnabled)-69)/12);
  if(p.choral&&driftEnabled&&!v.drag){v.choirNote=choralDriftNote(pitchOf(v.y),v.choirNote);baseHz=440*2**((musicalPitch(v.choirNote-keyShift(0,keyRoot),v.i)-69)/12)}else v.choirNote=undefined;
  const hz=mutation.semitones?440*2**((musicalPitch(69+12*Math.log2(baseHz/440)-keyShift(0,keyRoot)+mutation.semitones,v.i,undefined,true)-69)/12):baseHz;
  if(a.hybrid){a.update({hz,x});return}
  if(a.alien){a.update({hz,x});return}
  if(a.spaceVoice){a.update({hz,x});return}
  if(a.chant){a.update({hz,x,tempo,talk:talkEnabled});return}
  if(a.choir){a.update({hz,x,y:v.y,formants:vowelFreq(x)});return}
  if(a.digital){a.update({hz,x,talk:v.sequence?false:talkEnabled});return}
  const fs=vowelFreq(x).map(f=>f*p.formantScale);
  [a.source,a.layer,a.fundamental].forEach(o=>param(o.frequency,hz,Math.max(p.glide,driftEnabled?.35:0)));
  param(a.source.detune,-p.detune,.2);param(a.layer.detune,p.detune,.2);param(a.layerGain.gain,p.layer,.2);
  a.resonators.forEach((f,i)=>{param(f.frequency,fs[i],Math.max(p.glide,driftEnabled?.35:0));param(f.Q,fs[i]/(bandwidths[i]*p.bandwidth),p.glide)});
  param(a.lfo.frequency,p.vibratoRate+v.i*.07,.3);param(a.vib.gain,p.vibratoDepth,.3);
  param(a.ring.gain,1-p.ringDepth,.2);param(a.ringDepth.gain,p.ringDepth,.2);param(a.ringOsc.frequency,hz*p.ringRatio,.15);
  if(a.panner.pan)param(a.panner.pan,(v.x-.5)*.74,p.glide);
}
function stopVoice(v, immediate=false,release=profile().release){
  v.startToken=(v.startToken||0)+1;v.starting=false;v.active=false;const a=v.audio;v.audio=null;
  if(a&&ctx){const tail=immediate?.06:release*5;param(a.out.gain,0,immediate?.007:release);const at=ctx.currentTime+tail;releasing.add(a);
    if(a.stop)a.stop(at);else [a.source,a.layer,a.fundamental,a.lfo,a.ringOsc].forEach(o=>{try{o.stop(at)}catch{}});
    setTimeout(()=>{releasing.delete(a);if(a.disconnect)a.disconnect();else Object.values(a).flat().forEach(n=>{try{n.disconnect()}catch{}})},(tail+.05)*1000);
  }
  renderVoice(v);rebalance();updateStatus();
}
async function startVoice(v){
  if(v.active||v.starting||!initAudio())return;
  const session=ctx,token=v.startToken=(v.startToken||0)+1;v.starting=true;
  try{
    await resumeAudio(session);
    if(ctx!==session||token!==v.startToken||document.hidden)return;
    let bank;
    if(profile().sampled){
      $('instruction').textContent='Loading chant voices…';
      try{bank=await loadChantSamples(session,new URL('samples/',document.baseURI))}catch{notify('CHANT recordings unavailable. Using the local choir synth.')}
    }
    if(ctx!==session||token!==v.startToken||document.hidden)return;
    v.active=true;needsSeparation=true;makeVoice(v,bank);renderVoice(v);updateStatus();$('instruction').textContent='Drag or throw a shape';
    $('audioPower').textContent='Restart audio';
  }catch(e){v.active=false;v.audio=null;renderVoice(v);updateStatus();notify('Open Help and restart audio, then tap a shape.');console.error(e)}
  finally{if(token===v.startToken)v.starting=false}
}
$('audioPower').addEventListener('click',async()=>{
  stopMic();
  await recorder?.stop();recorder=undefined;
  const selected=voices.filter(v=>v.active);stopAll();
  chaos?.stop();chaos=undefined;clearTimeout(resonatorClearTimer);resonator?.stop();resonator=undefined;cloud?.stop();cloud=undefined;cloudInput?.disconnect();cloudEnabled=cloudCaptured=false;cloudPanel?.state({enabled:false,captured:false});ambience?.stop();ambience=undefined;sequenceCapture?.stop();sequenceCapture=undefined;sequenceClock?.stop();sequenceClock=undefined;sequenceVoices.forEach((_,i)=>disposeSequenceVoice(i));percussion?.dispose();levelBalance?.stop();levelBalance=undefined;const previous=ctx;ctx=undefined;micMix?.stop();micMix=undefined;previous?.close().catch(()=>{});
  if(initAudio())resumeAudio(ctx).then(()=>{selected.forEach(startVoice);$('audioPower').textContent='Restart audio'}).catch(()=>notify('Audio is paused. Open Help and restart audio.'));
});
function toggle(v){if(v.starting){v.startToken++;v.starting=false;return}v.active?stopVoice(v):startVoice(v)}
function stopAll(){percussion?.stop();sequenceClock?.stop();silenceSequence();voices.forEach(v=>{v.startToken=(v.startToken||0)+1;v.starting=false;if(v.active)stopVoice(v,true)});if(ctx)releasing.forEach(a=>{param(a.out.gain,0,.007);if(a.stop)a.stop(ctx.currentTime+.06);else [a.source,a.layer,a.fundamental,a.lfo,a.ringOsc].forEach(o=>{try{o.stop(ctx.currentTime+.06)}catch{}})});updateStatus()}
function toggleHush(){
  if(canvasMode==='seq'){
   if(!initAudio())return;
   const starting=!experienceStarted;experienceStarted=true;hushed=starting?false:!hushed;
   if(starting){Object.values(effects).forEach(e=>e.enabled=true);ambienceEnabled=true}
   if(hushed){sequenceClock?.stop();silenceSequence();}else resumeAudio(ctx).then(()=>prepareSequence()).then(()=>{if(canvasMode==='seq'&&!hushed){autoGate.gain.setValueAtTime(0,ctx.currentTime);sequenceBus.gain.setValueAtTime(1,ctx.currentTime);sequenceClock.start(percussion?.nextBar(ctx.currentTime+.06)??ctx.currentTime+.06)}}).catch(()=>notify('Unable to start sequencer. Try restarting audio.'));
   applyControls();updateStatus();return;
  }

  if(!experienceStarted){
    experienceStarted=true;hushed=false;ambienceEnabled=true;
    if(!stutterEnabled)$('stutterToggle').click();
    if(!randomEnabled)$('randomToggle').click();
    if(!driftEnabled)$('driftToggle').click();
    Object.values(effects).forEach(effect=>effect.enabled=true);saveEffects();
    applyControls();voices.forEach(startVoice);updateStatus();return;
  }
  hushed=!hushed;if(hushed&&ctx)alienListen(ctx,false);applyControls();voices.forEach(renderVoice);updateStatus();
  if(!hushed&&canvasMode==='auto'&&!voices.some(v=>v.active)){const selected=restoredActive;restoredActive=null;voices.forEach((v,i)=>{if(!selected||selected[i])startVoice(v)})}
  if(!hushed&&ctx&&voices.some(v=>v.active))resumeAudio(ctx).catch(()=>notify('Open Help and restart audio to resume sound.'));
}
function updateStatus(){percussion?.sync();
  const active=voices.filter(v=>v.active);if(stutter)stutter.setActiveVoices(active.map(v=>v.i));
  const n=active.length;$('count').textContent=n+' / '+voices.length;$('activity').textContent=hushed?'Paused':n?'Playing':'Ready';
  $('hushLabel').textContent=!experienceStarted||hushed?'Play':'Pause';
  $('hush').setAttribute('aria-label',!experienceStarted?'Play all voices':hushed?'Resume audio':'Pause audio');$('hush').dataset.muted=String(hushed);
  $('transportIcon').innerHTML=!experienceStarted||hushed?'<path d="M8 5l11 7-11 7z"/>':'<path d="M8 5h2v14H8zM14 5h2v14h-2z"/>';
  refreshPanelSummaries();
  $('status').classList.toggle('singing',n>0&&!hushed);
  if(n===0)$('instruction').textContent='Tap a shape';
}
function currentEffects(){return fxTarget?percussion?.getEffects(fxTarget)||effects:effects}
function commitEffectTarget(){if(fxTarget)percussion.updateEffects(fxTarget);else saveEffects();applyControls()}
function selectFxTarget(index){
 fxTarget=index;$('fxTarget').value=String(index);
 document.querySelectorAll('.rack-slot').forEach(slot=>slot.hidden=Boolean(index)&&!['reverb','echo','delay'].includes(slot.dataset.module));
 const active=document.querySelector('.rack-slot.active');if(!active||active.hidden)openRackModule('reverb');
 applyControls();
}
$('fxTarget').addEventListener('change',e=>selectFxTarget(+e.target.value));
function applyControls(){
  syncTransportTempo();
  $('ambienceToggle').textContent=ambienceEnabled?'On':'Off';$('ambienceToggle').setAttribute('aria-pressed',String(ambienceEnabled));
  $('ambienceValue').textContent=Math.round(ambienceAmount*100)+'%';$('ambienceAmount').value=Math.round(ambienceAmount*100);
  $('ambienceAmount').setAttribute('aria-valuetext',Math.round(ambienceAmount*100)+' percent, '+(ambienceWorld==='transmission'?AMBIENCE_WORLDS[character].name:AMBIENCE_THEMES[character].color+' noise'));
  ambience?.update(character,ambienceEnabled&&!micSolo&&!hushed,ambienceAmount);$('ambienceWorld').textContent=ambienceWorld==='transmission'?AMBIENCE_WORLDS[character].name:'Soft noise';

  $('ambiencePitch').value=ambiencePitch;$('ambiencePitchValue').textContent=(ambiencePitch>0?'+':'')+ambiencePitch+' st';$('ambiencePitch').setAttribute('aria-valuetext',ambiencePitch+' semitones');ambience?.setPitch(ambiencePitch);
  const vol=+$('volume').value/100;
  $('volumeValue').textContent=Math.round(vol*100)+'%';
  $('volume').style.background='linear-gradient(to right,#d8ac58 '+vol*100+'%,#53647e '+vol*100+'%)';
  for(const [mode,effect] of Object.entries(currentEffects())){
    const value=Math.round(effect.amount*100),slider=$(mode+'Amount'),button=$(mode+'Toggle');
    slider.value=value;slider.style.background='linear-gradient(to right,#d8ac58 '+value+'%,#53647e '+value+'%)';
    $(mode+'Value').textContent=value+'%';button.textContent=effect.enabled?'On':'Off';button.setAttribute('aria-pressed',String(effect.enabled));
  }
  if(ctx&&master){param(master.gain,hushed?0:vol);param(dry.gain,.85);param(wet.gain,.78);spaceEffect.update(effects,tempo)}
  micMix?.update(effects,tempo,vol,hushed);updateCloud();updateResonator();updateChaos();
  refreshPanelSummaries();
}
function updateChaos(){chaos?.update(chaosEnabled&&!hushed&&!micSolo&&!document.hidden,chaosAmount,character);$('chaosToggle').setAttribute('aria-pressed',String(chaosEnabled));$('chaosToggle').textContent=chaosEnabled?'On':'Off';$('chaosValue').textContent=Math.round(chaosAmount*100)+'%';document.querySelector('[data-module=chaos]').dataset.enabled=String(chaosEnabled)}
$('chaosToggle').addEventListener('click',()=>{chaosEnabled=!chaosEnabled;updateChaos()});
$('chaosAmount').addEventListener('input',()=>{chaosAmount=+$('chaosAmount').value/100;chaosEnabled=true;updateChaos()});
function updateResonator(){resonator?.update(resonatorSettings);micMix?.updateResonator({...resonatorSettings,enabled:resonatorSettings.enabled&&micSolo});resonatorPanel?.state(resonatorSettings.enabled)}
function updateCloud(){micMix?.setExtraRecordingEnabled(micSolo&&cloudCaptured);cloud?.update(cloudEnabled&&!hushed&&!document.hidden,cloudMix,cloudTexture,cloudPosition);cloudPanel?.state({enabled:cloudEnabled,captured:cloudCaptured})}
function cloudState(state){
 if(state.error){cloudPanel?.state({enabled:cloudEnabled,captured:cloudCaptured,status:'Try again'});notify(state.error);return}
 if(state.capturing){cloudPanel?.state({enabled:cloudEnabled,captured:cloudCaptured,status:'Capturing…'});return}
 if(state.cleared){cloudEnabled=cloudCaptured=false;micMix?.setExtraRecordingEnabled(false);cloudPanel?.state({enabled:false,captured:false});return}
 if(state.captured){cloudEnabled=cloudCaptured=true;cloudPanel?.state({enabled:true,values:state.peaks,status:state.duration.toFixed(1)+'s frozen'});updateCloud();refreshPanelSummaries()}
}
async function captureCloud(){
 if(hushed){notify('Press Play before capturing.');return}if(!initAudio())return;
 try{await resumeAudio(ctx);await cloud.capture()}catch{notify('Capture unavailable. Restart audio to try again.')}
}
$('volume').addEventListener('input',applyControls);
$('ambiencePitch').addEventListener('input',()=>{ambiencePitch=+$('ambiencePitch').value;applyControls()});
$('ambienceToggle').addEventListener('click',()=>{ambienceEnabled=!ambienceEnabled;initAudio();applyControls()});
$('ambienceAmount').addEventListener('input',()=>{ambienceAmount=+$('ambienceAmount').value/100;ambienceEnabled=true;initAudio();applyControls()});
for(const mode of Object.keys(effects)){
  $(mode+'Toggle').addEventListener('click',()=>{const settings=currentEffects();settings[mode].enabled=!settings[mode].enabled;commitEffectTarget()});
  $(mode+'Amount').addEventListener('input',()=>{const settings=currentEffects();settings[mode].amount=+$(mode+'Amount').value/100;settings[mode].enabled=true;commitEffectTarget()});
}
function setAmbienceWorld(world){
 if(ambienceWorld===world)return;ambienceWorld=world;
 ambience?.setWorld(world);
}
function setCharacter(next){
  if(!VOICE_PROFILES[next]||next===character)return;
  const active=voices.filter(v=>v.active||v.starting);active.forEach(v=>stopVoice(v,false,.12));
  character=next;setAmbienceWorld('transmission');mic?.setCharacter(character);mic?.setHarmony?.(harmonyState());micMix?.setImpulse(roomForCharacter());applyControls();refreshSoundPicker();$('articulation').hidden=!(profile().engine||profile().sampled);
  if(ctx&&reverb){const generation=++roomGeneration,session=ctx;param(wet.gain,0,.018);setTimeout(()=>{if(ctx!==session||generation!==roomGeneration)return;reverb.buffer=roomForCharacter();param(wet.gain,.78,.12)},65)}
  voices.forEach(renderVoice);active.forEach(startVoice);
  document.querySelectorAll('.pitch-labels span').forEach((e,i)=>e.textContent=noteOf(i/4));
}

$('articulation').addEventListener('click',()=>{
  talkEnabled=!talkEnabled;$('articulation').textContent=talkEnabled?'Phrases':'Sustain';
  $('articulation').setAttribute('aria-pressed',String(talkEnabled));voices.forEach(updateVoice);
});
$('driftToggle').addEventListener('click',()=>{
  driftEnabled=!driftEnabled;$('driftToggle').textContent=driftEnabled?'On':'Off';
  $('driftToggle').setAttribute('aria-pressed',String(driftEnabled));
  voices.forEach(v=>{v.vx=0;v.vy=0});refreshPanelSummaries();
});
$('driftRate').addEventListener('input',()=>{driftSpeed=+$('driftRate').value/100;refreshPanelSummaries()});
function syncTransportTempo(){const input=$('transportTempo');if(input){input.value=tempo;input.setAttribute('aria-valuenow',String(tempo));input.setAttribute('aria-valuetext',tempo+' BPM')}}
function commitTempo(){clearTimeout(tempoTimer);syncTransportTempo();$('seqTempo').value=tempo;percussion?.sync();syncStutterRate();micMix?.update(effects,tempo,+$('volume').value/100,hushed);if(stutter){const change=tempoTimeline.set(tempo,ctx.currentTime);stutter.setTempo(tempo,change.time,change.beat)}if(spaceEffect)spaceEffect.update(effects,tempo);voices.forEach(updateVoice)}
function syncStutterRate(){const rate=STUTTER_RATES[stutterRate];$('tempo').value=stutterRate;$('tempoValue').textContent=rate[0];$('tempo').setAttribute('aria-valuetext',rate[0]);$('tempo').dataset.bpm=tempo;$('tempo').dataset.beats=rate[1];$('tempo').closest('.dial').style.setProperty('--value',stutterRate/(STUTTER_RATES.length-1));}
$('tempo').addEventListener('input',()=>{stutterRate=clamp(Math.round(+$('tempo').value),0,STUTTER_RATES.length-1);syncStutterRate();stutter?.setRate(STUTTER_RATES[stutterRate][1])});
$('stutterToggle').addEventListener('click',()=>{
  stutterEnabled=!stutterEnabled;
  $('stutterToggle').textContent=stutterEnabled?'On':'Off';
  $('stutterToggle').setAttribute('aria-pressed',String(stutterEnabled));
  if(stutter)stutter.setEnabled(stutterEnabled);
  $('randomToggle').disabled=!stutterEnabled;
  $('randomToggle').title=stutterEnabled?'Stagger active voices on the shared rhythm':'Enable Stutter to stagger active voices';
  rebalance();refreshPanelSummaries();
});
$('randomToggle').addEventListener('click',()=>{
  randomEnabled=!randomEnabled;
  $('randomToggle').textContent=randomEnabled?'On':'Off';
  $('randomToggle').setAttribute('aria-pressed',String(randomEnabled));
  if(stutter)stutter.setRandom(randomEnabled);
  rebalance();refreshPanelSummaries();
});
bindParameterControls(document);
function refreshPanelSummaries(){
  document.querySelectorAll('.dial-input').forEach(input=>input.closest('.dial').style.setProperty('--value',(+input.value-+input.min)/(+input.max-+input.min)));
  $('driftValue').textContent=Math.round(driftSpeed*100)+'%';
  for(const [key,enabled] of Object.entries({...Object.fromEntries(Object.entries(currentEffects()).map(([k,v])=>[k,v.enabled])),ambience:ambienceEnabled,drift:driftEnabled,stutter:stutterEnabled})){const slot=document.querySelector('[data-module="'+key+'"]');if(slot)slot.dataset.enabled=String(enabled)}
}
let rackMotion=[];
function openRackModule(key){
  const slots=[...document.querySelectorAll('.rack-slot')];
  const widths=slots.map(slot=>slot.getBoundingClientRect().width);
  rackMotion.forEach(animation=>animation.cancel());rackMotion=[];
  const closing=slots.filter(slot=>slot.classList.contains('active')&&slot.dataset.module!==key);
  slots.forEach(slot=>{
    const active=slot.dataset.module===key,body=slot.querySelector('.rack-body');
    slot.classList.toggle('active',active);slot.querySelector('.rack-tab').setAttribute('aria-expanded',String(active));
    body.hidden=!active;body.inert=!active;
  });
  if(!reducedMotion.matches){
    const targets=slots.map(slot=>slot.getBoundingClientRect().width);
    slots.forEach((slot,i)=>{
      const body=slot.querySelector('.rack-body'),active=slot.classList.contains('active');
      const animation=slot.animate([
        {flex:`0 0 ${widths[i]}px`,minWidth:'0px',maxWidth:'none'},
        {flex:`0 0 ${targets[i]}px`,minWidth:'0px',maxWidth:'none'}
      ],{duration:200,easing:'cubic-bezier(.22,.75,.25,1)'});
      rackMotion.push(animation);
      if(active){rackMotion.push(body.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,delay:40,fill:'backwards',easing:'ease-out'}))}
      else if(closing.includes(slot)){
        body.hidden=false;
        const fade=body.animate([{opacity:1},{opacity:0}],{duration:90,fill:'forwards'});
        fade.onfinish=()=>{body.hidden=true;fade.cancel()};rackMotion.push(fade);
      }
    });
  }
  const active=document.querySelector('.rack-slot.active');
  if(active)requestAnimationFrame(()=>active.scrollIntoView({block:'nearest',inline:'nearest',behavior:reducedMotion.matches?'auto':'smooth'}));
}
const rackRail=document.querySelector('.rack-rail');
new ResizeObserver(()=>{const active=rackRail.querySelector('.rack-slot.active');if(active){const a=active.getBoundingClientRect(),r=rackRail.getBoundingClientRect();if(a.left<r.left||a.right>r.right)rackRail.scrollLeft+=a.left-r.left-12}}).observe(rackRail);
document.querySelectorAll('.rack-tab').forEach(tab=>tab.addEventListener('click',()=>openRackModule(tab.closest('.rack-slot').classList.contains('active')?null:tab.closest('.rack-slot').dataset.module)));
function cycleSound(direction){const keys=Object.keys(VOICE_PROFILES),index=keys.indexOf(character);setCharacter(keys[(index+direction+keys.length)%keys.length]);if(!$('soundMenu').hidden)document.querySelector('.sound-option[data-sound="'+character+'"]').focus()}
function syncHybridPanel(){
 $('hybridMacros').hidden=canvasMode==='auto'?!profile().hybrid:!sequenceRows.some(r=>VOICE_PROFILES[r.theme]?.hybrid&&!r.capture);
 for(const key of Object.keys(HYBRID_DEFAULTS)){const input=$('hybrid'+key),value=Math.round(hybridState[key]*100);input.value=value;input.closest('.dial').style.setProperty('--value',value/100);input.setAttribute('aria-valuetext',value+' percent');$('hybrid'+key+'Value').textContent=value+'%'}
}
for(const key of Object.keys(HYBRID_DEFAULTS)){
 const input=$('hybrid'+key);
 input.addEventListener('input',()=>{hybridState[key]=+input.value/100;syncHybridPanel();[...voices,...sequenceVoices].forEach(v=>v?.audio?.setMacros?.(hybridState))});
 input.addEventListener('dblclick',()=>{input.value=HYBRID_DEFAULTS[key]*100;input.dispatchEvent(new Event('input',{bubbles:true}))});
}
function refreshSoundPicker(){
  syncHybridPanel();
  const keys=Object.keys(VOICE_PROFILES);$('soundName').textContent=VOICE_PROFILES[character].label.replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase());$('soundIndex').textContent=String(keys.indexOf(character)+1).padStart(2,'0')+' / '+keys.length;
  document.querySelectorAll('.sound-option').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sound===character)));
}
function closeSoundPicker(restore=false){$('soundMenu').hidden=true;$('soundPicker').setAttribute('aria-expanded','false');if(restore)$('soundPicker').focus()}
$('soundPicker').addEventListener('click',()=>{const open=$('soundMenu').hidden;$('soundMenu').hidden=!open;$('soundPicker').setAttribute('aria-expanded',String(open));if(open)document.querySelector('.sound-option[data-sound="'+character+'"]').focus()});
document.querySelectorAll('.sound-option').forEach(button=>button.addEventListener('click',()=>{setCharacter(button.dataset.sound);closeSoundPicker(true)}));
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.sound-module'))closeSoundPicker()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('soundMenu').hidden){event.preventDefault();closeSoundPicker(true)}});
refreshSoundPicker();
function applyPreset(value,message){
  if(canvasMode==='seq')switchCanvas('auto',true);
  const preset=validatePreset(value);chaosEnabled=false;cloudEnabled=false;resonatorSettings.enabled=false;
  voices.forEach(v=>stopVoice(v,false,.2));experienceStarted=true;
  if(preset.character==='warm'){hybridState={...WARM_MACROS};keyRoot=2;$('sharedKey').value='2';freePitch=false;$('freePitch').setAttribute('aria-checked','false')}
  setCharacter(preset.character);setAmbienceWorld('noise');talkEnabled=preset.talk;
  $('articulation').textContent=talkEnabled?'Phrases':'Sustain';$('articulation').setAttribute('aria-pressed',String(talkEnabled));
  $('volume').value=Math.round(preset.volume*100);tempo=preset.tempo;syncStutterRate();
  stutterEnabled=preset.stutter;randomEnabled=preset.random;driftEnabled=preset.drift;driftSpeed=preset.driftSpeed;driftTime=0;
  for(const [id,enabled,label] of [['stutterToggle',stutterEnabled,'STUTTER'],['randomToggle',randomEnabled,'RANDOM'],['driftToggle',driftEnabled,'DRIFT']]){
    $(id).textContent=enabled?'On':'Off';$(id).setAttribute('aria-pressed',String(enabled));
  }
  $('randomToggle').disabled=!stutterEnabled;$('randomToggle').title=stutterEnabled?'Stagger active voices on the shared rhythm':'Enable Stutter to stagger active voices';$('driftRate').value=Math.round(driftSpeed*100);
  for(const mode of Object.keys(effects))Object.assign(effects[mode],preset.effects[mode]);saveEffects();
  ambiencePitch=0;ambienceEnabled=preset.ambience.enabled;ambienceAmount=preset.ambience.amount;
  voices.forEach((v,i)=>{const p=preset.voices[i];v.x=p.x;v.y=p.y;v.vx=v.vy=v.motion=0;v.drag=null;v.el.classList.remove('dragging')});needsSeparation=true;
  if(initAudio()){stutter.setEnabled(stutterEnabled);stutter.setRandom(randomEnabled);commitTempo();applyControls();layout();preset.voices.forEach((v,i)=>{if(v.active)startVoice(voices[i])})}
  updateStatus();notify(message|| (hushed?'Calm loaded. Press Play to listen.':'Calm: Dream, slow Drift and quiet pink ambience.'));
}
$('calm').addEventListener('click',()=>applyPreset(calmPreset('dream')));
let cinematicLoad=0;
$('cinematicScene').addEventListener('change',async event=>{
 const key=event.target.value;if(!key)return;const token=++cinematicLoad,scene=cinematicPreset(key);event.target.value='';
 percussion?.stop();applyPreset(scene.preset,scene.label+' loaded');setAmbienceWorld(key==='warm'?'noise':'transmission');
 sequenceCaptured=true;scene.creatureRows.forEach((row,i)=>{delete sequenceRows[i].capture;disposeSequenceVoice(i);Object.assign(sequenceRows[i],row)});sequenceRandomness=.55;sequenceSwing=.1;sequencePanel.setSwing(sequenceSwing);$('seqRandomness').value=55;$('seqRandomValue').textContent='55%';$('seqRandomness').closest('.dial').style.setProperty('--value',.55);sequencePanel.refresh();
 if(scene.mode==='seq')await switchCanvas('seq',true);
 if(token!==cinematicLoad)return;
 percussion.loadScene({...scene.percussion,effects:scene.preset.effects});applyControls();
});

function recordTime(seconds){const total=Math.floor(seconds);$('recordTime').textContent=String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')}
function setMicFocus(active){
 if(micSolo===active)return;
 if(active&&canvasMode==='seq')switchCanvas('auto',true);
 micSolo=active;percussion?.sync();updateChaos();cloud?.clear();resonator?.clear();micMix?.clearResonator();clearTimeout(resonatorClearTimer);updateResonator();if(active)resonatorClearTimer=setTimeout(()=>{resonator?.clear();updateResonator()},210);stage.classList.toggle('mic-focus',active);ambience?.update(character,ambienceEnabled&&!active&&!hushed,ambienceAmount);
 if(ctx){setAlienRecordingSolo(ctx,active);if(creatureMonitor){holdParameter(creatureMonitor.gain,ctx.currentTime);creatureMonitor.gain.linearRampToValueAtTime(active?0:1,ctx.currentTime+.18)}}
 if(active&&micShape&&micElement&&!micElement.hidden)micShape.resize(micElement.offsetWidth);
 if(!active)needsSeparation=true;
}
function getRecorder(){
  recordingMic=Boolean(mic&&micMix);
  return recorder=createWavRecorder(ctx,recordingMic?micMix.recordSource:compressor,{
    onState(state){const active=state!=='idle';$('record').textContent='';$('record').title=state==='starting'?'Starting recording':state==='stopping'?'Saving WAV':active?'Stop and save WAV':mic?'Record mic + effects':'Record full mix';$('record').setAttribute('aria-pressed',String(active));$('record').setAttribute('aria-label',active?'Stop and save recording':'Record audio');$('record').disabled=state==='stopping'},
    onTime:recordTime,
    onComplete(file,name){
      if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=URL.createObjectURL(file);const link=$('recordDownload');link.href=recordingUrl;link.download=name;link.hidden=false;link.textContent='Download WAV';link.click();link.title=name;notify('WAV ready. Use Download WAV to save it again.');
    },
    onError(error){notify(error.message||'Unable to record audio. Try again.')},
  });
}
$('record').addEventListener('click',async()=>{
  if(recorder&&recorder.state!=='idle'){await recorder.stop();return}
  if(!initAudio())return;
  try{await resumeAudio(ctx);recordTime(0);await getRecorder().start(recordingFilename((canvasMode==='seq'?'sequence':character)+(recordingMic?'-mic':''),tempo))}catch{notify('Open Help and enable audio before recording.')}
});
function bounds(v){const rect=grid.getBoundingClientRect(),size=v.el?.offsetWidth||50,padX=clamp((size*(v.active?.67:.52)+2)/rect.width,.02,.47),padY=clamp((size*(v.active?.65:.5)+10)/rect.height,.02,.47);return {rect,padX,padY}}
function constrain(v){const {padX,padY}=bounds(v);v.x=clamp(v.x,padX,1-padX);v.y=clamp(v.y,padY,1-padY)}
function renderVoice(v){
  const e=v.el;e.style.left=(v.x*100)+'%';e.style.top=(v.y*100)+'%';
  e.classList.toggle('singing',v.active);e.setAttribute('aria-pressed',String(v.active));
  e.setAttribute('aria-label',names[v.i]+' '+SHAPE_NAMES[v.i]+' voice '+(v.i+1)+', '+noteOf(v.y)+', '+vowelAt(v.x)+', '+(v.active?(hushed?'selected, muted':'singing'):'silent')+'. Press to toggle; up/down change pitch; left/right change sound.');
  e.querySelector('.note').textContent=noteOf(v.y);e.querySelector('.vowel').textContent=vowelAt(v.x);
}
function setPosition(v,x,y){needsSeparation=true;v.x=x;v.y=y;constrain(v);renderVoice(v);updateVoice(v)}
function createVoice(v){
  const e=document.createElement('button');e.type='button';e.className='blob';
  e.style.setProperty('--skin',colors[v.i]);
  e.innerHTML='<canvas class="sculpture" aria-hidden="true"></canvas><span class="voice-tag" aria-hidden="true"><i class="dot"></i><span>'+String(v.i+1).padStart(2,'0')+'</span><span>·</span><span class="note"></span><span class="vowel"></span></span>';
  v.sculpture=createSculpture(e.querySelector('canvas'),v.i,colors[v.i]);
  e.addEventListener('pointerenter',()=>v.hover=true);e.addEventListener('pointerleave',()=>v.hover=false);
  e.addEventListener('pointerdown',ev=>{if(ev.button!==0||v.drag)return;ev.preventDefault();initAudio();v.vx=0;v.vy=0;v.motion=0;v.drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ox:v.x,oy:v.y,moved:false,samples:[{x:v.x,y:v.y,t:ev.timeStamp}]};e.setPointerCapture(ev.pointerId)});
  e.addEventListener('pointermove',ev=>{
    const d=v.drag;if(!d||d.id!==ev.pointerId)return;
    if(!d.moved&&Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>4){d.moved=true;e.classList.add('dragging');startVoice(v)}
    if(d.moved){const r=grid.getBoundingClientRect();setPosition(v,d.ox+(ev.clientX-d.x)/r.width,d.oy+(ev.clientY-d.y)/r.height);d.samples.push({x:v.x,y:v.y,t:ev.timeStamp});d.samples=d.samples.filter(p=>ev.timeStamp-p.t<140)}
  });
  const finish=(ev,cancel=false)=>{const d=v.drag;if(!d||d.id!==ev.pointerId)return;v.drag=null;v.vx=0;v.vy=0;v.motion=0;if(!cancel&&d.moved){const r=grid.getBoundingClientRect();Object.assign(v,releaseVelocity(d.samples,ev.timeStamp,r.width,r.height))}e.classList.remove('dragging');if(!cancel&&!d.moved)toggle(v)};
  e.addEventListener('pointerup',ev=>finish(ev));e.addEventListener('pointercancel',ev=>finish(ev,true));e.addEventListener('lostpointercapture',ev=>finish(ev,true));
  // Keyboard and assistive-technology activation produce click detail 0.
  e.addEventListener('click',ev=>{if(ev.detail===0)toggle(v)});
  e.addEventListener('keydown',ev=>{if(['ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();startVoice(v);setPosition(v,v.x,v.y+(ev.key==='ArrowDown'?.028:-.028))} });
  field.appendChild(e);v.el=e;renderVoice(v);
}
voices.forEach(createVoice);
function layout(){
  if(stage.hidden)return;
  const r=grid.getBoundingClientRect();
  const cols=r.width>r.height*1.25?4:2,rows=8/cols;
  const base=mic?Math.max(28,Math.min(110,r.width/cols*.32,r.height/rows*.32)):clamp(Math.min(r.width*.14,r.height*.24),62,112);
  voices.forEach(v=>{v.el.style.setProperty('--size',clamp(base*sizes[v.i],mic?28:62,112)+'px');v.size=v.el.offsetWidth;v.collisionRadius=mic?Math.max(42,v.size*1.4):undefined;v.sculpture.resize(v.size);constrain(v);renderVoice(v);updateVoice(v)});
  if(mic&&micBody){micBody.size=base;micBody.collisionRadius=Math.max(42,base*1.4);micElement.style.setProperty('--size',base+'px');micShape.resize(micSolo?micElement.offsetWidth:base)}
  stepDrift(physicsBodies(),r.width,r.height,.08,driftTime,driftSpeed,false);renderMic();
  voices.forEach(v=>{renderVoice(v);updateVoice(v)});
  drawDust();resizeScope();
}
new ResizeObserver(()=>{if(!resizeQueued){resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;layout()})}}).observe(stage);
function scramble(){
  const r=grid.getBoundingClientRect();
  // Shuffle identities within spaced slots, including all seven voices.
  const order=voices.map(v=>v.i);for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  order.forEach((idx,k)=>{
    const [x,y]=(r.width>600?widePositions:compactPositions)[k];
    setPosition(voices[idx],x+(Math.random()-.5)*.07,y+(Math.random()-.5)*.06);
  });
}
$('scramble').addEventListener('click',scramble);$('hush').addEventListener('click',toggleHush);
document.addEventListener('keydown',ev=>{if(ev.code!=='Space'&&ev.key!==' ')return;ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat)toggleHush()},true);
document.addEventListener('keydown',ev=>{
  if(ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||$('dialog').open)return;
  const editing=ev.target.matches('input,textarea')||ev.target.isContentEditable;
  if(canvasMode==='seq'&&ev.target.matches('select'))return;
  if(canvasMode==='seq'&&!editing&&(ev.key==='ArrowLeft'||ev.key==='ArrowRight'))return;
  if(!editing&&(ev.key==='ArrowLeft'||ev.key==='ArrowRight')){ev.preventDefault();cycleSound(ev.key==='ArrowRight'?1:-1);return}
  if(editing||ev.target.matches('select'))return;
  if(/^[1-7]$/.test(ev.key)){ev.preventDefault();canvasMode==='auto'?toggle(voices[Number(ev.key)-1]):document.querySelectorAll('.sequence-creature')[Number(ev.key)-1].click()}
  else if(ev.code==='Space'){ev.preventDefault();toggleHush()}
});
window.addEventListener('pagehide',()=>{restoredActive??=voices.map(v=>v.active);saveSession()});
window.addEventListener('pagehide',()=>{stopMic();recorder?.stop();stopAll();chaos?.update(false,chaosAmount,character);cloud?.clear();if(ctx)ctx.suspend().catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.hidden){restoredActive??=voices.map(v=>v.active);saveSession();stopMic();recorder?.stop();stopAll();hushed=true;applyControls();updateStatus()}updateCloud();updateChaos();ambience?.update(character,ambienceEnabled&&!document.hidden&&!micSolo&&!hushed,ambienceAmount)});
const visuals={
  about:{title:'Play HELLA.VOX',html:'<p>Auto is the evolving creature canvas. Seq gives each creature a 16-step pattern. Click a step to toggle it. Drag horizontally to paint or erase, vertically to adjust strength. Select a track icon to edit all its steps and set defaults for new ones, or Shift-click several steps. Drag Pitch, Chance and Strength knobs or values up and down. Seq captures the actual creature audio from a complete bar of Auto, keeping kits and effects running. Your last session is automatically recovered in this browser, paused until you press Play. Add independent 808 and 909 kit tracks in Seq. They continue playing when you return to Auto. Standard kit patterns play every programmed hit; Randomness and Chance introduce deliberate variation. Select Sounds or a kit to edit its effects.</p><p>Press Play for the full experience, or tap individual shapes to turn voices on and off. Drag to change pitch and tone. Throw a shape to send it bouncing through the others.</p><p>Choose a sound, or load Calm for three soft Dream voices, slow Drift and quiet pink ambience. Select a module in the bottom rack to shape your sound. The other modules stay compact so the rack can grow. Each effect has its own level and on/off switch. Tempo sets the master BPM; Stutter Rate selects beat divisions (T means triplet). The key selector shares a minor tonal center with subtle detuning. Tempo changes preserve pitch; extreme time stretching can change texture. Older captured recordings retain their original harmony until you update the sequence.</p><p>Pause keeps your settings and movement. Space pauses or resumes audio; 1–7 toggle voices; left/right arrows change sounds. Sliders and dials keep their own arrow adjustments. Focus a shape and use up/down arrows to change pitch.</p><p>Record captures the full stereo output, including effects and ambience. Stop downloads a WAV with a timestamp and unique ID. Takes stop after five minutes or when you leave the tab. Download WAV keeps the latest take available. Recording needs no account. The MIC icon enables optional local voice capture: use headphones, choose an alien sound, then shape creature 08 with your voice through the vocoder. No dry voice is played back. Record captures your vocoder voice and its effects without other creatures or ambience. Mic works with every sound and turns off when you leave the tab. With MIC on, Record saves only your vocoder and effects; with MIC off, it saves the full mix.</p>'},
};
let dialogReturn;
function showDialog(kind){dialogReturn=document.activeElement;$('dialogTitle').textContent=visuals[kind].title;$('dialogContent').innerHTML=visuals[kind].html;$('dialog').showModal()}
$('about').addEventListener('click',()=>showDialog('about'));
$('closeDialog').addEventListener('click',()=>$('dialog').close());$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});$('dialog').addEventListener('close',()=>dialogReturn?.focus());
const full=$('fullscreen');
if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled){full.hidden=true}
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Fullscreen is unavailable in this browser. VOX still fills the viewport.')}});
document.addEventListener('fullscreenchange',()=>{full.innerHTML=document.fullscreenElement?'⛶ <span class="fullscreen-word">Exit fullscreen</span>':'⛶ <span class="fullscreen-word">Fullscreen</span>';full.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')});
function canvasFit(c){const r=c.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);c.width=Math.max(1,Math.round(r.width*ratio));c.height=Math.max(1,Math.round(r.height*ratio));return c.getContext('2d')}
function drawDust(){
  const c=$('dust'),g=canvasFit(c);let seed=1956;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<Math.min(180,Math.floor(c.width*c.height/9000));i++){const x=rand()*c.width,y=rand()*c.height;g.fillStyle=document.documentElement.dataset.theme==='studio'?(rand()>.92?'#7d7d7d':'#b9b9b9'):(rand()>.92?'#b0b9a8':'#596451');g.globalAlpha=.25+rand()*.5;g.beginPath();g.arc(x,y,.35+rand()*1.15,0,Math.PI*2);g.fill()}
}
const scope=$('scope');let scopeG;const data=new Float32Array(1024);
function resizeScope(){scopeG=canvasFit(scope)}
function audibleTime(){
  if(!ctx)return 0;
  const stamp=ctx.getOutputTimestamp?.();
  if(stamp?.performanceTime>0)return Math.min(ctx.currentTime,stamp.contextTime+(performance.now()-stamp.performanceTime)/1000);
  return Math.max(0,ctx.currentTime-(ctx.outputLatency||ctx.baseLatency||0));
}
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let lastShapeFrame=0;
function drawSculptures(time){
  const sync=stutterEnabled&&ctx?.state==='running',at=audibleTime();
  stutter?.getEnvelope(0,at);
  const elapsed=Math.min(80,Math.max(1,time-lastShapeFrame));lastShapeFrame=time;
  if(canvasMode==='auto'&&!micSolo&&(driftEnabled||needsSeparation||physicsBodies().some(v=>v.drag||v.motion))){
    if(driftEnabled)driftTime+=elapsed/1000;const rect=grid.getBoundingClientRect();
    stepDrift(physicsBodies(),rect.width,rect.height,elapsed/1000,driftTime,driftSpeed,driftEnabled);renderMic();needsSeparation=false;
    voices.forEach(v=>{renderVoice(v);updateVoice(v)});
  }
  if(micShape&&mic){const pulse=!hushed&&performance.now()-micLast<150?clamp(micLevel*9,0,1):0;micElement.style.setProperty('--pulse',pulse.toFixed(3));micElement.classList.toggle('singing',micActive&&!hushed);micShape.draw(time,pulse,micActive&&!hushed,false,reducedMotion.matches)}
  if(canvasMode==='seq'){sequencePanel?.draw(time,sequenceRows.map((_,i)=>sequenceClock?.pulse(i,at)||0),sequenceClock?.position(at)??-1,reducedMotion.matches);return}
  if(micSolo)return; // Keep the live mic rendering responsive; hidden creatures retain their state.
  let activity=0;
  voices.forEach(v=>{
    const expression=v.audio?.getEnvelope?v.audio.getEnvelope(at):.45+.25*Math.sin(time/650+v.i);
    const chaosVisual=!hushed&&!reducedMotion.matches?chaos?.visual(v.i,at)||{pulse:0,twist:0,sway:0}:{pulse:0,twist:0,sway:0};
    const vocalTarget=v.active&&!hushed?(sync?stutter.getEnvelope(v.i,at)*(v.audio?.getEnvelope?expression:1):expression):0;
    const target=Math.max(vocalTarget,chaosVisual.pulse);
    if(ctx&&canvasMode==='auto'&&!hushed&&v.active){
      if(target>.28&&!autoEdges[v.i]){autoHistory.push({row:v.i,time:at,level:target,theme:v.theme||character,x:v.x,y:v.y});autoEdges[v.i]=true}
      if(target<.16)autoEdges[v.i]=false;
      while(autoHistory.length&&autoHistory[0].time<at-60)autoHistory.shift();
    }else autoEdges[v.i]=false;
    activity=Math.max(activity,target);
    v.breath??={value:0,velocity:0};v.pulse=stepBreath(v.breath,target,elapsed/1000);
    v.el.style.setProperty('--pulse',v.pulse.toFixed(3));
    v.sculpture.draw(time,v.pulse,v.active,v.hover||Boolean(v.drag),reducedMotion.matches,chaosVisual);
  });
  ambience?.setHarmony?.(harmonyState());ambience?.setActivity?.(activity);
}
function drawMicInput(){
 if($('micInput').hidden)return;
 const canvas=$('micWave'),g=canvas.getContext('2d'),ratio=Math.min(devicePixelRatio||1,2),w=180,h=28;
 if(canvas.width!==w*ratio||canvas.height!==h*ratio){canvas.width=w*ratio;canvas.height=h*ratio}
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);g.strokeStyle='#b54d46';g.lineWidth=1.6;g.beginPath();
 const samples=mic?.readInput();
 let peak=0;if(samples)for(const sample of samples)peak=Math.max(peak,Math.abs(sample));
 // Display-only gain: reveal quiet speech without changing the signal or amplifying silence.
 const gain=Math.min(28,.85/Math.max(.03,peak));
 for(let i=0;i<w;i++){
  let lo=0,hi=0;if(samples)for(let j=Math.floor(i/w*samples.length);j<Math.floor((i+1)/w*samples.length);j++){lo=Math.min(lo,samples[j]);hi=Math.max(hi,samples[j])}
  g.moveTo(i,h/2-clamp(hi*gain,0,1)*(h/2-2));g.lineTo(i,h/2-clamp(lo*gain,-1,0)*(h/2-2));
 }g.stroke();
 if(peak<.002){g.globalAlpha=.3;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.globalAlpha=1;}
 if(mic)$('micInputStatus').textContent=micActive?'Receiving':'Input';
}
let effectDisplays,lastCloudFrame=0;
let lastScopeFrame=0,lastSculptureFrame=0;
function drawScope(time=0){
 if(!document.hidden)percussion?.draw(time,ctx?audibleTime():0,reducedMotion.matches);
  requestAnimationFrame(drawScope);
  if(!document.hidden)effectDisplays?.draw(time,ctx?.state==='running'&&!hushed,reducedMotion.matches);
  if(!document.hidden&&time-lastCloudFrame>=33&&document.querySelector('[data-module=cloud]').classList.contains('active')){lastCloudFrame=time;cloudPanel?.draw(!hushed&&!reducedMotion.matches?cloud?.visibleGrains()||[]:[]);}
  if(!document.hidden)drawMicInput();
  if(!document.hidden&&(!reducedMotion.matches||time-lastSculptureFrame>=100)){drawSculptures(time);lastSculptureFrame=time;}
  // The waveform stays live at 30fps; idle and hidden tabs avoid canvas work.
  const interval=voices.some(v=>v.active)?1000/30:250;
  if(document.hidden||time-lastScopeFrame<interval||!scopeG)return;
  lastScopeFrame=time;
  let g=scopeG,w=scope.width,h=scope.height;g.clearRect(0,0,w,h);g.strokeStyle=document.documentElement.dataset.theme==='studio'?'#cdcdcd':'#273027';g.lineWidth=1;g.beginPath();for(let i=1;i<4;i++){g.moveTo(0,i*h/4);g.lineTo(w,i*h/4)}for(let i=1;i<8;i++){g.moveTo(i*w/8,0);g.lineTo(i*w/8,h)}g.stroke();
  if(analyser&&ctx?.state==='running')analyser.getFloatTimeDomainData(data);else data.fill(0);
  let rms=0;for(let i=0;i<data.length;i++)rms+=data[i]*data[i];rms=Math.sqrt(rms/data.length);
  const db=20*Math.log10(Math.max(rms,1e-8));$('level').textContent=db<-75?'−∞ dB':Math.round(db)+' dB';
  g.strokeStyle=document.documentElement.dataset.theme==='studio'?'#4b4b4b':rms>.0001?'#e8cc80':'#737f69';g.lineWidth=Math.max(1,w/300);g.beginPath();
  for(let i=0;i<512;i++){let x=i/511*w,y=h/2-clamp(data[i]*2.3,-.95,.95)*h/2;i===0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
}
function initTheme(){
  const url=new URL(location.href);
  const toggle=$('themeToggle');toggle.hidden=false;
  function apply(theme){
    const light=theme==='studio';document.documentElement.dataset.theme=theme;
    toggle.setAttribute('aria-checked',String(light));toggle.title=light?'Switch to dark mode':'Switch to light mode';
    document.querySelector('meta[name="theme-color"]').content=light?'#dbdbdb':'#0d0e0e';
    try{localStorage.setItem('vox-theme',theme)}catch{}
    const next=new URL(location.href);next.searchParams.set('theme',theme);history.replaceState(null,'',next);drawDust();
  }
  let theme=url.searchParams.get('theme');if(!['dark','studio'].includes(theme)){try{theme=localStorage.getItem('vox-theme')}catch{}}
  let themeTimer;
  toggle.addEventListener('click',()=>{
    const root=document.documentElement,next=root.dataset.theme==='studio'?'dark':'studio';
    clearTimeout(themeTimer);
    if(!reducedMotion.matches){root.classList.add('theme-changing');root.dataset.sky=next==='studio'?'sunrise':'moonrise';themeTimer=setTimeout(()=>{root.classList.remove('theme-changing');delete root.dataset.sky},700)}
    apply(next);
  });
  apply(theme==='dark'?'dark':'studio');
}

function disposeSequenceVoice(i){
 const v=sequenceVoices[i];if(!v)return;const a=v.audio,at=ctx.currentTime;v.gate.gain.cancelScheduledValues(at);v.gate.gain.setTargetAtTime(0,at,.008);
 if(a.stop)a.stop(at+.06);else [a.source,a.layer,a.fundamental,a.lfo,a.ringOsc].forEach(o=>{try{o.stop(at+.06)}catch{}});
 setTimeout(()=>{v.gate.disconnect();if(a.disconnect)a.disconnect();else Object.values(a).flat().forEach(n=>{try{n.disconnect()}catch{}})},100);sequenceVoices[i]=undefined;
}
function silenceSequence(at=ctx?.currentTime){if(!ctx)return;sequenceVoices.forEach(v=>{if(v){v.gate.gain.cancelScheduledValues(at);v.gate.gain.setTargetAtTime(0,at,.008)}})}
async function prepareSequenceRow(i){
 if(!ctx)return;const theme=sequenceRows[i].theme,p=VOICE_PROFILES[theme];if(sequenceVoices[i]?.theme===theme)return;
 const generation=++rowGenerations[i],session=ctx;
 disposeSequenceVoice(i);const gate=ctx.createGain();gate.gain.value=0;gate.connect(sequenceBus);
 const v={...voices[i],x:sequenceRows[i].x??voices[i].x,y:sequenceRows[i].y??voices[i].y,theme,sequence:true,active:true,audio:null,destination:gate,gate,baseHz:440*2**((profilePitch(sequenceRows[i].y??voices[i].y,p)-69)/12)};
 if(sequenceRows[i].capture){
  gate.gain.value=1;v.captured=true;v.captureTranspose=freePitch?0:keyShift(sequenceRows[i].capture.keyRoot??keyRoot,keyRoot);v.audio=createCapturedVoice(ctx,sequenceRows[i].capture,gate);sequenceVoices[i]=v;return;
 }
 if(p.alien){
  const phrase=alienTransmission(p.alien,i,24000,{duration:1.5,seed:1956+i*7919,motif:[.7,1.2,.9,1.5,.8,1],urgency:.55}),buffer=ctx.createBuffer(1,phrase.data.length,24000);buffer.copyToChannel(phrase.data,0);
  const out=ctx.createGain(),panner=ctx.createStereoPanner(),sources=new Set();out.connect(panner);panner.connect(gate);panner.pan.value=(v.x-.5)*.74;
  v.audio={out,panner,trigger(at,duration,hz){const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=.065;source.loopEnd=buffer.duration-.04;source.playbackRate.value=hz/v.baseHz;source.connect(out);source.start(at,.065);source.stop(at+duration);sources.add(source);source.onended=()=>{source.disconnect();sources.delete(source)}},stop(at){sources.forEach(source=>{try{source.stop(at)}catch{}})},disconnect(){sources.forEach(source=>source.disconnect());out.disconnect();panner.disconnect()}};
 }else{
  let bank;if(p.sampled){try{bank=await loadChantSamples(ctx,new URL('samples/',document.baseURI))}catch{}}
  if(ctx!==session||rowGenerations[i]!==generation||sequenceRows[i].theme!==theme){gate.disconnect();return}
  makeVoice(v,bank);
 }
 v.audio.out.gain.cancelScheduledValues(ctx.currentTime);v.audio.out.gain.value=.18*(p.level||1);sequenceVoices[i]=v;
}
async function prepareSequence(){
 if(!sequenceClock)sequenceClock=createStepClock(ctx,{getRows:()=>sequenceRows,getTempo:at=>tempoTimeline?.bpmAt(at)??tempo,getRandomness:()=>sequenceRandomness,getSwing:()=>sequenceSwing,lookAhead:.25,onStep:triggerSequence});
 const generation=++sequenceGeneration;for(let i=0;i<7;i++){await prepareSequenceRow(i);if(generation!==sequenceGeneration)return}
}

function triggerSequence(i,at,duration,velocity,pitch=0,column=0){
 const v=sequenceVoices[i];if(!v)return;if(v.captured){v.gate.gain.setValueAtTime(1,at);v.audio.trigger(at,duration,pitch+(freePitch?0:keyShift(sequenceRows[i].capture.keyRoot??keyRoot,keyRoot)),velocity,column,240/(tempoTimeline?.bpmAt(at)??tempo));return;}const baseNote=profilePitch(v.y,VOICE_PROFILES[v.theme]);const hz=440*2**((musicalPitch(baseNote+pitch,i,at,true)-69)/12);v.audio.schedulePitch?.(hz,at);v.audio.trigger?.(at,duration,hz);const gain=v.gate.gain,{attack,hold}=stepTiming(duration);
 gain.cancelScheduledValues(at);gain.setValueAtTime(0,at);gain.linearRampToValueAtTime(velocity,at+attack);gain.setValueAtTime(velocity,at+hold);gain.linearRampToValueAtTime(0,at+duration);
}

async function captureAuto(){
 if(capturePending)return false;
 if(!ctx||!experienceStarted){notify('Press Play in AUTO before capturing.');return false}
 capturePending=true;$('seqMode').disabled=true;$('catchPattern').disabled=true;$('modeStatus').textContent='Capturing audio';
 try{
  const session=ctx,captureTempo=tempo,bar=240/tempo;let boundary=percussion?.nextBar(ctx.currentTime+.1)??Math.ceil((ctx.currentTime+.1)/bar)*bar;
  let window=captureWindow(ctx.currentTime,tempo,boundary);
  if(window.end<bar+.1){window.end=boundary;while(window.end<bar+.1)window.end+=bar;await new Promise(resolve=>setTimeout(resolve,Math.max(0,(window.end-session.currentTime+.04)*1000)))}
  if(ctx!==session||hushed||canvasMode!=='auto'||tempo!==captureTempo)return false;
  const data=await sequenceCapture.capture(window.end,bar);
  sequenceRows.forEach((row,i)=>{
   const v=voices[i];row.capture={channels:data.channels[i],sampleRate:data.sampleRate,tempo,keyRoot,theme:v.theme||character};
   row.steps=capturedSteps(row.capture.channels);row.chances=Array(16).fill(1);row.pitches=Array(16).fill(0);
   row.theme=v.theme||character;row.x=v.x;row.y=v.y;row.mute=false;row.solo=false;disposeSequenceVoice(i);
  });
  sequenceCaptured=true;sequenceRandomness=0;sequenceSwing=0;sequencePanel.setSwing(0);$('seqRandomness').value=0;$('seqRandomness').setAttribute('aria-valuenow','0');$('seqRandomValue').textContent='0%';$('seqRandomness').closest('.dial').style.setProperty('--value',0);sequencePanel.refresh();return true;
 }catch(error){notify('Capture unavailable. Auto is still playing; try again.');console.error(error);return false}
 finally{capturePending=false;$('seqMode').disabled=false;$('catchPattern').disabled=false;$('modeStatus').textContent=''}
}
async function switchCanvas(mode,immediate=false){
 if(mode===canvasMode)return;if(mode==='seq'&&!sequenceCaptured&&!(await captureAuto()))return;const revision=++modeRevision;clearTimeout(modeTimer);canvasMode=mode;
 $('autoMode').setAttribute('aria-pressed',String(mode==='auto'));$('seqMode').setAttribute('aria-pressed',String(mode==='seq'));
 stage.hidden=mode==='seq';$('sequenceCanvas').hidden=mode==='auto';syncHybridPanel();
 const face=mode==='seq'?$('sequenceCanvas'):stage;face.classList.remove('flipping');void face.offsetWidth;face.classList.add('flipping');
 document.documentElement.dataset.canvas=mode;if(mode==='auto')selectFxTarget(0);percussion?.setMode(mode);closeSoundPicker();$('soundPicker').closest('.sound-module').hidden=mode==='seq';$('calm').hidden=mode==='seq';updateChaos();
 if(sequenceClock?.running)sequenceClock.stopAt(Infinity);if(autoGate){holdParameter(autoGate.gain,ctx.currentTime);holdParameter(sequenceBus.gain,ctx.currentTime)}
 if(mode==='auto'){requestAnimationFrame(layout);if(experienceStarted&&!hushed&&!voices.some(v=>v.active)){const selected=restoredActive;restoredActive=null;voices.forEach((v,i)=>{if(!selected||selected[i])startVoice(v)})}}
 if(!ctx||!experienceStarted||hushed){sequenceClock?.stop();silenceSequence();if(mode==='auto')sequenceRows.forEach((_,i)=>{rowGenerations[i]++;disposeSequenceVoice(i)});if(autoGate){param(autoGate.gain,mode==='auto'?1:0);param(sequenceBus.gain,mode==='seq'?1:0)}return}
 const bar=60/tempo*4;let at=immediate?ctx.currentTime+.05:mode==='auto'&&sequenceClock?.running?sequenceClock.nextBar(ctx.currentTime+.15):(percussion?.nextBar(ctx.currentTime+.15)??Math.ceil((ctx.currentTime+.15)/bar)*bar);
 $('modeStatus').textContent=immediate?'':(mode==='auto'?'Auto':'Seq')+' · next bar';
 if(mode==='seq'){
  await prepareSequence();if(canvasMode!==mode||revision!==modeRevision)return;
  if(at<ctx.currentTime+.06)at=percussion?.nextBar(ctx.currentTime+.06)??ctx.currentTime+.06;
  const start=at;autoGate.gain.cancelScheduledValues(ctx.currentTime);autoGate.gain.setValueAtTime(autoGate.gain.value,start);autoGate.gain.linearRampToValueAtTime(0,start+.04);sequenceBus.gain.setValueAtTime(sequenceBus.gain.value,start);sequenceBus.gain.linearRampToValueAtTime(1,start+.04);sequenceClock.start(start);
 }else{sequenceClock?.stopAt(at+.05);sequenceBus.gain.setValueAtTime(sequenceBus.gain.value,at);sequenceBus.gain.linearRampToValueAtTime(0,at+.04);silenceSequence(at+.05);autoGate.gain.cancelScheduledValues(ctx.currentTime);autoGate.gain.setValueAtTime(autoGate.gain.value,at);autoGate.gain.linearRampToValueAtTime(1,at+.04)}
 modeTimer=setTimeout(()=>{$('modeStatus').textContent='';if(canvasMode==='auto'){sequenceRows.forEach((_,i)=>{rowGenerations[i]++;disposeSequenceVoice(i)})}},Math.max(0,(at-ctx.currentTime)*1000)+50);
}
$('autoMode').addEventListener('click',()=>switchCanvas('auto'));$('seqMode').addEventListener('click',()=>switchCanvas('seq'));
document.querySelector('.instrument').before(document.querySelector('.performance'));
const performanceBar=document.querySelector('.performance'),transportGroup=document.createElement('div'),sceneGroup=document.createElement('label');
transportGroup.className='transport-group';while(performanceBar.firstChild)transportGroup.append(performanceBar.firstChild);
sceneGroup.className='scene-control';const scenePicker=$('cinematicScene');scenePicker.options[0].textContent='Custom';sceneGroup.append(scenePicker);performanceBar.append(document.querySelector('.canvas-modes'),transportGroup,sceneGroup,$('hybridMacros'));
const transportTempo=document.createElement('label');transportTempo.className='transport-tempo';transportTempo.innerHTML='<span>Tempo</span><input id="transportTempo" class="drag-tempo" type="text" inputmode="numeric" role="spinbutton" aria-label="Tempo" aria-valuemin="20" aria-valuemax="320" value="98" readonly><span>BPM</span>';transportGroup.prepend(transportTempo);
$('transportTempo').addEventListener('input',()=>{tempo=clamp(Math.round(+$('transportTempo').value)||98,20,320);syncStutterRate();commitTempo()});
$('transportTempo').addEventListener('keydown',event=>{if(!['ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();tempo=clamp(tempo+(event.key==='ArrowUp'?1:-1),20,320);syncStutterRate();commitTempo()});bindParameterControls(document);syncTransportTempo();
const keyControl=document.createElement('select');keyControl.id='sharedKey';keyControl.className='shared-key';keyControl.setAttribute('aria-label','Shared key');noteNames.forEach((name,i)=>keyControl.add(new Option(name+' minor',String(i))));transportTempo.after(keyControl);keyControl.addEventListener('change',()=>{const previous=keyRoot;keyRoot=+keyControl.value;applyHarmony(previous)});
const freeSwitch=document.createElement('button');freeSwitch.id='freePitch';freeSwitch.className='ghost';freeSwitch.textContent='Free';freeSwitch.setAttribute('role','switch');freeSwitch.setAttribute('aria-label','Free pitch');freeSwitch.setAttribute('aria-checked','false');keyControl.after(freeSwitch);freeSwitch.addEventListener('click',()=>{freePitch=!freePitch;freeSwitch.setAttribute('aria-checked',String(freePitch));applyHarmony(keyRoot)});
function applyHarmony(previous=keyRoot){
 voices.forEach(v=>{v.audio?.setHarmony?.(harmonyState());if(v.audio?.retune)v.audio.retune(440*2**((musicalPitch(profilePitch(v.y,VOICE_PROFILES[v.theme||character]),v.i)-69)/12));updateVoice(v)});sequenceVoices.forEach((v,i)=>{if(!v)return;if(v.captured){const transpose=freePitch?0:keyShift(sequenceRows[i].capture.keyRoot??previous,keyRoot);v.audio.retune?.(transpose-(v.captureTranspose||0));v.captureTranspose=transpose;return}if(v.audio?.retune){v.audio.retune(440*2**((musicalPitch(profilePitch(v.y,VOICE_PROFILES[v.theme]),i)-69)/12))}else if(v.audio?.update){updateVoice(v)}else v.audio?.schedulePitch?.(440*2**((musicalPitch(profilePitch(v.y,VOICE_PROFILES[v.theme]),i)-69)/12),(ctx?.currentTime||0)+.06)});
 ambience?.setHarmony?.(harmonyState());mic?.setHarmony?.(harmonyState());percussion?.retune?.();document.querySelectorAll('.pitch-labels span').forEach((e,i)=>e.textContent=noteOf(i/4));
}

percussion=createPercussion({
 getHarmony:()=>harmonyState(),
 getAudio:()=>ctx?{context:ctx,output:master,impulse:reverb.buffer}:null,
 onFocusEffects:index=>selectFxTarget(index||0),
 onEditEffects:index=>{selectFxTarget(index);$('fxTarget').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'center'})},
 onTracksChanged:items=>{const picker=$('fxTarget');picker.replaceChildren(new Option('Creatures','0'),...items.map(item=>new Option(item.name,String(item.id))));if(fxTarget&&!items.some(item=>item.id===fxTarget))selectFxTarget(0);else picker.value=String(fxTarget)},
 getTempo:at=>Number.isFinite(at)?tempoTimeline?.bpmAt(at)??tempo:tempo,setTempo:value=>{tempo=clamp(Math.round(value)||98,20,320);syncStutterRate();commitTempo()},
 isPlaying:()=>experienceStarted&&!hushed&&!document.hidden&&!micSolo,
 nextBar:at=>sequenceClock?.running?sequenceClock.nextBar(at):character==='warm'&&tempoTimeline?at+(Math.ceil(tempoTimeline.beatAt(at)/4)*4-tempoTimeline.beatAt(at))*60/tempoTimeline.bpmAt(at):null,notify
});
$('catchPattern').hidden=true;$('seqKit').closest('label').hidden=true;$('seqPattern').closest('label').hidden=true;
sequencePanel=createSequencerPanel(document,sequenceRows,names,colors,{
 onSwing:value=>{sequenceSwing=value},
 soundOptions:VOICE_PROFILES,
 onRandomness:value=>{sequenceRandomness=value},
 onRowsChanged:()=>{sequenceCaptured=true;const solo=sequenceRows.some(r=>r.solo);sequenceRows.forEach((row,i)=>{if(row.mute||(solo&&!row.solo)){sequenceClock?.cancelRow(i);const gate=sequenceVoices[i]?.gate.gain;if(gate){gate.cancelScheduledValues(ctx.currentTime);gate.setTargetAtTime(0,ctx.currentTime,.015)}}})},
 onTheme:i=>{sequenceCaptured=true;delete sequenceRows[i].capture;syncHybridPanel();disposeSequenceVoice(i);if(ctx)prepareSequenceRow(i).catch(()=>notify('Sound could not load.'))},
 onAudition:async i=>{if(!initAudio())return;await resumeAudio(ctx);await prepareSequenceRow(i);if(hushed){param(master.gain,+$('volume').value/100);setTimeout(()=>{if(hushed)param(master.gain,0)},500)}triggerSequence(i,ctx.currentTime+.02,.4,.8)},
 onTempo:value=>{tempo=clamp(Math.round(value)||98,20,320);$('seqTempo').value=tempo;syncStutterRate();commitTempo()},
 onCatch:async()=>{
  if(canvasMode!=='auto'){notify('Your sequence edits are preserved.');return}
  if(await captureAuto()){await switchCanvas('seq');notify('Captured creature audio. Your kits stay in time.')}
 }
});
initTheme();
syncStutterRate();$('driftRate').value=Math.round(driftSpeed*100);document.querySelectorAll('.pitch-labels span').forEach((e,i)=>e.textContent=noteOf(i/4));
resonatorPanel=createResonatorPanel(document,{onToggle:()=>{resonatorSettings.enabled=!resonatorSettings.enabled;updateResonator()},onChange:values=>{Object.assign(resonatorSettings,values,{enabled:true});updateResonator()}});
cloudPanel=createCloudPanel(document,{onCapture:captureCloud,onToggle:()=>{if(!cloudCaptured){captureCloud();return}cloudEnabled=!cloudEnabled;updateCloud()},onChange:values=>{cloudTexture=values.texture;cloudMix=values.mix;cloudPosition=values.position;updateCloud()}});
applyControls();effectDisplays=createEffectDisplays(document);updateStatus();layout();drawScope();

function sessionSnapshot(){return {version:1,freePitch,hybrid:hybridState,keyRoot,stutterRate,mode:canvasMode,captured:sequenceCaptured,
 preset:{version:1,character,talk:talkEnabled,volume:+$('volume').value/100,tempo,stutter:stutterEnabled,random:randomEnabled,drift:driftEnabled,driftSpeed,ambience:{enabled:ambienceEnabled,amount:ambienceAmount},effects:structuredClone(effects),voices:voices.map((v,i)=>({x:clamp(v.x,0,1),y:clamp(v.y,0,1),active:restoredActive?.[i]??v.active}))},
 rows:sequenceRows.map(r=>({...r})),kits:percussion.snapshot(),randomness:sequenceRandomness,swing:sequenceSwing,
 ambienceWorld,ambiencePitch,chaosEnabled,chaosAmount,transform:{...resonatorSettings},cloud:{texture:cloudTexture,mix:cloudMix,position:cloudPosition,enabled:cloudEnabled,capture:micSolo?null:(cloud?.snapshot()||restoredCloud)},fxTarget};}
let recoveryBusy=false,recoveryAgain=false,recoveryWarning=false,recoveryTimer;
async function saveSession(){if(!recoveryReady)return;if(recoveryBusy){recoveryAgain=true;return}recoveryBusy=true;try{await recovery.save(sessionSnapshot())}catch{if(!recoveryWarning){recoveryWarning=true;notify('Browser storage is unavailable. Keep this tab open to preserve your work.')}}finally{recoveryBusy=false;if(recoveryAgain){recoveryAgain=false;saveSession()}}}
function queueSession(){clearTimeout(recoveryTimer);recoveryTimer=setTimeout(saveSession,350)}
async function restoreSession(){try{const s=await recovery.load();if(!s){
 const scene=cinematicPreset('warm'),p=scene.preset;character='warm';hybridState={...WARM_MACROS};keyRoot=2;$('sharedKey').value='2';tempo=p.tempo;talkEnabled=false;stutterEnabled=randomEnabled=false;driftEnabled=false;driftSpeed=p.driftSpeed;Object.assign(effects,p.effects);ambienceEnabled=true;ambienceAmount=p.ambience.amount;ambienceWorld='noise';hushed=true;experienceStarted=true;restoredActive=p.voices.map(v=>v.active);
 voices.forEach((v,i)=>{v.x=p.voices[i].x;v.y=p.voices[i].y;renderVoice(v)});$('volume').value=p.volume*100;percussion.loadScene({...scene.percussion,effects:p.effects});refreshSoundPicker();syncStutterRate();applyControls();updateStatus();layout();return;
 }const p=validatePreset(s.preset);keyRoot=Number.isInteger(s.keyRoot)?clamp(s.keyRoot,0,11):0;stutterRate=Number.isInteger(s.stutterRate)?clamp(s.stutterRate,0,15):12;$('sharedKey').value=String(keyRoot);freePitch=!!s.freePitch;$('freePitch').setAttribute('aria-checked',String(freePitch));syncStutterRate();
 hybridState=hybridMacros(s.hybrid);character=p.character;talkEnabled=p.talk;tempo=p.tempo;stutterEnabled=p.stutter;randomEnabled=p.random;driftEnabled=p.drift;driftSpeed=p.driftSpeed;Object.assign(effects,p.effects);ambienceEnabled=p.ambience.enabled;ambienceAmount=p.ambience.amount;ambienceWorld=s.ambienceWorld||'transmission';ambiencePitch=s.ambiencePitch||0;chaosEnabled=!!s.chaosEnabled;chaosAmount=s.chaosAmount??.3;Object.assign(resonatorSettings,s.transform||{});cloudTexture=s.cloud?.texture??.45;cloudMix=s.cloud?.mix??.35;cloudPosition=s.cloud?.position??.5;restoredCloud=s.cloud?.capture;cloudCaptured=!!restoredCloud;cloudEnabled=!!s.cloud?.enabled;
 restoredActive=p.voices.map(v=>v.active);voices.forEach((v,i)=>{v.x=p.voices[i].x;v.y=p.voices[i].y;renderVoice(v)});hushed=true;experienceStarted=true;
 sequenceRows.forEach((r,i)=>{Object.assign(r,s.rows[i]);r.pitches=(r.pitches||Array(16).fill(0)).map(v=>Math.round(clamp(v,-5,5)*10)/10)});sequenceCaptured=!!s.captured;sequenceRandomness=s.randomness||0;sequenceSwing=s.swing||0;sequencePanel.setSwing(sequenceSwing);sequencePanel.refresh();
 $('volume').value=p.volume*100;syncStutterRate();$('seqTempo').value=tempo;$('driftRate').value=driftSpeed*100;$('seqRandomness').value=sequenceRandomness*100;$('seqRandomness').setAttribute('aria-valuenow',String(sequenceRandomness*100));$('seqRandomValue').textContent=Math.round(sequenceRandomness*100)+'%';$('seqRandomness').closest('.dial').style.setProperty('--value',sequenceRandomness);
 for(const [id,on] of [['stutterToggle',stutterEnabled],['randomToggle',randomEnabled],['driftToggle',driftEnabled]]){$(id).setAttribute('aria-pressed',String(on));$(id).textContent=on?'On':'Off'}
 $('articulation').textContent=talkEnabled?'Phrases':'Sustain';$('articulation').setAttribute('aria-pressed',String(talkEnabled));resonatorPanel.restore(resonatorSettings);cloudPanel.restore({texture:cloudTexture,mix:cloudMix,position:cloudPosition});refreshSoundPicker();selectFxTarget(0);percussion.restore(s.kits);if(s.mode==='seq'&&sequenceCaptured)await switchCanvas('seq');applyControls();updateStatus();layout();notify('Session restored. Press Play when ready.');
 }catch{notify('The last session could not be restored.')}finally{recoveryReady=true}}
for(const event of ['input','change','click','pointerup'])document.addEventListener(event,queueSession);
setInterval(saveSession,5000);restoreSession();
document.documentElement.dataset.voxReady="true";
