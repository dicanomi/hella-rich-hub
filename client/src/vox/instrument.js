import {calmPreset,validatePreset} from './presets.js';
import {createWavRecorder,recordingFilename} from './recording.js';
import {createSpaceVoice} from './space-voices.js';
import {createAmbience,AMBIENCE_THEMES} from './ambience.js';
import { createChantVoice, loadChantSamples } from './chant.js';
import { createChoirVoice, createRoomImpulse } from './choir.js';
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
const colors=['#df8273','#e5bc63','#a3bd85','#83aebf','#b69bce','#82c7b7','#d2a0ab'];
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
let character='robot',talkEnabled=true;
const profile=()=>VOICE_PROFILES[character];
const pitchOf=y=>profilePitch(y,profile());
const hzOf=y=>440*2**((pitchOf(y)-69)/12);
const noteOf=y=>{let n=Math.round(pitchOf(y));return noteNames[n%12]+(Math.floor(n/12)-1)};
const vowelAt=x=>vowels[Math.round(clamp(x,0,1)*3)];
const vowelFreq=x=>{let a=clamp(x,0,1)*3,i=Math.min(2,Math.floor(a)),t=a-i;return formants[i].map((v,j)=>v+(formants[i+1][j]-v)*t)};
const voices=defaults.map(([x,y],i)=>({i,x,y,active:false,audio:null,el:null,drag:null}));
let recorder,recordingUrl;
let ambience,ambienceEnabled=false,ambienceAmount=.2;
let ctx,master,dry,wet,reverb,spaceEffect,analyser,compressor,waves={},rooms={},roomGeneration=0,stutter,toastTimer,resizeQueued=false;
let tempo=120,stutterEnabled=false,hushed=false,randomEnabled=false,driftEnabled=false,driftSpeed=.25,driftTime=0,needsSeparation=false,tempoTimer,experienceStarted=false;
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
    ctx.addEventListener('statechange',()=>{$('audioPower').textContent=ctx?.state==='running'?'SOUND ON':'ENABLE SOUND'});
    master=ctx.createGain();master.gain.value=hushed?0:.40;
    dry=ctx.createGain();dry.gain.value=.82;wet=ctx.createGain();wet.gain.value=.21;
    stutter=createStutter(ctx,tempo,voices.length);
    stutter.output.connect(dry);stutter.output.connect(wet);
    stutter.setEnabled(stutterEnabled);
    stutter.setRandom(randomEnabled);
    reverb=ctx.createConvolver();
    rooms={};reverb.buffer=roomForCharacter();
    spaceEffect=createSpaceEffect(ctx,reverb,effects,tempo);
    dry.connect(master);wet.connect(spaceEffect.input);spaceEffect.output.connect(master);
    compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=15;compressor.ratio.value=5;compressor.attack.value=.008;compressor.release.value=.22;
    analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.72;
    ambience=createAmbience(ctx);ambience.out.connect(master);
    master.connect(compressor);compressor.connect(analyser);analyser.connect(ctx.destination);
    for(const [key,p] of Object.entries(VOICE_PROFILES)){
      if(p.engine||p.choral||p.sampled||p.tone)continue;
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
  if(profile().tone){v.audio=createSpaceVoice(ctx,profile().tone,v.i,{hz:hzOf(v.y),x:v.x});v.audio.panner.connect(stutter.inputs[v.i]);rebalance();return}

  if(profile().sampled){
    v.audio=bank?createChantVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,tempo,talk:talkEnabled},bank):createChoirVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,y:v.y,formants:vowelFreq(v.x)});
    v.audio.panner.connect(stutter.inputs[v.i]);rebalance();return;
  }
  if(profile().choral){
    v.audio=createChoirVoice(ctx,v.i,{hz:hzOf(v.y),x:v.x,y:v.y,formants:vowelFreq(v.x)});
    v.audio.panner.connect(stutter.inputs[v.i]);rebalance();return;
  }
  if(profile().engine){
    v.audio=createDigitalVoice(ctx,profile().engine,v.i,{hz:hzOf(v.y),x:v.x,talk:talkEnabled});
    v.audio.panner.connect(stutter.inputs[v.i]);rebalance();return;
  }
  const source=ctx.createOscillator(),layer=ctx.createOscillator(),layerGain=ctx.createGain(),sum=ctx.createGain(),out=ctx.createGain(),panner=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  source.setPeriodicWave(waves[character]);layer.setPeriodicWave(waves[character]);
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
  out.gain.value=0;out.connect(ring);ring.connect(panner);panner.connect(stutter.inputs[v.i]);
  if(panner.pan)panner.pan.value=(v.x-.5)*.74;
  source.start();layer.start();fundamental.start();lfo.start();
  v.audio={source,layer,fundamental,lfo,vib,layerGain,sum,out,panner,resonators,fg,ring,ringOsc,ringDepth};
  rebalance();updateVoice(v);
}
function rebalance(){const n=voices.filter(v=>v.active).length;const gain=.43*(profile().level||1)/Math.sqrt(Math.max(1,randomEnabled&&stutterEnabled?1:n));voices.forEach(v=>{if(v.active&&v.audio)param(v.audio.out.gain,gain,profile().attack)})}
function updateVoice(v){
  if(!v.audio||!v.active)return;
  const a=v.audio,p=profile(),hz=hzOf(v.y);
  if(a.spaceVoice){a.update({hz,x:v.x});return}
  if(a.chant){a.update({hz,x:v.x,tempo,talk:talkEnabled});return}
  if(a.choir){a.update({hz,x:v.x,y:v.y,formants:vowelFreq(v.x)});return}
  if(a.digital){a.update({hz,x:v.x,talk:talkEnabled});return}
  const fs=vowelFreq(v.x).map(f=>f*p.formantScale);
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
      $('instruction').textContent='LOADING CHANT VOICES';
      try{bank=await loadChantSamples(session,new URL('samples/',document.baseURI))}catch{notify('CHANT recordings unavailable. Using the local choir synth.')}
    }
    if(ctx!==session||token!==v.startToken||document.hidden)return;
    v.active=true;needsSeparation=true;makeVoice(v,bank);renderVoice(v);updateStatus();$('instruction').textContent='DRAG TO MODULATE';
    $('audioPower').textContent='SOUND ON';
  }catch(e){v.active=false;v.audio=null;renderVoice(v);updateStatus();notify('Tap ENABLE SOUND to restart audio, then tap a shape.');console.error(e)}
  finally{if(token===v.startToken)v.starting=false}
}
$('audioPower').addEventListener('click',async()=>{
  await recorder?.stop();recorder=undefined;
  const selected=voices.filter(v=>v.active);stopAll();
  ambience?.stop();ambience=undefined;const previous=ctx;ctx=undefined;previous?.close().catch(()=>{});
  if(initAudio())resumeAudio(ctx).then(()=>{selected.forEach(startVoice);$('audioPower').textContent='SOUND ON'}).catch(()=>notify('Safari paused audio. Tap ENABLE SOUND again.'));
});
function toggle(v){if(v.starting){v.startToken++;v.starting=false;return}v.active?stopVoice(v):startVoice(v)}
function stopAll(){voices.forEach(v=>{v.startToken=(v.startToken||0)+1;v.starting=false;if(v.active)stopVoice(v,true)});if(ctx)releasing.forEach(a=>{param(a.out.gain,0,.007);if(a.stop)a.stop(ctx.currentTime+.06);else [a.source,a.layer,a.fundamental,a.lfo,a.ringOsc].forEach(o=>{try{o.stop(ctx.currentTime+.06)}catch{}})});updateStatus()}
function toggleHush(){
  if(!experienceStarted){
    experienceStarted=true;hushed=false;ambienceEnabled=true;
    if(!stutterEnabled)$('stutterToggle').click();
    if(!randomEnabled)$('randomToggle').click();
    if(!driftEnabled)$('driftToggle').click();
    Object.values(effects).forEach(effect=>effect.enabled=true);saveEffects();
    applyControls();voices.forEach(startVoice);updateStatus();return;
  }
  hushed=!hushed;applyControls();voices.forEach(renderVoice);updateStatus();
  if(!hushed&&ctx&&voices.some(v=>v.active))resumeAudio(ctx).catch(()=>notify('Tap SOUND ON to resume Safari audio.'));
}
function updateStatus(){
  const active=voices.filter(v=>v.active);if(stutter)stutter.setActiveVoices(active.map(v=>v.i));
  const n=active.length;$('count').textContent=n+' / '+voices.length;$('activity').textContent=hushed?'HUSHED':'SINGING';
  $('hushCount').textContent=!experienceStarted?'START':hushed?'ON':'OFF';$('hush').setAttribute('aria-pressed',String(hushed));
  $('status').classList.toggle('singing',n>0&&!hushed);
  if(n===0)$('instruction').textContent='TAP A SHAPE TO BEGIN';
}
function applyControls(){
  $('ambienceToggle').textContent='AMBIENCE '+(ambienceEnabled?'ON':'OFF');$('ambienceToggle').setAttribute('aria-pressed',String(ambienceEnabled));
  $('ambienceValue').textContent=Math.round(ambienceAmount*100)+'%';$('ambienceAmount').value=Math.round(ambienceAmount*100);
  $('ambienceAmount').setAttribute('aria-valuetext',Math.round(ambienceAmount*100)+' percent, '+AMBIENCE_THEMES[character].color+' noise');
  ambience?.update(character,ambienceEnabled,ambienceAmount);

  const vol=+$('volume').value/100;
  $('volumeValue').textContent=Math.round(vol*100)+'%';
  $('volume').style.background='linear-gradient(to right,#efcf7b '+vol*100+'%,#353b32 '+vol*100+'%)';
  for(const [mode,effect] of Object.entries(effects)){
    const value=Math.round(effect.amount*100),slider=$(mode+'Amount'),button=$(mode+'Toggle');
    slider.value=value;slider.style.background='linear-gradient(to right,#efcf7b '+value+'%,#353b32 '+value+'%)';
    $(mode+'Value').textContent=value+'%';button.textContent=mode.toUpperCase()+' '+(effect.enabled?'ON':'OFF');button.setAttribute('aria-pressed',String(effect.enabled));
  }
  if(ctx&&master){param(master.gain,hushed?0:vol);param(dry.gain,.85);param(wet.gain,.78);spaceEffect.update(effects,tempo)}
}
$('volume').addEventListener('input',applyControls);
$('ambienceToggle').addEventListener('click',()=>{ambienceEnabled=!ambienceEnabled;initAudio();applyControls()});
$('ambienceAmount').addEventListener('input',()=>{ambienceAmount=+$('ambienceAmount').value/100;ambienceEnabled=true;initAudio();applyControls()});
for(const mode of Object.keys(effects)){
  $(mode+'Toggle').addEventListener('click',()=>{effects[mode].enabled=!effects[mode].enabled;saveEffects();applyControls()});
  $(mode+'Amount').addEventListener('input',()=>{effects[mode].amount=+$(mode+'Amount').value/100;effects[mode].enabled=true;saveEffects();applyControls()});
}
function setCharacter(next){
  if(!VOICE_PROFILES[next]||next===character)return;
  const active=voices.filter(v=>v.active||v.starting);active.forEach(v=>stopVoice(v,false,.12));
  character=next;applyControls();$('voiceProfile').value=next;$('articulation').hidden=!(profile().engine||profile().sampled);
  if(ctx&&reverb){const generation=++roomGeneration,session=ctx;param(wet.gain,0,.018);setTimeout(()=>{if(ctx!==session||generation!==roomGeneration)return;reverb.buffer=roomForCharacter();param(wet.gain,.78,.12)},65)}
  voices.forEach(renderVoice);active.forEach(startVoice);
  document.querySelectorAll('.pitch-labels span').forEach((e,i)=>e.textContent=noteOf(i/4));
}
$('voiceProfile').addEventListener('change',()=>setCharacter($('voiceProfile').value));
$('articulation').addEventListener('click',()=>{
  talkEnabled=!talkEnabled;$('articulation').textContent=talkEnabled?'TALK':'HOLD';
  $('articulation').setAttribute('aria-pressed',String(talkEnabled));voices.forEach(updateVoice);
});
$('driftToggle').addEventListener('click',()=>{
  driftEnabled=!driftEnabled;$('driftToggle').textContent='DRIFT '+(driftEnabled?'ON':'OFF');
  $('driftToggle').setAttribute('aria-pressed',String(driftEnabled));
  voices.forEach(v=>{v.vx=0;v.vy=0});
});
$('driftRate').addEventListener('input',()=>driftSpeed=+$('driftRate').value/100);
function commitTempo(){clearTimeout(tempoTimer);if(stutter)stutter.setTempo(tempo);if(spaceEffect)spaceEffect.update(effects,tempo);voices.forEach(updateVoice)}
$('tempo').addEventListener('input',()=>{
  tempo=+$('tempo').value;$('tempoValue').textContent=tempo+' BPM';
  $('tempo').setAttribute('aria-valuetext',tempo+' beats per minute');
  clearTimeout(tempoTimer);tempoTimer=setTimeout(commitTempo,80);
});
$('tempo').addEventListener('change',commitTempo);
$('stutterToggle').addEventListener('click',()=>{
  stutterEnabled=!stutterEnabled;
  $('stutterToggle').textContent='STUTTER '+(stutterEnabled?'ON':'OFF');
  $('stutterToggle').setAttribute('aria-pressed',String(stutterEnabled));
  if(stutter)stutter.setEnabled(stutterEnabled);
  $('randomToggle').disabled=!stutterEnabled;
  $('randomToggle').title=stutterEnabled?'Stagger active voices on the shared rhythm':'Enable Stutter to stagger active voices';
  rebalance();
});
$('randomToggle').addEventListener('click',()=>{
  randomEnabled=!randomEnabled;
  $('randomToggle').textContent='RANDOM '+(randomEnabled?'ON':'OFF');
  $('randomToggle').setAttribute('aria-pressed',String(randomEnabled));
  if(stutter)stutter.setRandom(randomEnabled);
  rebalance();
});
function applyPreset(value){
  const preset=validatePreset(value);
  voices.forEach(v=>stopVoice(v,false,.2));experienceStarted=true;
  setCharacter(preset.character);talkEnabled=preset.talk;
  $('articulation').textContent=talkEnabled?'TALK':'HOLD';$('articulation').setAttribute('aria-pressed',String(talkEnabled));
  $('volume').value=Math.round(preset.volume*100);tempo=preset.tempo;$('tempo').value=tempo;$('tempoValue').textContent=tempo+' BPM';$('tempo').setAttribute('aria-valuetext',tempo+' beats per minute');
  stutterEnabled=preset.stutter;randomEnabled=preset.random;driftEnabled=preset.drift;driftSpeed=preset.driftSpeed;driftTime=0;
  for(const [id,enabled,label] of [['stutterToggle',stutterEnabled,'STUTTER'],['randomToggle',randomEnabled,'RANDOM'],['driftToggle',driftEnabled,'DRIFT']]){
    $(id).textContent=label+' '+(enabled?'ON':'OFF');$(id).setAttribute('aria-pressed',String(enabled));
  }
  $('randomToggle').disabled=!stutterEnabled;$('randomToggle').title=stutterEnabled?'Stagger active voices on the shared rhythm':'Enable Stutter to stagger active voices';$('driftRate').value=Math.round(driftSpeed*100);
  for(const mode of Object.keys(effects))Object.assign(effects[mode],preset.effects[mode]);saveEffects();
  ambienceEnabled=preset.ambience.enabled;ambienceAmount=preset.ambience.amount;
  voices.forEach((v,i)=>{const p=preset.voices[i];v.x=p.x;v.y=p.y;v.vx=v.vy=v.motion=0;v.drag=null;v.el.classList.remove('dragging')});needsSeparation=true;
  if(initAudio()){stutter.setEnabled(stutterEnabled);stutter.setRandom(randomEnabled);commitTempo();applyControls();layout();preset.voices.forEach((v,i)=>{if(v.active)startVoice(voices[i])})}
  updateStatus();notify(hushed?'CALM loaded. Unhush to listen.':'CALM: DREAM · slow Drift · soft pink ambience');
}
$('calm').addEventListener('click',()=>applyPreset(calmPreset('dream')));
function recordTime(seconds){const total=Math.floor(seconds);$('recordTime').textContent=String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')}
function getRecorder(){
  return recorder??=createWavRecorder(ctx,compressor,{
    onState(state){const active=state!=='idle';$('record').textContent=state==='starting'?'STARTING':state==='stopping'?'SAVING':active?'STOP':'RECORD';$('record').setAttribute('aria-pressed',String(active));$('record').setAttribute('aria-label',active?'Stop and save recording':'Record audio');$('record').disabled=state==='stopping'},
    onTime:recordTime,
    onComplete(file,name){
      if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=URL.createObjectURL(file);const link=$('recordDownload');link.href=recordingUrl;link.download=name;link.hidden=false;link.textContent='DOWNLOAD WAV';link.click();link.title=name;notify('WAV ready. Use DOWNLOAD WAV to save it again.');
    },
    onError(error){notify(error.message||'Unable to record audio. Try again.')},
  });
}
$('record').addEventListener('click',async()=>{
  if(recorder&&recorder.state!=='idle'){await recorder.stop();return}
  if(!initAudio())return;
  try{await resumeAudio(ctx);recordTime(0);await getRecorder().start(recordingFilename(character,tempo))}catch{notify('Tap SOUND ON to enable audio before recording.')}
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
  const r=grid.getBoundingClientRect();
  const base=clamp(Math.min(r.width*.26,r.height*(r.width>600?.44:.25)),62,155);
  voices.forEach(v=>{v.el.style.setProperty('--size',clamp(base*sizes[v.i],62,155)+'px');v.size=v.el.offsetWidth;v.sculpture.resize(v.size);constrain(v);renderVoice(v);updateVoice(v)});
  stepDrift(voices,r.width,r.height,.08,driftTime,driftSpeed,false);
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
document.addEventListener('keydown',ev=>{
  if(ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.matches('input,textarea,select')||$('dialog').open)return;
  if(/^[1-7]$/.test(ev.key)){ev.preventDefault();toggle(voices[Number(ev.key)-1])}
  else if(ev.code==='Space'){ev.preventDefault();toggleHush()}
  else if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();const keys=Object.keys(VOICE_PROFILES),index=keys.indexOf(character);setCharacter(keys[(index+(ev.key==='ArrowRight'?1:-1)+keys.length)%keys.length])}
});
window.addEventListener('pagehide',()=>{recorder?.stop();stopAll();if(ctx)ctx.suspend().catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.hidden){recorder?.stop();stopAll()}ambience?.update(character,ambienceEnabled&&!document.hidden,ambienceAmount)});
const visuals={
  about:{title:'About HELLA.VOX',html:'<p>Seven geometric voices, one impossible choir. HELLA.VOX is a browser-native vocal synthesizer. All seven voices share a beat-synced stutter with a four-bar pattern of changing chops, accents, and fills. Choose ROBOT, DREAM, DARK CHOIR, DROID, COMPUTER, BINARY, CHANT, THEREMIN, DEEP SPACE, or SPACE RADIO for the whole instrument. CHANT combines CC0 human vowel recordings with synthesized ritual syllables; TALK follows the tempo, while HOLD sustains the voices. THEREMIN uses smooth continuous pitch and gentle vibrato. DEEP SPACE layers soft low oscillators; SPACE RADIO uses mellow electronic tones. Theme-matched pink, brown or filtered white ambience starts quietly with the full experience, has an independent level and bypass, and fades slowly when sounds change. The compact sample bank loads only when CHANT is first played. BINARY sends two-tone data bursts with contrasting low/high symbols. DARK CHOIR layers three imperfect singers, vowel-shaped breath, and a quiet dissonant shadow; its pitches move freely, and Reverb becomes a darker cathedral tail. DROID uses sliding analog-style chirps; COMPUTER uses shorter electronic bleeps. Their TALK / HOLD switch chooses changing phrases with pauses or a sustained, playable tone. Stutter starts off for sustained sound; enable it for rhythmic chops and sweep the tempo from 20 to 320 BPM. RANDOM staggers the active voices across the same pattern; turn it off to play them together. The wireframe shapes expand, move, and contract with their own vocal hits.</p><p>Tap a voice to sustain it. Tap again to silence it. Move vertically to change pitch and horizontally to morph between four vowel sounds. Mix Reverb, Echo and Delay together using their individual amount sliders. Each ON/OFF button preserves its amount, including after reloading. Reverb adds room ambience, Echo gives quarter-note repeats, and Delay gives dotted-eighth stereo repeats. Echo and Delay follow the tempo. DRIFT moves all seven shapes through a shared flow, gently steering around their neighbors as pitch and vowel morph at its own speed; only enabled voices sing. Throw a shape to add momentum: it bounces off walls and transfers energy to its neighbors, then settles back into Drift or comes to rest. Use Scramble for new positions. The first HUSH click or Space press starts all seven voices, rhythm, Drift and effects. Later presses mute or unmute without clearing settings. Left/right arrows cycle through the sound characters.</p><p>Keys 1–7 toggle voices. Focus a voice and use up/down arrows to change pitch; left/right arrows switch sound characters. CALM loads three sustained DREAM voices, slow Drift, Stutter off, soft Reverb and quiet pink ambience. Hush stays muted if already on. RECORD captures your instrument output, including effects and ambience, as a stereo WAV. Press STOP to download; each take has a UTC timestamp and unique ID. Recordings stop and save after five minutes or when the tab is hidden. DOWNLOAD WAV keeps the most recent take available. No microphone or account is required.</p>'},
  credits:{title:'Credits',html:'<p>Concept: dicanomi / Jeffrey Willis<br>Built for HELLA.RICH / NODE_1956</p><p>Independent Web Audio synthesis and interface. CHANT includes CC0 vocal recordings by Karoryfer Samples from the <a href="https://github.com/sfzinstruments/legato_vocal_tutorial" target="_blank" rel="noopener noreferrer">legato vocal tutorial</a>, processed for this instrument. Other sounds are generated in your browser.</p>'}
};
let dialogReturn;
function showDialog(kind){dialogReturn=document.activeElement;$('dialogTitle').textContent=visuals[kind].title;$('dialogContent').innerHTML=visuals[kind].html;$('dialog').showModal()}
$('about').addEventListener('click',()=>showDialog('about'));$('credits').addEventListener('click',()=>showDialog('credits'));
$('closeDialog').addEventListener('click',()=>$('dialog').close());$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});$('dialog').addEventListener('close',()=>dialogReturn?.focus());
const full=$('fullscreen');
if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled){full.hidden=true}
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Fullscreen is unavailable in this browser. VOX still fills the viewport.')}});
document.addEventListener('fullscreenchange',()=>{full.innerHTML=document.fullscreenElement?'⛶ <span>EXIT FULLSCREEN</span>':'⛶ <span>FULLSCREEN</span>';full.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')});
function canvasFit(c){const r=c.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);c.width=Math.max(1,Math.round(r.width*ratio));c.height=Math.max(1,Math.round(r.height*ratio));return c.getContext('2d')}
function drawDust(){
  const c=$('dust'),g=canvasFit(c);let seed=1956;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<Math.min(180,Math.floor(c.width*c.height/9000));i++){const x=rand()*c.width,y=rand()*c.height;g.fillStyle=rand()>.92?'#b0b9a8':'#596451';g.globalAlpha=.25+rand()*.5;g.beginPath();g.arc(x,y,.35+rand()*1.15,0,Math.PI*2);g.fill()}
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
  if(driftEnabled||needsSeparation||voices.some(v=>v.drag||v.motion)){
    if(driftEnabled)driftTime+=elapsed/1000;const rect=grid.getBoundingClientRect();
    stepDrift(voices,rect.width,rect.height,elapsed/1000,driftTime,driftSpeed,driftEnabled);needsSeparation=false;
    voices.forEach(v=>{renderVoice(v);updateVoice(v)});
  }
  voices.forEach(v=>{
    const expression=v.audio?.getEnvelope?v.audio.getEnvelope(at):.45+.25*Math.sin(time/650+v.i);
    const target=v.active&&!hushed?(sync?stutter.getEnvelope(v.i,at)*(v.audio?.getEnvelope?expression:1):expression):0;
    v.breath??={value:0,velocity:0};v.pulse=stepBreath(v.breath,target,elapsed/1000);
    v.el.style.setProperty('--pulse',v.pulse.toFixed(3));
    v.sculpture.draw(time,v.pulse,v.active,v.hover||Boolean(v.drag),reducedMotion.matches);
  });
}
let lastScopeFrame=0,lastSculptureFrame=0;
function drawScope(time=0){
  requestAnimationFrame(drawScope);
  if(!document.hidden&&time-lastSculptureFrame>=1000/(reducedMotion.matches?10:30)){drawSculptures(time);lastSculptureFrame=time;}
  // The waveform stays live at 30fps; idle and hidden tabs avoid canvas work.
  const interval=voices.some(v=>v.active)?1000/30:250;
  if(document.hidden||time-lastScopeFrame<interval||!scopeG)return;
  lastScopeFrame=time;
  let g=scopeG,w=scope.width,h=scope.height;g.clearRect(0,0,w,h);g.strokeStyle='#273027';g.lineWidth=1;g.beginPath();for(let i=1;i<4;i++){g.moveTo(0,i*h/4);g.lineTo(w,i*h/4)}for(let i=1;i<8;i++){g.moveTo(i*w/8,0);g.lineTo(i*w/8,h)}g.stroke();
  if(analyser&&ctx?.state==='running')analyser.getFloatTimeDomainData(data);else data.fill(0);
  let rms=0;for(let i=0;i<data.length;i++)rms+=data[i]*data[i];rms=Math.sqrt(rms/data.length);
  const db=20*Math.log10(Math.max(rms,1e-8));$('level').textContent=db<-75?'−∞ dB':Math.round(db)+' dB';
  g.strokeStyle=rms>.0001?'#e8cc80':'#737f69';g.lineWidth=Math.max(1,w/300);g.beginPath();
  for(let i=0;i<512;i++){let x=i/511*w,y=h/2-clamp(data[i]*2.3,-.95,.95)*h/2;i===0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
}
applyControls();updateStatus();layout();drawScope();

document.documentElement.dataset.voxReady="true";
