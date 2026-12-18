// Musical roles leave room between phrases; variation never removes the bass anchor.
export function warmPhrase(index,step){
 const bar=Math.floor(step/16),s=((step%16)+16)%16,section=Math.floor(bar/8)%4;
 if(index===0){const hit={0:[0,.8],3:[0,.38],6:[7,.52],8:[0,.7],11:[3,.42],14:[bar%4===3?2:7,.5]}[s];return hit?{offset:hit[0],level:hit[1],length:.38}:null}
 if(index===3){if(bar%2===0||!([7,13].includes(s)))return null;return {offset:s===7?7:3,level:.24+section*.025,length:.7}}
 if(s!==((index*3)%16)||bar%2!==index%2)return null;
 return {offset:[0,0,3,0][section],level:.22+section*.025,length:3.8};
}
export const WARM_MACROS={tone:.25,texture:.12,motion:.22,space:.16};
