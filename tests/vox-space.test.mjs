import test from 'node:test';
import assert from 'node:assert/strict';
import { SPACE_MODES, spaceSettings } from '../client/public/hella-vox-app/space.js';

test('Space modes select one effect at a time with stable feedback', () => {
  for (const mode of SPACE_MODES) for (const amount of [0, .35, 1]) {
    const settings = spaceSettings(mode, amount, 120);
    assert.equal([settings.reverbLevel, settings.echoLevel, settings.delayLevel].filter(value => value > 0).length, 1);
    assert.ok(settings.echoFeedback >= 0 && settings.echoFeedback < .7);
    assert.ok(settings.delayFeedback >= 0 && settings.delayFeedback < .7);
  }
});
test('Repeats remain on the musical grid and inside the four-second delay capacity', () => {
  for (const bpm of [20, 120, 320]) {
    const settings = spaceSettings('echo', .5, bpm);
    assert.equal(settings.echoTime, 60 / bpm);
    assert.equal(settings.delayTime, 60 / bpm * .75);
    assert.ok(settings.echoTime > 0 && settings.echoTime < 4);
    assert.ok(settings.delayTime > 0 && settings.delayTime < 4);
  }
});
test('Reject invalid effect settings', () => {
  assert.throws(() => spaceSettings('bad', .5, 120), RangeError);
  assert.throws(() => spaceSettings('echo', 1.1, 120), RangeError);
  assert.throws(() => spaceSettings('delay', .5, 0), RangeError);
});
