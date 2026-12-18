// Quarter-note beats. T = triplet, dotted = 1.5 times the straight duration.
export const STUTTER_RATES=[['1 bar',4],['1/2 dotted',3],['1/1 T',8/3],['1/2',2],['1/4 dotted',1.5],['1/2 T',4/3],['1/4',1],['1/8 dotted',.75],['1/4 T',2/3],['1/8',.5],['1/16 dotted',.375],['1/8 T',1/3],['1/16',.25],['1/32 dotted',.1875],['1/16 T',1/6],['1/32',.125]];
export const MINOR_SCALE=[0,2,3,5,7,8,10];
export function inKey(note,root=0){let closest=note,distance=Infinity;for(let n=Math.floor(note)-12;n<=Math.ceil(note)+12;n++){if(!MINOR_SCALE.includes(((n-root)%12+12)%12))continue;const d=Math.abs(n-note);if(d<distance){closest=n;distance=d}}return closest;}
export function creaturePitch(note,root,index=0){return inKey(note,root)+[-.035,.025,-.015,.04,-.025,.015,0][index%7];}
export function keyShift(from,to){return ((to-from+18)%12+12)%12-6;}
