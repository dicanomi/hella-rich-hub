import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStutterPattern } from '../client/public/hella-vox-app/stutter.js';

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
