/**
 * Picks items randomly without repeating recently shown items until the pool is exhausted.
 */
export class MemoryPicker {
  private readonly total: number;
  private pool: number[] = [];
  private lastBatch: number[] = [];

  constructor(total: number) {
    this.total = Math.max(0, total);
    this.refillPool();
  }

  private shuffle(items: number[]): number[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private refillPool(exclude: number[] = []): void {
    const excluded = new Set(exclude);
    const candidates = Array.from({ length: this.total }, (_, i) => i).filter(
      (i) => !excluded.has(i),
    );
    this.pool = this.shuffle(candidates);
  }

  /**
   * Pick `count` distinct indices (when `total >= count`), avoiding `lastBatch` when possible.
   */
  pick(count: number): number[] {
    if (this.total === 0 || count <= 0) return [];

    const target = Math.min(count, this.total);
    const chosen: number[] = [];

    while (chosen.length < target) {
      if (this.pool.length === 0) {
        // Avoid repeating items already in this batch; also avoid lastBatch if enough items exist.
        const canExcludeLast = this.total - chosen.length - this.lastBatch.length >= target - chosen.length;
        const exclude = canExcludeLast ? [...chosen, ...this.lastBatch] : chosen;
        this.refillPool(exclude);
      }

      const next = this.pool.pop();
      if (next !== undefined && !chosen.includes(next)) {
        chosen.push(next);
      }
    }

    this.lastBatch = chosen;
    return chosen;
  }
}
