import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStutterPattern, buildSequencedPatterns, createStutter } from '../client/public/hella-vox-app/stutter.js';

for (const bpm of [20, 100, 120, 140, 320]) {
  test(`${bpm} BPM: musical length, bounded output, smooth edges, varied bars`, () => {
    const data = buildStutterPattern(bpm);
    assert.equal(data.length, Math.round(16 * 60 / bpm * 8000));
    assert.ok(data.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
    for (const boundary of [0, 16, 32, 48, 64]) {
      const at = Math.min(data.length - 1, Math.round(boundary * 60 / bpm / 4 * 8000));
      assert.ok(data[at] < .06, `Smooth boundary at step ${boundary}`);
    }
    let biggest = 0;
    for (let i = 1; i < data.length; i++) biggest = Math.max(biggest, Math.abs(data[i] - data[i - 1]));
    assert.ok(biggest < .08, 'No abrupt sample discontinuities');
    const bar = Math.round(data.length / 4);
    assert.notDeepEqual(data.slice(0, bar), data.slice(bar, bar * 2));
  });
}
test('Reject invalid tempo before creating an audio buffer', () => {
  for (const bpm of [0, -10, Infinity, NaN, 500]) assert.throws(() => buildStutterPattern(bpm), RangeError);
});

test('Random mode distributes the unchanged pattern to active voices, one hit at a time', () => {
  const base = buildStutterPattern(120);
  const channels = buildSequencedPatterns(120, [0, 2, 4], 1234);
  const hits = [0, 0, 0, 0, 0];
  for (let i = 0; i < base.length; i++) {
    let sounding = 0, maximum = 0;
    channels.forEach((channel, voice) => {
      if (channel[i] > .04) { sounding++; hits[voice]++; }
      maximum = Math.max(maximum, channel[i]);
    });
    assert.ok(sounding <= 1, 'Stutter attacks must not fire all voices together');
    assert.equal(maximum, base[i], 'Preserve the original rhythm and envelope');
  }
  assert.ok(hits[0] > 0 && hits[2] > 0 && hits[4] > 0);
  assert.equal(hits[1] + hits[3], 0);
});
test('One active voice keeps the whole rhythm; no active voices create no hits', () => {
  assert.deepEqual(buildSequencedPatterns(20, [3], 1)[3], buildStutterPattern(20));
  assert.ok(buildSequencedPatterns(320, [], 1).every(data => data.every(value => value < .04)));
});
test('Random assignments are repeatable for one seed and vary across seeds', () => {
  const active = [0, 1, 2, 3, 4];
  assert.deepEqual(buildSequencedPatterns(120, active, 7), buildSequencedPatterns(120, active, 7));
  assert.notDeepEqual(buildSequencedPatterns(120, active, 7), buildSequencedPatterns(120, active, 99));
});
function fakeContext() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelAndHoldAtTime() {} });
  return {
    currentTime: 0,
    createGain: () => ({ gain: param(), connect() {}, disconnect() {} }),
    createBuffer: (_, length) => {
      const data = new Float32Array(length);
      return { copyToChannel: input => data.set(input), getChannelData: () => data };
    },
    createBufferSource: () => ({ connect() {}, disconnect() {}, start() {}, stop() {} }),
  };
}
test('Visual envelope reads the same sample as the audio clock across tempo changes', () => {
  const ctx = fakeContext();
  const effect = createStutter(ctx, 120);
  const first = buildStutterPattern(120);
  for (const index of [32, 250, 700, 1000]) {
    const at = .005 + index / 8000;
    const sample = Math.floor((at - .005) * 8000);
    const expected = Math.max(0, (first[sample] - .035) / .965);
    assert.equal(effect.getEnvelope(0, at), expected);
    assert.equal(effect.getEnvelope(0, at), effect.getEnvelope(4, at));
  }
  ctx.currentTime = 1;
  effect.setTempo(140);
  const data = buildStutterPattern(140), at = 1.2;
  const beat = 2; // Two beats elapsed at 120 BPM before the new source starts.
  const sample = Math.floor(((beat % 16) * 60 / 140 + at - 1.005) * 8000) % data.length;
  assert.equal(effect.getEnvelope(0, at), Math.max(0, (data[sample] - .035) / .965));
});
