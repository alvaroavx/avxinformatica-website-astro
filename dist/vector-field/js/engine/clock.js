/** Fixed 60 Hz simulation, bounded catch-up; no browser dependencies. */
export class Clock {
  constructor() { this.step = 1 / 60; this.pending = 0; }
  reset() { this.pending = 0; }
  advance(elapsed, update) {
    this.pending += Number.isFinite(elapsed) ? Math.max(0, Math.min(.1, elapsed)) : 0;
    let count = 0;
    while (this.pending + 1e-10 >= this.step) {
      this.pending -= this.step;
      count++;
      if (update(this.step) === false) { this.reset(); break; }
    }
    return count;
  }
}
