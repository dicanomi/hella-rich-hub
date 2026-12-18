// Parameter diagrams, not audio meters. The native dial remains the single value source.
export function effectCurve(kind,value,phase=0,pitch=0){
 const v=Math.max(0,Math.min(1,value)),points=[],frequency=2**(Math.max(-12,Math.min(12,pitch))/12),samples=kind==='ambience'?240:120;
 for(let i=0;i<=samples;i++){
  const x=i/samples;let y;
  if(kind==='reverb')y=100-(12+v*75)*Math.exp(-x*(9-v*6));
  else if(kind==='echo'||kind==='delay'){const cell=x*(kind==='echo'?6:9);y=100-v*82*Math.exp(-x*(kind==='echo'?2.6:1.4))*Math.exp(-(((cell%1)*9)**2));}
  else if(kind==='stutter')y=60-((x*(3+v*14)+phase)%1<.5?1:-1)*34;
  else if(kind==='drift')y=60+Math.sin(x*Math.PI*(2+v*4)+phase*6.28)*(12+v*32)*Math.sin(x*Math.PI);
  else y=60+v*35*(Math.sin(x*39*frequency+phase*6.28)*.6+Math.sin(x*91*frequency-phase*3)*.4);
  points.push([12+x*576,y]);
 }
 return points;
}
export function ambienceDrag(start,dx,dy,width,height,fine=false){
 const scale=fine?.1:1;
 return {pitch:Math.max(-12,Math.min(12,Math.round(start.pitch+dx/Math.max(1,width)*24*scale))),level:Math.max(0,Math.min(100,Math.round(start.level-dy/Math.max(1,height)*100*scale)))};
}
export function createEffectDisplays(root){
 const ns='http://www.w3.org/2000/svg',items=[];
 const make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);return el};
 root.querySelectorAll('.rack-slot').forEach(slot=>{
  if(['cloud','resonator'].includes(slot.dataset.module))return;
  const svg=slot.querySelector('.module-visual'),input=slot.querySelector('.dial-input');if(!svg||!input)return;
  svg.replaceChildren();svg.setAttribute('viewBox','0 0 600 120');svg.removeAttribute('aria-hidden');svg.setAttribute('role','slider');svg.setAttribute('tabindex','0');svg.setAttribute('aria-label',input.getAttribute('aria-label')+' graph');svg.style.touchAction='none';
  let grid='';for(let x=12;x<=588;x+=48)grid+=`M${x} 8V112`;for(let y=12;y<=108;y+=16)grid+=`M12 ${y}H588`;
  svg.append(make('path',{d:grid,class:'visual-grid'}));
  const line=make('path',{class:'visual-line'}),cursor=make('path',{class:'visual-cursor'});svg.append(line,cursor);
  const dots=Array.from({length:5},()=>make('circle',{r:3,class:'visual-node'}));dots.forEach(d=>svg.append(d));
  const pitchInput=slot.querySelector('#ambiencePitch');
  const xy=pitchInput?make('circle',{r:4,class:'visual-xy'}):null;
  const xyHit=pitchInput?make('circle',{r:16,class:'visual-xy-hit'}):null;
  if(xy)svg.append(xyHit,xy);
  const markerScale={x:1,y:1};
  new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;if(!width||!height)return;markerScale.x=600/width;markerScale.y=120/height;render(item,0,false)}).observe(svg);
  const item={slot,svg,input,line,cursor,dots,pitchInput,xy,xyHit,markerScale,kind:slot.dataset.module};items.push(item);
  if(pitchInput){svg.setAttribute('aria-label','Ambience pitch and level graph');svg.setAttribute('aria-description','Left and right adjust pitch. Up and down adjust level. Drag horizontally for pitch, vertically for level. Double-click to reset pitch and level.');svg.append(make('title',{}));svg.querySelector('title').textContent='← Pitch → · ↑ Level ↓ · Double-click to reset';}
  const commitPitch=v=>{pitchInput.value=String(Math.max(-12,Math.min(12,v)));pitchInput.dispatchEvent(new Event('input',{bubbles:true}))};
  const commit=(v)=>{input.value=String(Math.max(+input.min,Math.min(+input.max,v)));input.dispatchEvent(new Event('input',{bubbles:true}));render(item,0,false)};
  if(pitchInput)svg.addEventListener('dblclick',e=>{e.preventDefault();commitPitch(+pitchInput.defaultValue);commit(+input.defaultValue);input.dispatchEvent(new Event('change',{bubbles:true}));pitchInput.dispatchEvent(new Event('change',{bubbles:true}))});
  let drag;
  svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.focus();svg.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:+input.value,pitch:+(pitchInput?.value||0),rect:svg.getBoundingClientRect()}});
  svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(pitchInput){const v=ambienceDrag({pitch:drag.pitch,level:drag.value},e.clientX-drag.x,e.clientY-drag.y,drag.rect.width,drag.rect.height,e.shiftKey);commitPitch(v.pitch);commit(v.level);return}const range=+input.max-+input.min;commit(Math.round(drag.value+(e.clientX-drag.x+drag.y-e.clientY)*range*(e.shiftKey?.0005:.005)))});
  const finish=()=>{if(!drag)return;drag=null;input.dispatchEvent(new Event('change',{bubbles:true}));pitchInput?.dispatchEvent(new Event('change',{bubbles:true}))};
  svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);svg.addEventListener('lostpointercapture',finish);
  svg.addEventListener('keydown',e=>{if(pitchInput&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();commitPitch(+pitchInput.value+(e.key==='ArrowRight'?1:-1));return}if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();e.stopPropagation();commit(e.key==='Home'?+input.min:e.key==='End'?+input.max:+input.value+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey?10:1));input.dispatchEvent(new Event('change',{bubbles:true}))}});
  input.addEventListener('input',()=>render(item,0,false));slot.querySelector('#ambiencePitch')?.addEventListener('input',()=>render(item,0,false));render(item,0,false);
 });
 function render(item,time,playing){
  const {input,svg,line,dots,cursor,kind,slot}=item,v=(+input.value-+input.min)/(+input.max-+input.min),enabled=slot.dataset.enabled==='true',phase=playing&&enabled?(time/1000*(kind==='stutter'?+(input.dataset.bpm||98)/60/+(input.dataset.beats||.25):.15+v*.6))%1:0;
  const points=effectCurve(kind,v,phase,+(slot.querySelector('#ambiencePitch')?.value||0));line.setAttribute('d',points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(''));
  dots.forEach((dot,i)=>{const p=points[Math.round((.1+i*.2)*(points.length-1))];dot.setAttribute('transform',`translate(${p[0]} ${p[1]}) scale(${item.markerScale.x} ${item.markerScale.y})`)});
  cursor.setAttribute('d',playing&&enabled?`M${12+phase*576} 8V112`:'');
  svg.setAttribute('aria-valuemin',input.min);svg.setAttribute('aria-valuemax',input.max);svg.setAttribute('aria-valuenow',input.value);svg.setAttribute('aria-valuetext',input.getAttribute('aria-valuetext')||input.value);svg.dataset.bypassed=String(!enabled);if(item.xy){const pitch=+item.pitchInput.value;const transform=`translate(${12+(pitch+12)/24*576} ${108-v*96}) scale(${item.markerScale.x} ${item.markerScale.y})`;item.xy.setAttribute('transform',transform);item.xyHit.setAttribute('transform',transform);svg.setAttribute('aria-valuetext',input.value+' percent level, '+pitch+' semitones pitch');}
 }
 let last=0;return {draw(time,playing,reduced){if(time-last<33)return;last=time;items.forEach(item=>{if(item.slot.classList.contains('active'))render(item,time,playing&&!reduced)})}};
}
