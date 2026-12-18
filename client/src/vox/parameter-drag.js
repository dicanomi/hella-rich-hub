const bound=new WeakSet();
export function parameterDragValue(start,dy,min,max,step=1,fine=false){
 const value=start-dy*(fine?.1:1)*(max-min>100?1:.5);
 return Math.max(min,Math.min(max,Math.round(value/step)*step));
}
export function bindParameterControls(root){
 root.querySelectorAll('.dial-input,.drag-tempo').forEach(input=>{
  if(bound.has(input)||input.closest('.note-knob'))return;bound.add(input);
  const render=()=>{const min=Number(input.min||input.getAttribute('aria-valuemin')||0),max=Number(input.max||input.getAttribute('aria-valuemax')||100);input.closest('.dial')?.style.setProperty('--value',(+input.value-min)/(max-min));input.setAttribute('aria-valuenow',input.value)};
  let drag;const output=input.closest('.dial-control,.seq-random-control')?.querySelector('output');
  for(const target of [input,output].filter(Boolean)){
   target.style.touchAction='none';target.style.cursor='ns-resize';
   target.addEventListener('pointerdown',e=>{if(e.button!==0||input.disabled)return;e.preventDefault();input.focus();drag={id:e.pointerId,y:e.clientY,value:+input.value};target.setPointerCapture(e.pointerId)});
   target.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();input.value=parameterDragValue(drag.value,e.clientY-drag.y,Number(input.min||input.getAttribute('aria-valuemin')||0),Number(input.max||input.getAttribute('aria-valuemax')||100),Number(input.step)||1,e.shiftKey);input.dispatchEvent(new Event('input',{bubbles:true}));render()});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,()=>{if(!drag)return;drag=undefined;input.dispatchEvent(new Event('change',{bubbles:true}))});
  }
  input.addEventListener('input',render);render();
 });
}
