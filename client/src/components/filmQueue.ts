/** Opening film, one shuffled pass through every other film, then opening again. */
export class FilmQueue {
  private pool: number[] = [];
  private history = [0];
  private cursor = 0;
  constructor(
    public readonly count: number,
    private random: () => number = Math.random
  ) {
    if (!Number.isInteger(count) || count < 1)
      throw new RangeError("At least one film is required");
    this.shuffle();
  }
  private shuffle() {
    this.pool = Array.from({ length: this.count - 1 }, (_, i) => i + 1);
    for (let i = this.pool.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [this.pool[i], this.pool[j]] = [this.pool[j], this.pool[i]];
    }
  }
  next() {
    if (this.cursor + 1 < this.history.length)
      return this.history[++this.cursor];
    const next = this.pool.shift() ?? 0;
    if (next === 0) this.shuffle();
    this.history.push(next);
    this.cursor++;
    return next;
  }
  previous() {
    return this.history[(this.cursor = Math.max(0, this.cursor - 1))];
  }
}
