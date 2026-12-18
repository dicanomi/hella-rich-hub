const fields={Pitch:['pitches',-5,5,1,0],Chance:['chances',0,100,.01,1],Strength:['steps',10,100,.01,.8]};
export function applyStepParameter(rows,targets,name,value,defaultRows=[]){
 const [field,min,max,scale]=fields[name];const normalized=Math.max(min,Math.min(max,Number(value)||0))*scale;
 for(const [r,s] of targets)if(rows[r]?.steps[s])rows[r][field][s]=normalized;
 for(const r of defaultRows){rows[r].defaults??={pitch:0,chance:1,strength:.8};rows[r].defaults[name.toLowerCase()]=normalized}
}
export function selectedValue(rows,targets,name,fallbackRow){
 const [field,,,scale,fallback]=fields[name],values=targets.map(([r,s])=>rows[r][field][s]);
 const value=values[0]??rows[fallbackRow].defaults?.[name.toLowerCase()]??fallback;
 return {value:name==='Pitch'?Math.round(value*10)/10:Math.round(value/scale),mixed:values.some(v=>Math.abs(v-value)>.00001)};
}
