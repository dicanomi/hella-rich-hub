export const STEP_COUNT=16;
export function catchPattern(events,now,bpm,rows=7){
 const step=60/bpm/4,start=now-step*16,pattern=Array.from({length:rows},()=>Array(16).fill(0));
 for(const e of events){if(e.time<start||e.time>now||e.row<0||e.row>=rows)continue;const column=Math.min(15,Math.max(0,Math.round((e.time-start)/step)));pattern[e.row][column]=Math.max(pattern[e.row][column],Math.min(1,Math.max(.2,e.level)))}
 return pattern;
}
// Look ahead on the JS thread, schedule gain envelopes on the audio clock.
export function createStepClock(context,{getRows,getTempo,onStep,getRandomness=()=>0,getSwing=()=>0,random=Math.random,lookAhead=.12,setTimer=setInterval,clearTimer=clearInterval}){
 let timer,next=0,column=0,end=Infinity,running=false,events=[],positions=[];
 function tick(){
  if(!running)return;
  if(context.currentTime>=end){stop();return}
  // Skip missed steps after a stall instead of bursting late notes.
  let duration=60/getTempo(next)/4;const swing=Math.max(0,Math.min(1,getSwing()))/3;
  const offset=()=>column%2?duration*swing:0;
  while(next+offset()<context.currentTime-.1){next+=duration;column=(column+1)%16;duration=60/getTempo(next)/4}
  while(next+offset()<context.currentTime+lookAhead&&next+offset()<end){
   const at=next+offset(),spacing=duration*(column%2?1-swing:1+swing);
   positions.push({time:at,column});
   const rows=getRows(),solo=rows.some(r=>r.solo);
   rows.forEach((row,i)=>{const velocity=row.steps[column];if(velocity&&!row.mute&&(!solo||row.solo)){const variation=varyStep(row.chances?.[column]??1,getRandomness(),random);if(!variation.play)return;const seconds=Math.min(spacing,end-at),pitch=Math.max(-24,Math.min(24,row.pitches?.[column]||0))+variation.pitch;onStep(i,at,seconds,velocity,pitch,column);events.push({row:i,time:at,duration:seconds,level:velocity})}});
   next+=duration;column=(column+1)%16;duration=60/getTempo(next)/4;
  }
  positions=positions.filter(e=>e.time>context.currentTime-2);
  events=events.filter(e=>e.time+e.duration>context.currentTime-.2);
 }
 function stop(){running=false;if(timer!==undefined)clearTimer(timer);timer=undefined;events=[];positions=[]}
 return {start(at=context.currentTime+.04){stop();next=at;column=0;end=Infinity;running=true;tick();timer=setTimer(tick,25)},stop,stopAt(at){end=at},tick,
  pulse(row,at){return events.reduce((v,e)=>e.row===row&&at>=e.time&&at<e.time+e.duration?Math.max(v,e.level):v,0)},
  position(at){return running?(positions.findLast(e=>e.time<=at)?.column??-1):-1},
  nextBar(after=context.currentTime){let boundary=next,steps=(16-column)%16;for(let i=0;i<steps;i++)boundary+=60/getTempo(boundary)/4;while(boundary<after-1e-8){for(let i=0;i<16;i++)boundary+=60/getTempo(boundary)/4}return boundary},
  cancelRow(row){events=events.filter(e=>e.row!==row)},
  get running(){return running}};
}

export function stepOwner(row,column){return row.steps[column]?column:-1}
export function paintStep(row,column,enabled){
 row.pitches??=Array(16).fill(0);row.chances??=Array(16).fill(1);
 if(!enabled){row.steps[column]=0;return}
 if(row.steps[column])return;
 row.steps[column]=row.defaults?.strength??.8;row.pitches[column]=row.defaults?.pitch??0;row.chances[column]=row.defaults?.chance??1;
}
export function varyStep(chance,amount,random=Math.random){
 const strength=Math.max(0,Math.min(1,Number(amount)||0)),probability=Math.max(0,Math.min(1,chance))*(1-.18*strength);
 const play=probability>=1||probability>0&&random()<probability;
 return {play,pitch:play&&strength?(random()+random()-1)*.1*strength:0};
}
export function stepTiming(duration){const attack=Math.min(.045,duration*.08),release=Math.min(.22,duration*.18);return {attack,release,hold:duration-release}}
