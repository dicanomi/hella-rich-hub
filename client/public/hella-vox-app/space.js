import { holdParameter } from './audio-support.js?v=flow-9';
export const SPACE_MODES = ['reverb', 'echo', 'delay'];

export function spaceSettings(mode, amount, bpm) {
  if (!SPACE_MODES.includes(mode)) throw new RangeError('Unknown Space mode');
  if (!Number.isFinite(amount) || amount < 0 || amount > 1) throw new RangeError('Invalid Space amount');
  if (!Number.isFinite(bpm) || bpm < 20 || bpm > 320) throw new RangeError('Invalid Space tempo');
  const beat = 60 / bpm;
  return {
    echoTime: beat,
    delayTime: beat * .75,
    echoFeedback: .18 + amount * .46,
    delayFeedback: .2 + amount * .42,
    reverbLevel: mode === 'reverb' ? 1 : 0,
    echoLevel: mode === 'echo' ? .75 : 0,
    delayLevel: mode === 'delay' ? .75 : 0,
  };
}

export function createSpaceEffect(context, reverb, initialMode = 'reverb', initialAmount = .35, initialBpm = 120) {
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
  function update(mode, amount, bpm) {
    const settings = spaceSettings(mode, amount, bpm);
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
  update(initialMode, initialAmount, initialBpm);
  return { input, output, update };
}
