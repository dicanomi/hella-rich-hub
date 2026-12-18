// All schedulers read the same tempo at the timestamp they are scheduling.
// Changes land beyond the lookahead horizon on a sixteenth-note boundary.
export function createTempoTimeline(initialBpm=98){
 let segments=[{time:0,beat:0,bpm:initialBpm}];
 const segmentAt=time=>segments.findLast(s=>s.time<=time+1e-8)||segments[0];
 function beatAt(time){const s=segmentAt(time);return s.beat+(time-s.time)*s.bpm/60}
 function set(bpm,now){
  if(!Number.isFinite(bpm)||bpm<20||bpm>320)throw new RangeError('Invalid tempo');
  const active=segmentAt(now),pending=segments.find(s=>s.time>now+.3);
  if(active.bpm===bpm&&!pending)return {time:now,beat:beatAt(now),bpm};
  // Keep the same pending boundary during a drag instead of moving it away.
  const earliest=now+.35,beat=pending?pending.beat:Math.ceil((active.beat+(earliest-active.time)*active.bpm/60)*4-1e-8)/4;
  const time=pending?pending.time:active.time+(beat-active.beat)*60/active.bpm;
  segments=segments.filter(s=>s.time<time-1e-8);const change={time,beat,bpm};segments.push(change);
  if(segments.length>32)segments=segments.slice(-32);
  return change;
 }
 return {bpmAt:time=>segmentAt(time).bpm,beatAt,set};
}
