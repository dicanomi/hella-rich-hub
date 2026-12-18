import { holdParameter } from './audio-support.js';
// Shared, sample-clocked vocal gating. No timers drive the rhythm.
const PATTERNS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 2, 1, 1, 2, 1, 1, .5, .5, .5, .5, 1, 1],
  [2, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1],
];

export function buildStutterPattern(bpm, sampleRate = 8000, rateBeats = .25) {
  if (!Number.isFinite(bpm) || bpm < 20 || bpm > 320) throw new RangeError('Invalid stutter tempo');
  if(!Number.isFinite(rateBeats)||rateBeats<.125||rateBeats>4)throw new RangeError('Invalid stutter division');
  const sixteenth = 60 / bpm * rateBeats;
  const samples = new Float32Array(Math.round(16 * 60 / bpm * sampleRate));
  const floor = .035;
  samples.fill(floor);
  let step = 0;
  for (let bar = 0; step * rateBeats < 16; bar++) {
    for (const length of PATTERNS[bar % PATTERNS.length]) {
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

export function buildSequencedPatterns(bpm, activeVoices, seed = 1956, voiceCount = 7, rateBeats = .25) {
  const base = buildStutterPattern(bpm,8000,rateBeats);
  const result = Array.from({ length: voiceCount }, () => new Float32Array(base.length).fill(.035));
  const active = [...new Set(activeVoices)].filter(index => Number.isInteger(index) && index >= 0 && index < voiceCount);
  if (!active.length) return result;
  let state = seed >>> 0;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  let bag = [], previous = -1, step = 0;
  if(!Number.isFinite(rateBeats)||rateBeats<.125||rateBeats>4)throw new RangeError('Invalid stutter division');
  const sixteenth = 60 / bpm * rateBeats;
  for (let b=0;step*rateBeats<16;b++) {
    const bar=PATTERNS[b%PATTERNS.length];
    for (const length of bar) {
      if (!bag.length) {
        bag = [...active];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        if (bag.length > 1 && bag[bag.length - 1] === previous) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      const voice = bag.pop();
      const start = Math.min(base.length,Math.round(step * sixteenth * 8000));
      const end = Math.min(base.length, Math.round((step + length) * sixteenth * 8000));
      result[voice].set(base.subarray(start, end), start);
      previous = voice;
      step += length;
    }
  }
  return result;
}

export function createStutter(context, initialBpm = 120, voiceCount = 7) {
  const inputs = Array.from({ length: voiceCount }, () => context.createGain());
  const gates = inputs.map(() => context.createGain());
  const output = context.createGain(), effectMix = context.createGain(), bypassMix = context.createGain();
  bypassMix.gain.value = 0;
  inputs.forEach((input, index) => {
    gates[index].gain.value = 0;
    input.connect(gates[index]); gates[index].connect(effectMix); input.connect(bypassMix);
  });
  effectMix.connect(output); bypassMix.connect(output);
  const taps=inputs.map((input,i)=>{const tap=context.createGain(),wet=context.createGain(),dry=context.createGain();wet.gain.value=1;dry.gain.value=0;gates[i].connect(wet);input.connect(dry);wet.connect(tap);dry.connect(tap);return {tap,wet,dry}});
  let rateBeats=.25;
  let current, bpm = initialBpm, randomMode = false, activeVoices = [], seed = 1956, queued = false;
  function setTempo(nextBpm,at,phase) {
    const pending=current&&current.start>context.currentTime+.005;
    const when = at??(pending?current.start:context.currentTime + .005);
    const beat = phase??(pending?current.beat:undefined)??(current ? current.beat + (when - current.start) * bpm / 60 : 0);
    const patterns = randomMode ? buildSequencedPatterns(nextBpm, activeVoices, seed, voiceCount,rateBeats) : Array(voiceCount).fill(buildStutterPattern(nextBpm,8000,rateBeats));
    const buffers = new Map();
    const channels = patterns.map((data, index) => {
      if (!buffers.has(data)) {
        const buffer = context.createBuffer(1, data.length, 8000);
        buffer.copyToChannel(data, 0); buffers.set(data, buffer);
      }
      const source = context.createBufferSource(), mix = context.createGain();
      source.buffer = buffers.get(data); source.loop = true;
      mix.gain.setValueAtTime(current ? 0 : 1, when);
      if (current) mix.gain.linearRampToValueAtTime(1, when + .03);
      source.connect(mix); mix.connect(gates[index].gain);
      source.start(when, (((beat % 16) + 16) % 16) * 60 / nextBpm);
      return { source, mix, data: source.buffer.getChannelData(0) };
    });
    const previous = current;
    current = { channels, start: when, beat, bpm: nextBpm, previous };
    if (previous) previous.channels.forEach(channel => {
      holdParameter(channel.mix.gain, when);
      channel.mix.gain.linearRampToValueAtTime(0, when + .03);
      channel.source.onended = () => {
        channel.source.disconnect(); channel.mix.disconnect();
      };
      channel.source.stop(when + .04);
    });
    bpm = nextBpm;
  }
  function setEnabled(enabled) {
    const now = context.currentTime;
    for (const [mix, value] of [[effectMix, enabled ? 1 : 0], [bypassMix, enabled ? 0 : 1],...taps.flatMap(t=>[[t.wet,enabled?1:0],[t.dry,enabled?0:1]])]) {
      holdParameter(mix.gain, now); mix.gain.linearRampToValueAtTime(value, now + .03);
    }
  }
  function setActiveVoices(next) {
    const key = [...next].sort().join(',');
    if (key === activeVoices.join(',')) return;
    activeVoices = [...next].sort();
    if (randomMode && !queued) {
      queued = true;
      queueMicrotask(() => { queued = false; setTempo(bpm); });
    }
  }
  function setRandom(enabled) {
    if (randomMode === enabled) return;
    randomMode = enabled;
    if (enabled) seed = Math.floor(Math.random() * 4294967296);
    setTempo(bpm);
  }
  function envelope(bank, index, at) {
    if (!bank) return 0;
    const age = at - bank.start;
    if (age < 0) return envelope(bank.previous, index, at);
    const data = bank.channels[index].data;
    const seconds = (bank.beat % 16) * 60 / bank.bpm + age;
    const sample = ((Math.floor(seconds * 8000) % data.length) + data.length) % data.length;
    const value = data[sample];
    if (bank.previous && age < .03) {
      const mix = age / .03;
      return envelope(bank.previous, index, at) * (1 - mix) + value * mix;
    }
    if (bank.previous) bank.previous = undefined;
    return value;
  }
  setTempo(initialBpm);
  return { inputs, output, taps:taps.map(t=>t.tap), setTempo, setRate(beats){if(!Number.isFinite(beats)||beats<.125||beats>4)throw new RangeError("Invalid stutter division");rateBeats=beats;setTempo(bpm)}, setEnabled, setRandom, setActiveVoices,
    getEnvelope: (index, at = context.currentTime) => Math.max(0, (envelope(current, index, at) - .035) / .965) };
}
