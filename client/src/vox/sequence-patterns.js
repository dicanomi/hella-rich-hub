// Original starter grooves. Row order matches both local drum kits.
export const STARTER_PATTERNS={
 mills:{label:'Mills-inspired · Machine',tempo:136,swing:.08,hits:[
  {0:1,4:.94,8:1,12:.96},{4:.65,12:.8},{12:.5},
  {0:.4,2:.75,3:.3,4:.4,6:.8,7:.26,8:.4,10:.72,11:.35,12:.4,14:.85,15:.3},
  {2:.5,6:.58,10:.5,14:.65},{1:.52,6:.68,11:.55,14:.72},{3:.4,9:.48,15:.6}]},
 hawtin:{label:'Hawtin-inspired · Negative Space',tempo:126,swing:.28,hits:[
  {0:1,4:.92,8:1,12:.92},{6:.34,12:.56,15:.24},{12:.3},
  {2:.56,5:.25,6:.64,10:.5,13:.28,14:.6},{6:.36,14:.46},
  {3:.3,11:.4},{1:.42,7:.26,10:.46,15:.3}]},
 house:{label:'House',tempo:122,swing:.3,hits:[
  {0:1,4:.95,8:1,12:.95},{4:.78,12:.85},{4:.55,12:.65},
  {0:.35,2:.64,4:.38,6:.72,8:.35,10:.65,12:.4,14:.78},{2:.65,6:.72,10:.65,14:.8},{11:.45,15:.55},{3:.3,10:.4}]},
 techno:{label:'Techno',tempo:132,swing:.12,hits:[
  {0:1,4:1,8:1,12:1},{4:.7,12:.85},{12:.5},
  {0:.5,1:.28,2:.7,3:.3,4:.5,5:.3,6:.75,7:.35,8:.5,9:.3,10:.7,11:.35,12:.55,13:.3,14:.8,15:.4},
  {2:.5,6:.6,10:.5,14:.7},{3:.55,9:.7,14:.5},{6:.35,15:.55}]},
 ambient:{label:'Ambient',tempo:64,swing:.45,hits:[
  {0:.72,10:.48},{12:.38},{6:.25},
  {2:.25,7:.18,11:.3,15:.2},{5:.25,14:.3},{3:.4,11:.3},{8:.28,15:.2}]}
};
export function applyStarterPattern(rows,key){
 const preset=STARTER_PATTERNS[key];if(!preset)return false;
 rows.forEach((row,i)=>{row.steps=Array.from({length:16},(_,s)=>preset.hits[i]?.[s]||0);row.pitches=Array(16).fill(0);row.chances=Array(16).fill(1)});
 return true;
}
