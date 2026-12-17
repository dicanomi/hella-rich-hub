// Shared, sample-clocked vocal gating. No timers drive the rhythm.
const PATTERNS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 2, 1, 1, 2, 1, 1, .5, .5, .5, .5, 1, 1],
  [2, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1],
];

export function buildStutterPattern(bpm, sampleRate = 8000) {
  if (!Number.isFinite(bpm) || bpm < 20 || bpm > 320) throw new RangeError('Invalid stutter tempo');
  const sixteenth = 60 / bpm / 4;
  const samples = new Float32Array(Math.round(64 * sixteenth * sampleRate));
  const floor = .035;
  samples.fill(floor);
  let step = 0;
  for (let bar = 0; bar < PATTERNS.length; bar++) {
    for (const length of PATTERNS[bar]) {
      const start = step * sixteenth;
      const duration = length * sixteenth;
      const pulse = step + bar * 3;
      const peak = step % 4 === 0 ? 1 : .82 + Math.sin(pulse * 1.7) * .1;
      const duty = .48 + Math.sin(pulse * .9) * .14;
      const attack = .004;
      const close = duration * duty;
      const release = Math.min(.012, duration * .15);
      const first = Math.round(start * sampleRate);
      const last = Math.min(samples.length, Math.round((start + duration) * sampleRate));
      for (let i = first; i < last; i++) {
        const t = i / sampleRate - start;
        const envelope = Math.max(0, Math.min(1, t / attack, (close + release - t) / release));
        // Smoothstep softens each edge without shifting it off the musical grid.
        const smooth = envelope * envelope * (3 - 2 * envelope);
        samples[i] = floor + (peak - floor) * smooth;
      }
      step += length;
    }
  }
  return samples;
}

export function createStutter(context, initialBpm = 120) {
  const input = context.createGain();
  const output = context.createGain();
  const gate = context.createGain();
  const effectMix = context.createGain();
  const bypassMix = context.createGain();
  gate.gain.value = 0;
  bypassMix.gain.value = 0;
  input.connect(gate); gate.connect(effectMix); effectMix.connect(output);
  input.connect(bypassMix); bypassMix.connect(output);
  let current;
  let bpm = initialBpm;
  function setTempo(nextBpm) {
    const now = context.currentTime;
    const when = now + .005;
    const beat = current ? current.beat + (when - current.start) * bpm / 60 : 0;
    const source = context.createBufferSource();
    const data = buildStutterPattern(nextBpm);
    const buffer = context.createBuffer(1, data.length, 8000);
    buffer.copyToChannel(data, 0);
    source.buffer = buffer;
    source.loop = true;
    const mix = context.createGain();
    mix.gain.setValueAtTime(current ? 0 : 1, when);
    if (current) mix.gain.linearRampToValueAtTime(1, when + .03);
    source.connect(mix);
    mix.connect(gate.gain);
    // Preserve musical phase across tempo changes; crossfade modulation signals.
    source.start(when, (beat % 16) * 60 / nextBpm);
    if (current) {
      const previous = current;
      previous.mix.gain.cancelAndHoldAtTime(when);
      previous.mix.gain.linearRampToValueAtTime(0, when + .03);
      previous.source.onended = () => { previous.source.disconnect(); previous.mix.disconnect(); };
      previous.source.stop(when + .04);
    }
    bpm = nextBpm;
    current = { source, mix, start: when, beat };
  }
  setTempo(initialBpm);
  function setEnabled(enabled) {
    const now = context.currentTime;
    for (const [mix, value] of [[effectMix, enabled ? 1 : 0], [bypassMix, enabled ? 0 : 1]]) {
      mix.gain.cancelAndHoldAtTime(now);
      mix.gain.linearRampToValueAtTime(value, now + .03);
    }
  }
  return { input, output, setTempo, setEnabled };
}
