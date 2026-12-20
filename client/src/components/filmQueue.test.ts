import test from "node:test";
import assert from "node:assert/strict";
import { FilmQueue } from "./filmQueue.ts";
test("every short film plays once before the opener returns, over 100 cycles", () => {
  for (const count of [10, 11]) {
    const queue = new FilmQueue(count);
    for (let cycle = 0; cycle < 100; cycle++) {
      const rotation = Array.from({ length: count - 1 }, () => queue.next());
      assert.deepEqual(
        [...rotation].sort((a, b) => a - b),
        Array.from({ length: count - 1 }, (_, i) => i + 1)
      );
      assert.equal(queue.next(), 0);
    }
  }
});
test("previous and forward revisit playback history without drawing another film", () => {
  const queue = new FilmQueue(5, () => 0.25),
    first = queue.next(),
    second = queue.next();
  assert.equal(queue.previous(), first);
  assert.equal(queue.next(), second);
  const remaining = [queue.next(), queue.next()];
  assert.equal(new Set([first, second, ...remaining]).size, 4);
  assert.equal(queue.next(), 0);
});
test("previous at start and a single-film library remain valid", () => {
  const queue = new FilmQueue(1);
  assert.equal(queue.previous(), 0);
  assert.equal(queue.next(), 0);
  assert.throws(() => new FilmQueue(0), RangeError);
});
