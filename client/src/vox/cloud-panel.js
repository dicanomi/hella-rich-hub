export function createCloudPanel(root,{onCapture,onChange,onToggle}){
 const get=id=>root.getElementById(id),graph=get('cloudGraph'),ns='http://www.w3.org/2000/svg';let position=.5,peaks=new Float32Array(120),hasCapture=false,scale={x:1,y:1};
 const make=(tag,attrs)=>{const el=root.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));graph.append(el);return el};
 let grid='';for(let x=12;x<=588;x+=48)grid+=`M${x} 8V112`;for(let y=12;y<120;y+=16)grid+=`M12 ${y}H588`;make('path',{d:grid,class:'visual-grid'});
 const waveform=make('path',{class:'visual-line'}),region=make('rect',{class:'cloud-region',y:8,height:104}),dot=make('circle',{r:4,class:'cloud-dot'}),particles=Array.from({length:10},()=>make('circle',{r:2,class:'cloud-grain'}));
 new ResizeObserver(([entry])=>{if(entry.contentRect.width){scale={x:600/entry.contentRect.width,y:120/entry.contentRect.height};draw([])}}).observe(graph);
 function draw(grains){
  const density=+get('cloudTexture').value/100;
  const max=Math.max(.02,...peaks),d=Array.from(peaks,(p,i)=>{const x=12+i/(peaks.length-1)*576,h=p/max*42;return `M${x.toFixed(1)} ${(60-h).toFixed(1)}V${(60+h).toFixed(1)}`}).join('');waveform.setAttribute('d',hasCapture?d:'M12 60H588');
  region.setAttribute('x',12+position*576-(12+density*45));region.setAttribute('width',24+density*90);
  dot.setAttribute('transform',`translate(${12+position*576} ${108-density*96}) scale(${scale.x} ${scale.y})`);
  particles.forEach((p,i)=>{const g=grains[i];p.setAttribute('opacity',g?g.life:0);if(g)p.setAttribute('transform',`translate(${12+g.x*576} 60) scale(${scale.x} ${scale.y})`)});
  graph.setAttribute('aria-valuenow',get('cloudTexture').value);graph.setAttribute('aria-valuetext',`${get('cloudTexture').value} percent texture, ${Math.round(position*100)} percent capture position`);
 }
 function change(){get('cloudTextureValue').textContent=get('cloudTexture').value+'%';get('cloudMixValue').textContent=get('cloudMix').value+'%';onChange({texture:+get('cloudTexture').value/100,mix:+get('cloudMix').value/100,position});draw([])}
 get('cloudTexture').addEventListener('input',change);get('cloudMix').addEventListener('input',change);get('cloudCapture').addEventListener('click',onCapture);get('cloudToggle').addEventListener('click',onToggle);
 let drag;
 graph.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();graph.focus();graph.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,position,texture:+get('cloudTexture').value,rect:graph.getBoundingClientRect()}});
 graph.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const fine=e.shiftKey?.1:1;position=Math.max(0,Math.min(1,drag.position+(e.clientX-drag.x)/drag.rect.width*fine));get('cloudTexture').value=Math.max(0,Math.min(100,Math.round(drag.texture-(e.clientY-drag.y)/drag.rect.height*100*fine)));get('cloudTexture').dispatchEvent(new Event('input',{bubbles:true}))});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])graph.addEventListener(name,()=>drag=null);
 graph.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft'||e.key==='ArrowRight')position=Math.max(0,Math.min(1,position+(e.key==='ArrowRight'?.02:-.02)));else get('cloudTexture').value=Math.max(0,Math.min(100,+get('cloudTexture').value+(e.key==='ArrowUp'?1:-1)));get('cloudTexture').dispatchEvent(new Event('input',{bubbles:true}))});
 return {restore(s){position=s.position;get('cloudTexture').value=Math.round(s.texture*100);get('cloudMix').value=Math.round(s.mix*100);get('cloudTextureValue').textContent=get('cloudTexture').value+'%';get('cloudMixValue').textContent=get('cloudMix').value+'%';draw([])},draw,state({enabled,captured,status,values}){if(values){hasCapture=true;peaks=values}if(captured===false){hasCapture=false;peaks.fill(0)}graph.dataset.bypassed=String(!enabled);get('cloudToggle').setAttribute('aria-pressed',String(enabled));get('cloudToggle').textContent=enabled?'On':'Off';get('cloudToggle').closest('.rack-slot').dataset.enabled=String(enabled);get('cloudCapture').textContent=hasCapture?'Recapture':'Capture';get('cloudStatus').textContent=status||(hasCapture?'Frozen':'');draw([])}};
}
