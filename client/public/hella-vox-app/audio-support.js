// Anchor ongoing automation before retargeting it, including Safari's ramps.
export function holdParameter(param,at) {
  if(typeof param.cancelAndHoldAtTime==='function')param.cancelAndHoldAtTime(at);
  else {const value=param.value;param.cancelScheduledValues(at);param.setValueAtTime(value,at)}
}
export async function resumeAudio(context) {
  if(context.state==='closed')throw new Error('Audio session is closed');
  if(context.state!=='running')await context.resume();
  if(context.state!=='running')throw new Error('Audio is paused by the browser');
}
