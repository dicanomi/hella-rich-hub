import {createSpaceEffect} from './space.js';
import {DRUM_KITS,DRUM_SOUNDS,loadDrumSample,createDrumVoice} from './drum-kits.js';
import {STARTER_PATTERNS,applyStarterPattern} from './sequence-patterns.js';
import {createStepClock} from './sequencer.js';
import {createSequencerPanel} from './sequencer-panel.js';

// Independent rows, sample voices and mixer. Creature state never enters this module.
function createKitTrack({getHarmony,getAudio,getTempo,setTempo,isPlaying,nextBar,notify,onEditEffects,onRename,onDelete,onSelect},host,index,initialKit="808",active=false,starter="house"){
 const prefix=`kit${index}-`;
 const rows=DRUM_KITS[initialKit].map(theme=>({theme,steps:Array(16).fill(0),mute:false,solo:false}));
 applyStarterPattern(rows,starter);
 let evolve=false,enabled=active,level=.6,fx=.2,swing=STARTER_PATTERNS[starter].swing,randomness=0,session,clock,bus,send,direct,voices=[],generation=0,pending=false,output,space,kitName=initialKit;
 const effects={reverb:{enabled:true,amount:.25},echo:{enabled:false,amount:.2},delay:{enabled:false,amount:.2}};
 const details=document.createElement('details');details.className='percussion-rack';
 details.innerHTML=`<summary class="kit-summary"><span class="kit-name">Kit ${initialKit}</span></summary>`;details.open=false;details.querySelector('summary').addEventListener('click',event=>{event.preventDefault();if(!event.target.closest('button'))onSelect(index)});
 const face=document.getElementById('sequenceCanvas').cloneNode(true);face.hidden=false;face.setAttribute('aria-label','Percussion sequencer');
 face.querySelector('#sequenceRows').replaceChildren();face.querySelector('.sequence-note-editor')?.remove();face.querySelectorAll('.seq-kit-label').forEach(el=>el.hidden=false);
 face.querySelectorAll('[id]').forEach(el=>el.id=prefix+el.id);face.id=prefix+'sequenceCanvas';
 face.querySelectorAll('[for]').forEach(el=>el.htmlFor=prefix+el.htmlFor);
 details.append(face);host.append(details);
 const root={createElement:tag=>document.createElement(tag),getElementById:id=>details.querySelector('#'+prefix+id)};
 const get=root.getElementById;
 get('catchPattern').hidden=true;
 get('seqPattern').replaceChildren(new Option('Load pattern',''),...Object.entries(STARTER_PATTERNS).map(([key,p])=>new Option(p.label,key)));
 get('seqKit').value=initialKit;get('seqPattern').value=starter;
 get('seqKit').setAttribute('aria-label','Percussion kit');get('seqPattern').setAttribute('aria-label','Percussion starting pattern');
 get('seqTempo').setAttribute('aria-label','Percussion tempo');get('seqRandomness').setAttribute('aria-label','Percussion randomness');get('seqSwing').setAttribute('aria-label','Percussion swing');
 const toolbar=face.querySelector('.sequence-toolbar'),power=document.createElement('button');power.textContent='⏻';power.setAttribute('aria-label','Enable percussion');power.setAttribute('aria-pressed',String(enabled));details.querySelector('summary').append(power);
 const remove=document.createElement('button');remove.textContent='×';remove.setAttribute('aria-label','Delete kit');remove.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();onDelete(index)});details.querySelector('summary').append(remove);
 const editEffects=document.createElement('button');editEffects.textContent='Effects';editEffects.setAttribute('aria-label','Edit effects');editEffects.addEventListener('click',()=>onEditEffects(index));toolbar.append(editEffects);
 for(const [key,label,value] of [['Level','Level',60],['FX','FX',20]]){
  const control=document.createElement('div');control.className='seq-random-control seq-swing-control kit-'+key.toLowerCase();
  control.innerHTML=`<div class="dial" style="--value:${value/100}"><span class="dial-ring" aria-hidden="true"></span><span class="dial-face" aria-hidden="true"><span class="dial-pointer"></span></span><input class="dial-input" type="range" min="0" max="100" value="${value}" aria-label="Percussion ${label.toLowerCase()}"></div><label>${label} <output>${value}%</output></label>`;
  control.querySelector('input').addEventListener('input',e=>{const amount=+e.target.value/100;if(key==='Level')level=amount;else fx=amount;control.querySelector('output').textContent=e.target.value+'%';control.querySelector('.dial').style.setProperty('--value',amount);mix()});toolbar.append(control);
 }
 const mixer=document.createElement('div');mixer.className='kit-mixer';toolbar.querySelectorAll('.seq-random-control').forEach(control=>mixer.append(control));editEffects.hidden=true;mixer.append(editEffects);toolbar.append(mixer);
 function mix(){if(!session)return;output.gain.setTargetAtTime(enabled&&isPlaying()?level:0,session.currentTime,.015);send.gain.setTargetAtTime(fx,session.currentTime,.015);space.update(effects,getTempo())}
 function stop(){generation++;pending=false;clock?.stop();voices.forEach(v=>v?.stop(session.currentTime));if(output)output.gain.setTargetAtTime(0,session.currentTime,.015)}
 function dispose(){stop();voices.forEach(v=>v?.disconnect());voices=[];bus?.disconnect();send?.disconnect();direct?.disconnect();space?.disconnect();output?.disconnect();clock=bus=send=direct=session=output=space=undefined}
 async function prepare(){
  const audio=getAudio();if(!audio)return false;
  if(session!==audio.context){dispose();session=audio.context;bus=session.createGain();bus.gain.value=1;direct=session.createGain();send=session.createGain();output=session.createGain();output.gain.value=0;
   const room=session.createConvolver();room.buffer=audio.impulse;space=createSpaceEffect(session,room,effects,getTempo());
   bus.connect(direct);direct.connect(output);bus.connect(send);send.connect(space.input);space.output.connect(output);output.connect(audio.output);
   clock=createStepClock(session,{getRows:()=>rows,getTempo,lookAhead:.25,getSwing:()=>swing,getRandomness:()=>randomness,onStep:(i,at,duration,velocity,pitch)=>voices[i]?.trigger(at,duration,220*2**(pitch/12),velocity*(evolve?.7+.2*Math.sin(at*.17+i*1.9)+Math.random()*.1:1))});
  }
  pending=true;const token=++generation,context=session;
  const loaded=await Promise.all(rows.map(row=>loadDrumSample(context,row.theme)));
  if(token!==generation||context!==session)return false;
  voices.forEach(v=>{v.stop(context.currentTime);v.disconnect()});
  voices=loaded.map((buffer,i)=>{const voice=createDrumVoice(context,rows[i].theme,buffer,details,getHarmony);voice.out.gain.value=.65;voice.panner.connect(bus);return voice});return true;
 }
 async function sync(){
  get('seqTempo').value=getTempo();
  if(!enabled||!isPlaying()){if(clock?.running||pending)stop();mix();return}
  if(clock?.running){mix();return}if(pending)return;
  pending=true;try{if(await prepare()){mix();clock.start(nextBar(session.currentTime+.06))}}catch{enabled=false;power.setAttribute('aria-pressed','false');notify('Percussion could not load. Try again.')}finally{pending=false}
 }
 async function reload(){stop();await sync()}
 power.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();enabled=!enabled;power.setAttribute('aria-pressed',String(enabled));sync()});
 const panel=createSequencerPanel(root,rows,['Kick','Snare','Clap','Hat','Open hat','Tom','Perc'],['#cf8e80','#c5a780','#8bb29c','#84aabb','#a7ad7b','#b3988a','#a5acae'],{
  soundOptions:DRUM_SOUNDS,showSculptures:false,idPrefix:prefix,
  onSwing:value=>swing=value,onRandomness:value=>randomness=value,
  onKit:key=>{kitName=key;onRename();DRUM_KITS[key].forEach((sound,i)=>rows[i].theme=sound);panel.refresh();reload()},
  onPattern:key=>{const p=STARTER_PATTERNS[key];if(!p)return;evolve=false;randomness=0;get('seqRandomness').value=0;get('seqRandomValue').textContent='0%';get('seqRandomness').closest('.dial').style.setProperty('--value',0);applyStarterPattern(rows,key);setTempo(p.tempo);swing=p.swing;panel.setSwing(swing);panel.refresh()},
  onTempo:setTempo,onCatch:()=>{},onTheme:()=>{kitName=rows.every(r=>r.theme.startsWith('808-'))?'808':rows.every(r=>r.theme.startsWith('909-'))?'909':'Custom';onRename();reload()},
  onRowsChanged:()=>{const solo=rows.some(r=>r.solo);rows.forEach((r,i)=>{if(r.mute||(solo&&!r.solo)){voices[i]?.stop(session.currentTime);clock?.cancelRow(i)}})},
  onAudition:()=>{},
 });
 panel.setSwing(swing);get('seqRandomness').value=0;get('seqRandomValue').textContent='0%';get('seqRandomness').closest('.dial').style.setProperty('--value',0);
 details.querySelectorAll('[aria-label]').forEach(el=>el.dataset.baseLabel=el.getAttribute('aria-label'));
 function loadScene(scene){
  stop();enabled=true;evolve=true;kitName=scene.kit;onRename();for(const mode of ['reverb','echo','delay'])effects[mode]={...scene.effects?.[mode]||{enabled:mode==='reverb',amount:.25}};level=scene.level;fx=scene.fx;swing=scene.swing;randomness=scene.randomness;
  DRUM_KITS[scene.kit].forEach((theme,i)=>{Object.assign(rows[i],{theme,steps:[...scene.steps[i]],chances:scene.steps[i].map((v,s)=>v?(i===0&&s===0?.95:scene.chance):1),pitches:Array(16).fill(0),mute:false,solo:false})});
  power.setAttribute('aria-pressed','true');panel.setSwing(swing);
  get('seqRandomness').value=Math.round(randomness*100);get('seqRandomValue').textContent=Math.round(randomness*100)+'%';get('seqRandomness').closest('.dial').style.setProperty('--value',randomness);
  for(const [label,value] of [['level',level],['fx',fx]]){const input=details.querySelector(`[data-base-label="Percussion ${label}"]`);input.value=Math.round(value*100);input.closest('.seq-random-control').querySelector('output').textContent=Math.round(value*100)+'%';input.closest('.dial').style.setProperty('--value',value)}
  panel.refresh();sync();
 }
 function snapshot(){return {kit:kitName,rows:rows.map(r=>({...r})),enabled,level,fx,swing,randomness,evolve,effects:structuredClone(effects),pattern:get('seqPattern').value,open:details.open}}
 function restore(s){
  if(!Array.isArray(s.rows)||s.rows.length!==7||!s.rows.every(r=>DRUM_SOUNDS[r.theme]&&r.steps?.length===16))return;
  rows.forEach((r,i)=>Object.assign(r,s.rows[i]));kitName=s.kit;enabled=!!s.enabled;level=s.level;fx=s.fx;swing=s.swing;randomness=s.randomness;evolve=!!s.evolve;
  Object.assign(effects,s.effects);power.setAttribute('aria-pressed',String(enabled));get('seqKit').value=kitName;get('seqPattern').value=s.pattern||'';panel.setSwing(swing);
  get('seqRandomness').value=Math.round(randomness*100);get('seqRandomValue').textContent=Math.round(randomness*100)+'%';get('seqRandomness').closest('.dial').style.setProperty('--value',randomness);
  for(const [name,value] of [['level',level],['fx',fx]]){const input=details.querySelector(`[data-base-label="Percussion ${name}"]`);input.value=Math.round(value*100);input.closest('.seq-random-control').querySelector('output').textContent=Math.round(value*100)+'%';input.closest('.dial').style.setProperty('--value',value)}
  details.dataset.seqOpen=String(s.open);details.open=document.documentElement.dataset.canvas!=='seq'||s.open;panel.refresh();
 }
 return {retune(){voices.forEach(v=>v?.retune?.())},snapshot,restore,setSelected(selected){details.open=selected;details.classList.toggle('selected',selected)},setMode(){},id:index,get baseName(){return 'Kit '+kitName},setName(name){details.querySelector('.kit-name').textContent=name;details.querySelectorAll('[data-base-label]').forEach(el=>el.setAttribute('aria-label',name+': '+el.dataset.baseLabel))},remove(){enabled=false;dispose();details.remove()},sync,stop,dispose,loadScene,effects,updateEffects:mix,disable(){enabled=false;power.setAttribute('aria-pressed','false');stop()},nextBar:at=>clock?.running?clock.nextBar(at):null,draw(time,at,reduced){if(details.open)panel.draw(time,rows.map((_,i)=>clock?.pulse(i,at)||0),clock?.position(at)??-1,reduced)}};
}

export function createPercussion(options){
 const host=document.createElement('section');host.className='percussion-stack';host.setAttribute('aria-label','Percussion tracks');
 const instrument=document.querySelector('.instrument'),workspace=document.createElement('section'),soundSlot=document.createElement('div'),soundTab=document.createElement('button');
 workspace.className='sequence-workspace';workspace.setAttribute('aria-label','Arrangement layers');soundSlot.className='sequence-sound-slot selected';soundTab.className='sounds-tab';soundTab.textContent='Sounds';soundTab.setAttribute('aria-pressed','true');soundTab.hidden=true;soundTab.addEventListener('click',()=>focus(null));instrument.before(workspace);const soundHeading=document.createElement('h2');soundHeading.className='sounds-heading';soundHeading.textContent='Sounds';soundSlot.append(soundTab,soundHeading,instrument);workspace.append(soundSlot,host);
 let selected=null,motion=[];
 function focus(id){
  const slots=[soundSlot,...host.querySelectorAll('.percussion-rack')],widths=slots.map(s=>s.getBoundingClientRect().width);motion.forEach(a=>a.cancel());motion=[];
  selected=id;soundSlot.classList.toggle('selected',id===null);soundTab.setAttribute('aria-pressed',String(id===null));soundTab.hidden=id===null;soundHeading.hidden=id!==null;tracks.forEach(t=>t.setSelected(t.id===id));options.onFocusEffects?.(id);
  if(document.documentElement.dataset.canvas!=='seq'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const targets=slots.map(s=>s.getBoundingClientRect().width);
  slots.forEach((slot,i)=>{motion.push(slot.animate([{flex:`0 0 ${widths[i]}px`,minWidth:'0px'},{flex:`0 0 ${targets[i]}px`,minWidth:'0px'}],{duration:200,easing:'cubic-bezier(.22,.75,.25,1)'}));if(slot.classList.contains('selected')||slot.open){const body=slot.querySelector('.sequence-canvas');if(body){motion.push(body.animate([{width:targets[i]+'px'},{width:targets[i]+'px'}],{duration:200}));motion.push(body.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,delay:40,fill:'backwards',easing:'ease-out'}))}}});
 }


 const tracks=new Map(),add=document.createElement('button');let nextId=1,nextKit='808',next909='mills';add.className='add-kit-track';add.textContent='+';add.setAttribute('aria-label','Add kit track');add.title='Add kit track';
 function rename(){const counts=new Map(),items=[];for(const track of tracks.values()){const n=(counts.get(track.baseName)||0)+1;counts.set(track.baseName,n);const name=track.baseName+(n>1?' · '+n:'');track.setName(name);items.push({id:track.id,name})}options.onTracksChanged?.(items)}
 function addTrack(active=false,restoredKit){const id=nextId++,kit=restoredKit||nextKit;nextKit=kit==='808'?'909':'808';const starter=kit==='909'?next909:'house';if(kit==='909')next909=next909==='mills'?'hawtin':'mills';const track=createKitTrack({...options,onRename:rename,onSelect:focus,onDelete:id=>{tracks.get(id)?.remove();tracks.delete(id);if(selected===id)focus(null);rename()},nextBar:at=>options.nextBar(at)??[...tracks.values()].map(t=>t.nextBar(at)).find(t=>t!==null)??at},host,id,kit,active,starter);tracks.set(id,track);host.append(add);rename();if(active){track.sync();focus(id)}return track}
 add.addEventListener('click',()=>addTrack(true));addTrack();
 return {retune(){tracks.forEach(t=>t.retune())},snapshot(){return [...tracks.values()].map(t=>({...t.snapshot(),selected:selected===t.id}))},restore(saved){tracks.forEach(t=>t.remove());tracks.clear();let target=null;for(const s of saved){const track=addTrack(false,s.kit==='909'?'909':'808');track.restore(s);if(s.selected)target=track.id}focus(target);rename()},setMode(mode){tracks.forEach(t=>t.setMode(mode))},getEffects:id=>tracks.get(id)?.effects,updateEffects:id=>tracks.get(id)?.updateEffects(),sync(){tracks.forEach(t=>t.sync())},stop(){tracks.forEach(t=>t.stop())},dispose(){tracks.forEach(t=>t.dispose())},draw(...args){tracks.forEach(t=>t.draw(...args))},nextBar:at=>[...tracks.values()].map(t=>t.nextBar(at)).find(t=>t!==null)??null,loadScene(scene){const first=tracks.values().next().value||addTrack();tracks.forEach(t=>{if(t!==first)t.disable()});first.loadScene(scene);rename()}};
}
