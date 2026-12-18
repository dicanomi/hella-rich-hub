export function createTransformPanel(root,{onChange,onToggle}){
 const get=id=>root.getElementById(id),svg=get('resonatorGraph'),ns='http://www.w3.org/2000/svg';let tune=60,decay=.45,material='glass',sx=1,sy=1;
 const add=(tag,attrs)=>{const el=root.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));svg.append(el);return el};
 let grid='';for(let x=12;x<=588;x+=48)grid+=`M${x} 8V112`;for(let y=12;y<120;y+=16)grid+=`M12 ${y}H588`;add('path',{d:grid,class:'visual-grid'});
 const line=add('path',{class:'visual-line'}),dot=add('circle',{r:4,class:'resonator-dot'});
 function draw(){
  const character=(tune-36)/48,points=[];
  for(let i=0;i<=240;i++){const x=i/240,cycles=material==='glass'?3+character*5:material==='metal'?12+character*30:2+character*9;let wave=Math.sin(x*Math.PI*2*cycles);if(material==='metal')wave=Math.tanh(wave*(1+decay*5));if(material==='hollow')wave*=Math.sin(x*Math.PI*7);points.push(`${i?'L':'M'}${12+x*576} ${60-wave*(16+decay*32)*Math.sin(Math.PI*x)}`)}
  line.setAttribute('d',points.join(''));dot.setAttribute('transform',`translate(${12+character*576} ${108-decay*96}) scale(${sx} ${sy})`);
  get('resonatorTuneValue').textContent=Math.round(character*100)+'%';get('resonatorDecayValue').textContent=Math.round(decay*100)+'%';get('resonatorMixValue').textContent=get('resonatorMix').value+'%';
  svg.setAttribute('aria-valuenow',tune);svg.setAttribute('aria-valuetext',`${Math.round(character*100)} percent character, ${Math.round(decay*100)} percent motion`);
 }
 function change(){onChange({tune,decay,material,mix:+get('resonatorMix').value/100});draw()}
 new ResizeObserver(([entry])=>{if(entry.contentRect.width){sx=600/entry.contentRect.width;sy=120/entry.contentRect.height;draw()}}).observe(svg);
 let drag;
 svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.focus();svg.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,tune,decay,rect:svg.getBoundingClientRect()}});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const fine=e.shiftKey?.1:1;tune=Math.max(36,Math.min(84,Math.round(drag.tune+(e.clientX-drag.x)/drag.rect.width*48*fine)));decay=Math.max(0,Math.min(1,drag.decay-(e.clientY-drag.y)/drag.rect.height*fine));change()});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,()=>drag=null);
 svg.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft'||e.key==='ArrowRight')tune=Math.max(36,Math.min(84,tune+(e.key==='ArrowRight'?1:-1)));else decay=Math.max(0,Math.min(1,decay+(e.key==='ArrowUp'?.02:-.02)));change()});
 svg.addEventListener('dblclick',()=>{tune=60;decay=.45;change()});
 root.querySelectorAll('[data-resonator-material]').forEach(button=>button.addEventListener('click',()=>{material=button.dataset.resonatorMaterial;root.querySelectorAll('[data-resonator-material]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));change()}));
 get('resonatorMix').addEventListener('input',change);get('resonatorToggle').addEventListener('click',onToggle);
 draw();return {restore(s){tune=s.tune;decay=s.decay;material=s.material;get('resonatorMix').value=Math.round(s.mix*100);root.querySelectorAll('[data-resonator-material]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.resonatorMaterial===material)));draw()},state(enabled){get('resonatorToggle').setAttribute('aria-pressed',String(enabled));get('resonatorToggle').textContent=enabled?'On':'Off';get('resonatorToggle').closest('.rack-slot').dataset.enabled=String(enabled);svg.dataset.bypassed=String(!enabled)}};
}
