function hash(...ks) {
  let h = 2166136261
  for (const k of ks) {
    h = Math.imul(h ^ k, 16777619)
    h ^= h >>> 13
    h = Math.imul(h, 0x5bd1e995)
    h ^= h >>> 15
  }
  return h >>> 0
}

class Rng {
  constructor(...ks) { this.s = hash(...ks) }
  next() {
    this.s = (this.s + 0x6d2b79f5) | 0
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  range(a, b) { return a + (b - a) * this.next() }
  int(a, b) { return Math.floor(this.range(a, b + 1)) }
  chance(p) { return this.next() < p }
  pick(xs) { return xs[Math.floor(this.next() * xs.length)] }
  weighted(table) {
    let n = this.next() * table.reduce((s, [, w]) => s + w, 0)
    for (const [v, w] of table) if ((n -= w) < 0) return v
    return table[0][0]
  }
}
