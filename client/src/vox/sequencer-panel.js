import {bindParameterControls} from './parameter-drag.js';
import {applyStepParameter,selectedValue} from './step-selection.js';
import {SEQUENCE_SOUNDS,DRUM_KITS} from './drum-kits.js';
import {createSculpture} from './sculptures.js';
import {stepOwner,paintStep} from './sequencer.js';
export function createSequencerPanel(root,rows,names,colors,{onTheme,onAudition,onTempo,onCatch,onRowsChanged,onRandomness,onKit,onSwing,onPattern,soundOptions=SEQUENCE_SOUNDS,showSculptures=true,idPrefix=""}){
 const host=root.getElementById('sequenceRows'),cells=[],shapes=[];
 let selected={row:0,column:0},gesture,suppressClick=false,scope='step',multi=new Set(),lastColumn=-2;
 const title=s=>s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
 const editor=root.createElement('div');editor.className='sequence-note-editor';editor.setAttribute('aria-label','Selected note');
 const noteKnobs=[['Pitch',-5,5,' st'],['Chance',0,100,'%'],['Strength',10,100,'%']];
 editor.innerHTML='<span id="seqNoteName"></span>'+noteKnobs.map(([name,min,max])=>`<div class="note-knob"><div class="dial"><span class="dial-ring" aria-hidden="true"></span><span class="dial-face" aria-hidden="true"><span class="dial-pointer"></span></span><input id="seqNote${name}" class="dial-input" type="range" min="${min}" max="${max}" step="${name==='Pitch'?.1:1}" aria-label="Step ${name.toLowerCase()}"></div><span>${name}</span><output id="seqNote${name}Value"></output></div>`).join('')+'<button type="button" id="seqNoteDelete" aria-label="Erase selected note">Erase</button>';

 if(idPrefix)editor.querySelectorAll('[id]').forEach(el=>el.id=idPrefix+el.id);
 root.getElementById('sequenceCanvas').append(editor);
 const get=id=>root.getElementById(id);
 function targets(){if(scope==='row')return rows[selected.row].steps.flatMap((v,s)=>v?[[selected.row,s]]:[]);if(scope==='multi')return [...multi].map(key=>key.split(':').map(Number)).filter(([r,s])=>rows[r].steps[s]);return rows[selected.row].steps[selected.column]?[[selected.row,selected.column]]:[]}
 function select(row,column){scope='step';multi.clear();const owner=stepOwner(rows[row],column);selected={row,column:owner>=0?owner:column}}
 function selectMany(row,column){if(!rows[row].steps[column])return;if(scope!=='multi')multi=new Set(targets().map(([r,s])=>r+':'+s));scope='multi';const key=row+':'+column;if(multi.has(key))multi.delete(key);else multi.add(key);selected={row,column};refresh()}
 function edit(name){applyStepParameter(rows,targets(),name,+get('seqNote'+name).value,scope==='row'?[selected.row]:[]);refresh()}
 noteKnobs.forEach(([name,min,max])=>{
  const input=get('seqNote'+name),output=get('seqNote'+name+'Value');let drag;
  for(const target of [input,output]){
   target.addEventListener('pointerdown',e=>{if(e.button!==0||input.disabled)return;e.preventDefault();drag={id:e.pointerId,y:e.clientY,value:+input.value};target.setPointerCapture(e.pointerId);input.focus()});
   target.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();input.value=(Math.round(Math.max(min,Math.min(max,drag.value+(drag.y-e.clientY)*(name==='Pitch'?.05:1)))*(name==='Pitch'?10:1))/(name==='Pitch'?10:1));edit(name)});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,()=>drag=undefined);
  }
  input.addEventListener('input',()=>edit(name));
 });
 get('seqNoteDelete').addEventListener('click',()=>{targets().forEach(([r,s])=>paintStep(rows[r],s,false));refresh()});
 rows.forEach((row,i)=>{
  row.chances??=Array(16).fill(1);row.pitches??=Array(16).fill(0);
  const el=root.createElement('div');el.className='sequence-row';el.style.setProperty('--voice-color',colors[i]);
  const identity=root.createElement('div');identity.className='sequence-identity';
  const audition=root.createElement('button');audition.className='sequence-creature';audition.setAttribute('aria-label','Select '+names[i]+' track');audition.setAttribute('aria-pressed','false');audition.innerHTML='<canvas aria-hidden="true"></canvas>';audition.addEventListener('click',()=>{scope='row';multi.clear();selected={row:i,column:Math.max(0,row.steps.findIndex(Boolean))};refresh()});identity.append(audition);
  const label=root.createElement('label');label.textContent=names[i];const choice=root.createElement('select');choice.setAttribute('aria-label',names[i]+' sound');const groups=new Map();for(const [key,p] of Object.entries(soundOptions)){const name=p.drum?p.kit+' kit':'Voices';if(!groups.has(name)){const group=root.createElement('optgroup');group.label=name;groups.set(name,group);choice.append(group)}const option=root.createElement('option');option.value=key;option.textContent=title(p.label);groups.get(name).append(option)}choice.value=row.theme;choice.addEventListener('change',()=>{row.theme=choice.value;onTheme(i);refresh()});label.append(choice);identity.append(label);
  for(const [key,text] of [['mute','M'],['solo','S']]){const button=root.createElement('button');button.className='sequence-ms';button.textContent=text;button.setAttribute('aria-label',(key==='mute'?'Mute ':'Solo ')+names[i]);button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{row[key]=!row[key];button.setAttribute('aria-pressed',String(row[key]));onRowsChanged?.()});identity.append(button)}
  el.append(identity);const steps=root.createElement('div');steps.className='sequence-steps';const rowCells=[];
  for(let s=0;s<16;s++){
   const button=root.createElement('button');button.className='sequence-step';button.type='button';button.dataset.row=i;button.dataset.step=s;button.dataset.beat=String(s%4===0);button.setAttribute('aria-label',`${names[i]} step ${s+1}`);
   button.innerHTML='<span class="sequence-pitch"></span>';
   button.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;if(e.shiftKey){e.preventDefault();return}const owner=stepOwner(row,s);select(i,s);suppressClick=false;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,row:i,column:s,owner,strength:row.steps[s]||.8,erase:owner>=0,seen:new Set(),moved:false,rects:rowCells.map(cell=>cell.getBoundingClientRect())};button.setPointerCapture(e.pointerId);refresh();
   });
   button.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;const g=gesture;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;g.moved=true;suppressClick=true;
    g.mode??=Math.abs(e.clientY-g.y)>Math.abs(e.clientX-g.x)?'strength':'paint';
    if(g.mode==='strength'){paintStep(row,s,true);row.steps[s]=Math.max(.1,Math.min(1,g.strength+(g.y-e.clientY)/100));select(i,s);refresh();return}
    const rect=g.rects[0],width=g.rects[1].left-rect.left,column=Math.max(0,Math.min(15,Math.floor((e.clientX-rect.left)/width)));
    const previous=g.last??g.column;
    for(let cell=Math.min(previous,column);cell<=Math.max(previous,column);cell++){
     if(!g.seen.has(cell)){paintStep(row,cell,!g.erase);g.seen.add(cell)}
    }
    g.last=column;select(i,column);
    refresh();
   });
   for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>gesture=null);
   button.addEventListener('click',e=>{if(e.shiftKey){selectMany(i,s);return}if(suppressClick){suppressClick=false;return}paintStep(row,s,stepOwner(row,s)<0);select(i,s);refresh()});
   button.addEventListener('focus',()=>{select(i,s);refresh()});
   button.addEventListener('contextmenu',e=>{e.preventDefault();select(i,s);refresh()});
   button.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.stopPropagation();return}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();paintStep(row,s,false);refresh();return}
    if(e.key==='Enter'){e.preventDefault();select(i,s);refresh();get('seqNotePitch').focus();return}
    if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')rowCells[(s+(e.key==='ArrowRight'?1:15))%16].focus();
    else{const owner=stepOwner(row,s);if(owner>=0){row.pitches[owner]=Math.max(-5,Math.min(5,row.pitches[owner]+(e.key==='ArrowUp'?1:-1)));selected={row:i,column:owner};refresh()}}
   });steps.append(button);rowCells.push(button);
  }
  cells.push(rowCells);el.append(steps);host.append(el);if(showSculptures){const shape=createSculpture(audition.querySelector('canvas'),i,colors[i]);shape.resize(44);shapes.push(shape)}else audition.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+[[[12,12]],[[7,7],[17,17]],[[6,6],[12,12],[18,18]],[[7,7],[17,7],[7,17],[17,17]],[[6,6],[18,6],[12,12],[6,18],[18,18]],[[7,5],[17,5],[7,12],[17,12],[7,19],[17,19]],[[6,5],[18,5],[6,12],[12,12],[18,12],[6,19],[18,19]]][i].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="currentColor"/>`).join('')+'</svg>';
 });
 function setSwing(value){get('seqSwing').value=Math.round(value*100);get('seqSwingValue').textContent=Math.round(value*100)+'%';get('seqSwing').closest('.dial').style.setProperty('--value',value)}
 get('seqSwing').addEventListener('input',e=>{const value=+e.target.value/100;onSwing(value);setSwing(value)});
 get('seqPattern').addEventListener('change',e=>{onPattern(e.target.value)});
 get('seqRandomness').addEventListener('input',e=>{onRandomness(+e.target.value/100);get('seqRandomValue').textContent=e.target.value+'%';e.target.closest('.dial').style.setProperty('--value',+e.target.value/100)});
 get('seqKit').addEventListener('change',e=>{if(DRUM_KITS[e.target.value])onKit(e.target.value)});
 get('seqTempo').addEventListener('input',e=>onTempo(+e.target.value));get('catchPattern').addEventListener('click',onCatch);
 function refresh(){
  const chosen=targets(),chosenKeys=new Set(chosen.map(([r,s])=>r+':'+s));
  host.querySelectorAll('.sequence-creature').forEach((b,i)=>b.setAttribute('aria-pressed',String(scope==='row'&&selected.row===i)));
  rows.forEach((row,i)=>cells[i].forEach((cell,s)=>{
   const owner=stepOwner(row,s),active=owner>=0,pitch=active?row.pitches[owner]:0;
   cell.setAttribute('aria-pressed',String(active));cell.style.setProperty('--velocity',active?row.steps[owner]:0);cell.classList.toggle('note-selected',active&&chosenKeys.has(i+':'+s));
   cell.querySelector('.sequence-pitch').textContent=active&&owner===s&&pitch?(pitch>0?'+':'')+Number(pitch).toFixed(1):'';
   cell.setAttribute('aria-description',active?`${pitch} semitones, ${Math.round((row.chances[s]??1)*100)} percent chance, ${Math.round(row.steps[owner]*100)} percent strength. Click to turn off. Shift-click to select multiple steps. Right-click to edit one step. Drag across this row to erase.`:'Empty. Click to add; drag across steps to paint.');
  }));
  host.querySelectorAll('select').forEach((s,i)=>s.value=rows[i].theme);get('seqKit').value=Object.keys(DRUM_KITS).find(key=>DRUM_KITS[key].every((sound,i)=>sound===rows[i].theme))||'';
  const enabled=scope==='row'||chosen.length>0;
  get('seqNoteName').textContent=scope==='row'?names[selected.row]+' · All steps':scope==='multi'?chosen.length+' steps selected':names[selected.row]+' · '+(selected.column+1);
  editor.querySelectorAll('input,button').forEach(e=>e.disabled=!enabled);get('seqNoteDelete').disabled=!chosen.length;
  noteKnobs.forEach(([name,min,max,unit])=>{const input=get('seqNote'+name),state=selectedValue(rows,chosen,name,selected.row);input.value=state.value;input.closest('.dial').style.setProperty('--value',(+input.value-min)/(max-min));get('seqNote'+name+'Value').textContent=state.mixed?'Mixed':(name==='Pitch'?(+input.value>0?'+':'')+(+input.value).toFixed(1):input.value)+unit;input.setAttribute('aria-valuetext',state.mixed?'Mixed values':(name==='Pitch'?(+input.value>0?'+':'')+(+input.value).toFixed(1):input.value)+unit);input.closest('.note-knob').classList.toggle('inactive',!enabled)});
 }
 bindParameterControls(get('sequenceCanvas'));
 refresh();return {refresh,setSwing,draw(time,pulses,column,reduced){shapes.forEach((shape,i)=>shape.draw(time,pulses[i],pulses[i]>0,false,reduced));if(column!==lastColumn){cells.forEach(row=>row.forEach((cell,s)=>cell.classList.toggle('playhead',s===column)));lastColumn=column}}};
}
