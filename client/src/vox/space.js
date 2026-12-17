import { holdParameter } from './audio-support.js';
export const SPACE_MODES = ['reverb', 'echo', 'delay'];

export function spaceSettings(effects, bpm) {
  if (!Number.isFinite(bpm) || bpm < 20 || bpm > 320) throw new RangeError('Invalid Space tempo');
  for(const mode of SPACE_MODES)if(!effects[mode]||typeof effects[mode].enabled!=='boolean'||!Number.isFinite(effects[mode].amount)||effects[mode].amount<0||effects[mode].amount>1)throw new RangeError('Invalid effect settings');
  const level=mode=>effects[mode].enabled?effects[mode].amount:0;
  return {echoTime:60/bpm,delayTime:60/bpm*.75,
    echoFeedback:.18+effects.echo.amount*.46,delayFeedback:.2+effects.delay.amount*.42,
    reverbLevel:level('reverb'),echoLevel:level('echo')*.75,delayLevel:level('delay')*.75};
}

export function createSpaceEffect(context, reverb, initialEffects, initialBpm = 120) {
  const input = context.createGain(), output = context.createGain();
  const reverbLevel = context.createGain(), echoLevel = context.createGain(), delayLevel = context.createGain();
  const echo = context.createDelay(4), left = context.createDelay(4), right = context.createDelay(4);
  const echoFeedback = context.createGain(), leftFeedback = context.createGain(), rightFeedback = context.createGain();
  const filter = () => {
    const node = context.createBiquadFilter();
    node.type = 'lowpass'; node.frequency.value = 4200; node.Q.value = .3;
    return node;
  };
  const pan = value => {
    const node = context.createStereoPanner ? context.createStereoPanner() : context.createGain();
    if (node.pan) node.pan.value = value;
    return node;
  };
  input.connect(reverb); reverb.connect(reverbLevel); reverbLevel.connect(output);
  // Echo: a centered quarter-note repeat, softened on every feedback pass.
  input.connect(echo); echo.connect(echoLevel); echoLevel.connect(output);
  const echoTone = filter();
  echo.connect(echoTone); echoTone.connect(echoFeedback); echoFeedback.connect(echo);
  // Delay: dotted-eighth repeats alternate left and right on the same tempo.
  input.connect(left);
  const panLeft = pan(-.8), panRight = pan(.8), leftTone = filter(), rightTone = filter();
  left.connect(panLeft); panLeft.connect(delayLevel);
  right.connect(panRight); panRight.connect(delayLevel); delayLevel.connect(output);
  left.connect(leftTone); leftTone.connect(leftFeedback); leftFeedback.connect(right);
  right.connect(rightTone); rightTone.connect(rightFeedback); rightFeedback.connect(left);
  let first = true;
  function update(effects, bpm) {
    const settings = spaceSettings(effects, bpm);
    const pairs = [
      [echo.delayTime, settings.echoTime], [left.delayTime, settings.delayTime], [right.delayTime, settings.delayTime],
      [echoFeedback.gain, settings.echoFeedback], [leftFeedback.gain, settings.delayFeedback], [rightFeedback.gain, settings.delayFeedback],
      [reverbLevel.gain, settings.reverbLevel], [echoLevel.gain, settings.echoLevel], [delayLevel.gain, settings.delayLevel],
    ];
    const now = context.currentTime;
    for (const [param, value] of pairs) {
      if (first) param.value = value;
      else { holdParameter(param, now); param.linearRampToValueAtTime(value, now + .05); }
    }
    first = false;
  }
  update(initialEffects, initialBpm);
  return { input, output, update };
}
