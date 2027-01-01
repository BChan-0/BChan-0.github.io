// indexed versions of slow World methods
World.fast = { rope: true, out: true, open: true, reach: true, clear: true, inside: true, fits: true, string: true, hypot: true, put: true, noise: true, route: true, settle: 0 }
// 'rope,open', 'all' or 'none'
if (globalThis.CITY_FAST) for (const k of Object.keys(World.fast)) if (typeof World.fast[k] === 'boolean') World.fast[k] = globalThis.CITY_FAST.split(',').some(v => v === k || v === 'all')

// Math.hypot inlined
function hypot3(x, y, z) {
  x = Math.abs(x); y = Math.abs(y); z = Math.abs(z)
  let max = 0
  if (x > max) max = x
  if (y > max) max = y
  if (z > max) max = z
  if (max === Infinity) return Infinity
  if (x !== x || y !== y || z !== z) return NaN
  if (max === 0) return 0
  let n = x / max, summand = n * n, sum = summand, comp = (sum - 0) - summand
  n = y / max; summand = n * n - comp
  const pre = sum + summand
  comp = (pre - sum) - summand; sum = pre
  n = z / max; summand = n * n - comp
  return Math.sqrt(sum + summand) * max
}
function hypot2(x, y) {
  x = Math.abs(x); y = Math.abs(y)
  let max = 0
  if (x > max) max = x
  if (y > max) max = y
  if (max === Infinity) return Infinity
  if (x !== x || y !== y) return NaN
  if (max === 0) return 0
  let n = x / max
  const sum = n * n, comp = (sum - 0) - sum
  n = y / max
  return Math.sqrt(sum + (n * n - comp)) * max
}
const HYP3 = World.fast.hypot ? hypot3 : Math.hypot, HYP2 = World.fast.hypot ? hypot2 : Math.hypot
if (World.fast.hypot) len = a => hypot3(a[0], a[1], a[2])

const PAD = 1e-6, GK = 131072, GO = 65536

// nested uniform grids, ids ascending
class Grid {
  constructor() {
    this.size = [4, 16, 64, 256, 1024, 4096, 16384, 65536]
    this.cells = this.size.map(() => new Map())
    this.n = 0
    this.cap = 4096
    this.box = new Float64Array(6 * this.cap)
    this.mark = new Int32Array(this.cap)
    this.tick = 0
    this.found = new Int32Array(1024)
    // no usable bounds, in every query
    this.always = []
    this.k = 1
  }

  add(x0, y0, z0, x1, y1, z1) {
    const id = this.n++
    if (id >= this.cap) {
      this.cap *= 2
      const box = new Float64Array(6 * this.cap), mark = new Int32Array(this.cap)
      box.set(this.box)
      mark.set(this.mark)
      this.box = box
      this.mark = mark
    }
    const b = id * 6, box = this.box
    if (!(isFinite(x0) && isFinite(y0) && isFinite(z0) && isFinite(x1) && isFinite(y1) && isFinite(z1))) {
      box[b] = box[b + 1] = box[b + 2] = -Infinity
      box[b + 3] = box[b + 4] = box[b + 5] = Infinity
      this.always.push(id)
      return id
    }
    box[b] = x0; box[b + 1] = y0; box[b + 2] = z0; box[b + 3] = x1; box[b + 4] = y1; box[b + 5] = z1
    for (let L = 0; ; L++) {
      const c = this.size[L]
      const ax = Math.floor(x0 / c), bx = Math.floor(x1 / c), ay = Math.floor(y0 / c), by = Math.floor(y1 / c), az = Math.floor(z0 / c), bz = Math.floor(z1 / c)
      if ((bx - ax + 1) * (by - ay + 1) * (bz - az + 1) > 32 && L + 1 < this.size.length) continue
      const cells = this.cells[L]
      for (let x = ax; x <= bx; x++) for (let y = ay; y <= by; y++) for (let z = az; z <= bz; z++) {
        const key = (x + GO) + (y + GO) * GK + (z + GO) * GK * GK, list = cells.get(key)
        if (list) list.push(id)
        else cells.set(key, [id])
      }
      return id
    }
  }

  take(list, x0, y0, z0, x1, y1, z1, tick, n) {
    const mark = this.mark, box = this.box
    for (let i = 0; i < list.length; i++) {
      const id = list[i]
      if (mark[id] === tick) continue
      mark[id] = tick
      const b = id * 6
      if (box[b] > x1 || box[b + 3] < x0 || box[b + 1] > y1 || box[b + 4] < y0 || box[b + 2] > z1 || box[b + 5] < z0) continue
      if (n === this.found.length) {
        const f = new Int32Array(n * 2)
        f.set(this.found)
        this.found = f
      }
      this.found[n++] = id
    }
    return n
  }

  // grid
  scan(cells, c, ax, ay, az, bx, by, bz, x0, y0, z0, x1, y1, z1, tick, n) {
    ax = Math.floor(ax / c); ay = Math.floor(ay / c); az = Math.floor(az / c)
    bx = Math.floor(bx / c); by = Math.floor(by / c); bz = Math.floor(bz / c)
    if (!((bx - ax + 1) * (by - ay + 1) * (bz - az + 1) <= cells.size)) {
      for (const list of cells.values()) n = this.take(list, x0, y0, z0, x1, y1, z1, tick, n)
      return n
    }
    for (let x = ax; x <= bx; x++) for (let y = ay; y <= by; y++) for (let z = az; z <= bz; z++) {
      const list = cells.get((x + GO) + (y + GO) * GK + (z + GO) * GK * GK)
      if (list) n = this.take(list, x0, y0, z0, x1, y1, z1, tick, n)
    }
    return n
  }

  start() {
    const tick = ++this.tick
    let n = 0
    for (const id of this.always) n = this.take([id], -Infinity, -Infinity, -Infinity, Infinity, Infinity, Infinity, tick, n)
    return n
  }

  // ids left; return count
  near(x0, y0, z0, x1, y1, z1, sorted = false) {
    let n = this.start()
    const tick = this.tick
    for (let L = 0; L < this.size.length; L++) {
      const cells = this.cells[L]
      if (cells.size) n = this.scan(cells, this.size[L], x0, y0, z0, x1, y1, z1, x0, y0, z0, x1, y1, z1, tick, n)
    }
    if (sorted && n > 1) this.found.subarray(0, n).sort()
    return n
  }

  // boxes near p + t d, t0 to t1
  along(p, d, t0, t1) {
    let n = this.start()
    const tick = this.tick
    const A = [p[0] + d[0] * t0, p[1] + d[1] * t0, p[2] + d[2] * t0], B = [p[0] + d[0] * t1, p[1] + d[1] * t1, p[2] + d[2] * t1]
    const lo = [0, 1, 2].map(i => Math.min(A[i], B[i]) - PAD), hi = [0, 1, 2].map(i => Math.max(A[i], B[i]) + PAD)
    const ex = hi[0] - lo[0], ey = hi[1] - lo[1], ez = hi[2] - lo[2], a = ex >= ey && ex >= ez ? 0 : ey >= ez ? 1 : 2, run = B[a] - A[a]
    const from = [0, 0, 0], to = [0, 0, 0]
    for (let L = 0; L < this.size.length; L++) {
      const cells = this.cells[L], c = this.size[L]
      if (!cells.size) continue
      const i0 = Math.floor(lo[a] / c), i1 = Math.floor(hi[a] / c)
      if (i0 === i1 || !(Math.abs(run) > 1e-9) || (i1 - i0) * 2 > cells.size) {
        n = this.scan(cells, c, lo[0], lo[1], lo[2], hi[0], hi[1], hi[2], lo[0], lo[1], lo[2], hi[0], hi[1], hi[2], tick, n)
        continue
      }
      for (let i = i0; i <= i1; i++) {
        let s0 = (i * c - PAD - A[a]) / run, s1 = ((i + 1) * c + PAD - A[a]) / run
        if (s0 > s1) { const t = s0; s0 = s1; s1 = t }
        s0 = Math.max(0, s0)
        s1 = Math.min(1, s1)
        if (s0 > s1) continue
        for (let k = 0; k < 3; k++) {
          const u = A[k] + (B[k] - A[k]) * s0, v = A[k] + (B[k] - A[k]) * s1
          from[k] = Math.max(lo[k], Math.min(u, v) - PAD - 1e-9 * c)
          to[k] = Math.min(hi[k], Math.max(u, v) + PAD + 1e-9 * c)
        }
        from[a] = Math.max(lo[a], i * c)
        to[a] = Math.min(hi[a], i * c + c * 0.5)
        n = this.scan(cells, c, from[0], from[1], from[2], to[0], to[1], to[2], lo[0], lo[1], lo[2], hi[0], hi[1], hi[2], tick, n)
      }
    }
    if (n > 1) this.found.subarray(0, n).sort()
    return n
  }
}

// points by cell
class Points {
  constructor(cell) {
    this.c = cell
    this.cells = new Map()
    this.n = 0
  }
  add(p) {
    const c = this.c, key = (Math.floor(p[0] / c) + GO) + (Math.floor(p[1] / c) + GO) * GK + (Math.floor(p[2] / c) + GO) * GK * GK, list = this.cells.get(key)
    if (list) list.push(this.n++)
    else this.cells.set(key, [this.n++])
  }
  near(p, d) {
    const c = this.c, out = []
    for (let x = Math.floor((p[0] - d) / c); x <= Math.floor((p[0] + d) / c); x++)
      for (let y = Math.floor((p[1] - d) / c); y <= Math.floor((p[1] + d) / c); y++)
        for (let z = Math.floor((p[2] - d) / c); z <= Math.floor((p[2] + d) / c); z++) {
          const list = this.cells.get((x + GO) + (y + GO) * GK + (z + GO) * GK * GK)
          if (list) for (let i = 0; i < list.length; i++) out.push(list[i])
        }
    return out.sort((a, b) => a - b)
  }
}

// world box of |dirs[i] . v| <= h[i], _b[6]: margin growth
const _b = new Float64Array(7)
function bounds(o, dirs, h0, h1, h2) {
  const a = dirs[0], b = dirs[1], c = dirs[2]
  const px = b[1] * c[2] - b[2] * c[1], py = b[2] * c[0] - b[0] * c[2], pz = b[0] * c[1] - b[1] * c[0]
  const qx = c[1] * a[2] - c[2] * a[1], qy = c[2] * a[0] - c[0] * a[2], qz = c[0] * a[1] - c[1] * a[0]
  const rx = a[1] * b[2] - a[2] * b[1], ry = a[2] * b[0] - a[0] * b[2], rz = a[0] * b[1] - a[1] * b[0]
  const k = 1 / Math.abs(a[0] * px + a[1] * py + a[2] * pz)
  const ex = (Math.abs(px) * h0 + Math.abs(qx) * h1 + Math.abs(rx) * h2) * k + PAD
  const ey = (Math.abs(py) * h0 + Math.abs(qy) * h1 + Math.abs(ry) * h2) * k + PAD
  const ez = (Math.abs(pz) * h0 + Math.abs(qz) * h1 + Math.abs(rz) * h2) * k + PAD
  _b[0] = o[0] - ex; _b[1] = o[1] - ey; _b[2] = o[2] - ez; _b[3] = o[0] + ex; _b[4] = o[1] + ey; _b[5] = o[2] + ez
  _b[6] = Math.max(Math.abs(px) + Math.abs(qx) + Math.abs(rx), Math.abs(py) + Math.abs(qy) + Math.abs(ry), Math.abs(pz) + Math.abs(qz) + Math.abs(rz)) * k
  return _b
}

// centre, axes, half sizes, radius
function flatten(s, G, b) {
  const o = s.o, D = s.dirs, h = s.half
  G[b] = o[0]; G[b + 1] = o[1]; G[b + 2] = o[2]
  for (let i = 0; i < 3; i++) { G[b + 3 + i * 3] = D[i][0]; G[b + 4 + i * 3] = D[i][1]; G[b + 5 + i * 3] = D[i][2] }
  G[b + 12] = h[0]; G[b + 13] = h[1]; G[b + 14] = h[2]; G[b + 15] = s.R
}

// out() without allocating, push in res
function outFlat(G, b, round, px, py, pz, m, hasFrom, fx, fy, fz, res) {
  const vx = px - G[b], vy = py - G[b + 1], vz = pz - G[b + 2], h0 = G[b + 12], h1 = G[b + 13], h2 = G[b + 14]
  const l0 = vx * G[b + 3] + vy * G[b + 4] + vz * G[b + 5]
  if (round === 0) {
    const k0 = h0 + m - Math.abs(l0)
    if (k0 <= 0) return false
    const l1 = vx * G[b + 6] + vy * G[b + 7] + vz * G[b + 8], k1 = h1 + m - Math.abs(l1)
    if (k1 <= 0) return false
    const l2 = vx * G[b + 9] + vy * G[b + 10] + vz * G[b + 11], k2 = h2 + m - Math.abs(l2)
    if (k2 <= 0) return false
    let best = 0, pen = k0
    if (k1 < pen) { pen = k1; best = 1 }
    if (k2 < pen) { pen = k2; best = 2 }
    let sign = Math.sign(best === 0 ? l0 : best === 1 ? l1 : l2)
    if (hasFrom) {
      const gx = fx - G[b], gy = fy - G[b + 1], gz = fz - G[b + 2]
      let far = 0, c = gx * G[b + 3] + gy * G[b + 4] + gz * G[b + 5], over = Math.abs(c) - h0
      if (over > far) { far = over; best = 0; pen = h0 + m - Math.sign(c) * l0; sign = Math.sign(c) }
      c = gx * G[b + 6] + gy * G[b + 7] + gz * G[b + 8]; over = Math.abs(c) - h1
      if (over > far) { far = over; best = 1; pen = h1 + m - Math.sign(c) * l1; sign = Math.sign(c) }
      c = gx * G[b + 9] + gy * G[b + 10] + gz * G[b + 11]; over = Math.abs(c) - h2
      if (over > far) { best = 2; pen = h2 + m - Math.sign(c) * l2; sign = Math.sign(c) }
    }
    const k = sign * pen, e = b + 3 + best * 3
    res[0] = G[e] * k; res[1] = G[e + 1] * k; res[2] = G[e + 2] * k
    return true
  }
  const l1 = vx * G[b + 6] + vy * G[b + 7] + vz * G[b + 8], l2 = vx * G[b + 9] + vy * G[b + 10] + vz * G[b + 11]
  if (round === 1) {
    const cap = h1 + m - Math.abs(l1)
    if (cap <= 0 || Math.abs(l0) >= h0 + m || Math.abs(l2) >= h0 + m) return false
    const rho = HYP2(l0, l2), side = h0 + m - rho
    if (side <= 0) return false
    if (hasFrom) {
      const gx = fx - G[b], gy = fy - G[b + 1], gz = fz - G[b + 2]
      const f1 = gx * G[b + 6] + gy * G[b + 7] + gz * G[b + 8], fr = HYP2(gx * G[b + 3] + gy * G[b + 4] + gz * G[b + 5], gx * G[b + 9] + gy * G[b + 10] + gz * G[b + 11])
      if (Math.abs(f1) > h1 && Math.abs(f1) - h1 > fr - h0) {
        const k = Math.sign(f1) * (h1 + m - Math.sign(f1) * l1)
        res[0] = G[b + 6] * k; res[1] = G[b + 7] * k; res[2] = G[b + 8] * k
        return true
      }
      if (fr > h0 && rho > 1e-6) {
        const ka = l0 / rho * side, kb = l2 / rho * side
        res[0] = G[b + 3] * ka + G[b + 9] * kb; res[1] = G[b + 4] * ka + G[b + 10] * kb; res[2] = G[b + 5] * ka + G[b + 11] * kb
        return true
      }
    }
    if (cap < side || rho < 1e-6) {
      const k = Math.sign(l1) * cap
      res[0] = G[b + 6] * k; res[1] = G[b + 7] * k; res[2] = G[b + 8] * k
      return true
    }
    const ka = l0 / rho * side, kb = l2 / rho * side
    res[0] = G[b + 3] * ka + G[b + 9] * kb; res[1] = G[b + 4] * ka + G[b + 10] * kb; res[2] = G[b + 5] * ka + G[b + 11] * kb
    return true
  }
  const u = HYP3(l0 / (h0 + m), l1 / (h1 + m), l2 / (h2 + m))
  if (u >= 1 || u < 1e-6) return false
  const k = 1 / u - 1
  res[0] = vx * k; res[1] = vy * k; res[2] = vz * k
  return true
}

// rope buffers reused
class Sites {
  constructor() {
    this.X = new Float64Array(73 * 3)
    this.W = new Float64Array(73 * 3)
    this.ref = new Float64Array(145 * 3)
    this.lists = new Array(145).fill(null)
    this.res = new Float64Array(3)
    this.known = new Int32Array(0)
    this.tick = 0
  }
  begin(g, mid, span, slop, M, sites) {
    this.g = g
    this.G = g.geo
    this.round = g.round
    this.box = g.box
    this.mx = mid[0]; this.my = mid[1]; this.mz = mid[2]
    this.span = span
    this.slop = slop
    this.M = M
    this.ref.fill(NaN, 0, sites * 3)
    if (this.known.length < g.n) this.known = new Int32Array(g.n * 2 + 64)
    this.tick += 2
  }
  near(id) {
    const v = this.known[id], tick = this.tick
    if (v === tick) return true
    if (v === tick + 1) return false
    const G = this.G, b = id * 16, yes = HYP3(G[b] - this.mx, G[b + 1] - this.my, G[b + 2] - this.mz) < G[b + 15] + this.span + 2
    this.known[id] = yes ? tick : tick + 1
    return yes
  }
  strayed(k, x, y, z) {
    const r = this.ref, s = this.slop, b = k * 3
    return !(Math.abs(x - r[b]) <= s && Math.abs(y - r[b + 1]) <= s && Math.abs(z - r[b + 2]) <= s)
  }
  look(k, x, y, z) {
    const g = this.g, e = this.slop + this.M, count = g.near(x - e, y - e, z - e, x + e, y + e, z + e, true), found = g.found, list = []
    for (let i = 0; i < count; i++) if (this.near(found[i])) list.push(found[i])
    const r = this.ref, b = k * 3
    r[b] = x; r[b + 1] = y; r[b + 2] = z
    return this.lists[k] = list
  }
}
const SITES = new Sites()

// settle
function relax(S, n, last, rest, m, settle) {
  const X = S.X, W = S.W, G = S.G, round = S.round, box = S.box, M = S.M, res = S.res, lists = S.lists, fall = rest * 0.07
  for (let step = 0; step < 110; step++) {
    for (let i = 1; i <= last; i++) for (let c = 0; c < 3; c++) {
      const j = i * 3 + c, v = (X[j] - W[j]) * 0.86
      W[j] = X[j]
      X[j] += v - (c === 1 ? fall : 0)
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < n; i++) {
        const a = i * 3, b = a + 3, d0 = X[b] - X[a], d1 = X[b + 1] - X[a + 1], d2 = X[b + 2] - X[a + 2], l = HYP3(d0, d1, d2) || 1e-6, k = (l - rest) / l
        const wa = i === 0 ? 0 : 1, wb = i + 1 > last ? 0 : 1
        if (!(wa + wb)) continue
        // 1 / (wa + wb)
        const w = wa + wb === 2 ? 0.5 : 1
        X[a] += d0 * k * wa * w; X[a + 1] += d1 * k * wa * w; X[a + 2] += d2 * k * wa * w
        X[b] -= d0 * k * wb * w; X[b + 1] -= d1 * k * wb * w; X[b + 2] -= d2 * k * wb * w
      }
      for (let i = 1; i <= last; i++) {
        const a = i * 3
        let list = S.strayed(i, X[a], X[a + 1], X[a + 2]) ? S.look(i, X[a], X[a + 1], X[a + 2]) : lists[i]
        for (let j = 0; j < list.length; j++) {
          const id = list[j], e = id * 6, qx = X[a], qy = X[a + 1], qz = X[a + 2]
          if (qx < box[e] - M || qx > box[e + 3] + M || qy < box[e + 1] - M || qy > box[e + 4] + M || qz < box[e + 2] - M || qz > box[e + 5] + M) continue
          const b = id * 16, dx = qx - G[b], dy = qy - G[b + 1], dz = qz - G[b + 2], far = G[b + 15] + m
          if (dx * dx + dy * dy + dz * dz > far * far) continue
          if (!outFlat(G, b, round[id], qx, qy, qz, m, true, W[a], W[a + 1], W[a + 2], res)) continue
          for (let c = 0; c < 3; c++) { X[a + c] += res[c]; W[a + c] += (X[a + c] - W[a + c]) * 0.7 }
          if (S.strayed(i, X[a], X[a + 1], X[a + 2])) {
            list = S.look(i, X[a], X[a + 1], X[a + 2])
            j = -1
            while (j + 1 < list.length && list[j + 1] <= id) j += 1
          }
        }
      }
      for (let i = 0; i < n; i++) {
        const a = i * 3, b = a + 3, cx = X[a] + (X[b] - X[a]) * 0.5, cy = X[a + 1] + (X[b + 1] - X[a + 1]) * 0.5, cz = X[a + 2] + (X[b + 2] - X[a + 2]) * 0.5, k = n + 1 + i
        const list = S.strayed(k, cx, cy, cz) ? S.look(k, cx, cy, cz) : lists[k]
        let have = false, fx = 0, fy = 0, fz = 0
        for (let j = 0; j < list.length; j++) {
          const id = list[j], e = id * 6
          if (cx < box[e] - M || cx > box[e + 3] + M || cy < box[e + 1] - M || cy > box[e + 4] + M || cz < box[e + 2] - M || cz > box[e + 5] + M) continue
          const t = id * 16, dx = cx - G[t], dy = cy - G[t + 1], dz = cz - G[t + 2], far = G[t + 15] + m
          if (dx * dx + dy * dy + dz * dz > far * far) continue
          if (!have) {
            have = true
            fx = W[a] + (W[b] - W[a]) * 0.5; fy = W[a + 1] + (W[b + 1] - W[a + 1]) * 0.5; fz = W[a + 2] + (W[b + 2] - W[a + 2]) * 0.5
          }
          if (!outFlat(G, t, round[id], cx, cy, cz, m, true, fx, fy, fz, res)) continue
          if (i > 0) { X[a] += res[0]; X[a + 1] += res[1]; X[a + 2] += res[2] }
          if (i + 1 <= last) { X[b] += res[0]; X[b + 1] += res[1]; X[b + 2] += res[2] }
        }
      }
    }
    if (settle) {
      let moved = 0
      for (let j = 3; j < last * 3 + 3; j++) moved = Math.max(moved, Math.abs(X[j] - W[j]))
      if (moved < settle) return step + 1
    }
  }
  return 110
}

// bend round corners, separate from relax() for JIT
function bendRound(world, S, pts, m) {
  const g = S.g, solids = world.solids, bent = [pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], d = sub(pts[i], a), count = g.along(a, d, 0.02, 0.98), found = g.found
    for (let j = 0; j < count; j++) {
      if (!S.near(found[j])) continue
      const s = solids[found[j]], hit = world.cut(s, a, d, 0.02, 0.98)
      if (!hit) continue
      const c = add(a, d, (hit[0] + hit[1]) / 2), push = world.out(s, c, m)
      if (push) { bent.push(add(c, push)); break }
    }
    bent.push(pts[i])
  }
  return bent
}

{
  const P = World.prototype, { rope, out, open, reach, clear, inside, fits, string, put } = P

  P.index = function () {
    const g = this.grid ||= Object.assign(new Grid(), { geo: new Float64Array(16 * 4096), round: new Uint8Array(4096) }), solids = this.solids
    while (g.n < solids.length) {
      const s = solids[g.n], h = s.half
      // out() uses one radius, cut() both
      const b = bounds(s.o, s.dirs, h[0], h[1], s.round === 1 ? Math.max(h[0], h[2]) : h[2])
      if (b[6] > g.k && isFinite(b[6])) g.k = b[6]
      const id = g.add(b[0], b[1], b[2], b[3], b[4], b[5])
      if (g.round.length < g.cap) {
        const geo = new Float64Array(16 * g.cap), round = new Uint8Array(g.cap)
        geo.set(g.geo)
        round.set(g.round)
        g.geo = geo
        g.round = round
      }
      flatten(s, g.geo, id * 16)
      g.round[id] = s.round
    }
    return g
  }

  const _one = new Float64Array(16), _res = new Float64Array(3)
  P.out = function (s, p, m, from) {
    if (!World.fast.out) return out.call(this, s, p, m, from)
    flatten(s, _one, 0)
    if (!(from ? outFlat(_one, 0, s.round, p[0], p[1], p[2], m, true, from[0], from[1], from[2], _res) : outFlat(_one, 0, s.round, p[0], p[1], p[2], m, false, 0, 0, 0, _res))) return null
    return [_res[0], _res[1], _res[2]]
  }

  P.inside = function (p, m = 0) {
    if (!World.fast.inside) return inside.call(this, p, m)
    const g = this.bigGrid ||= Object.assign(new Grid(), { ids: [], seen: 0 }), solids = this.solids
    for (; g.seen < solids.length; g.seen++) {
      const s = solids[g.seen], h = s.half
      if (!s.big) continue
      const b = bounds(s.o, s.dirs, h[0], h[1], s.round === 1 ? Math.max(h[0], h[2]) : h[2])
      if (b[6] > g.k && isFinite(b[6])) g.k = b[6]
      g.ids.push(g.seen)
      g.add(b[0], b[1], b[2], b[3], b[4], b[5])
    }
    const e = m * g.k + PAD, n = g.near(p[0] - e, p[1] - e, p[2] - e, p[0] + e, p[1] + e, p[2] + e), found = g.found
    for (let i = 0; i < n; i++) {
      const s = solids[g.ids[found[i]]]
      if (len(sub(p, s.o)) < s.R + m && this.out(s, p, m)) return true
    }
    return false
  }

  P.open = function (a) {
    if (!World.fast.open) return open.call(this, a)
    if (a.ok !== undefined) return a.ok
    const g = this.index(), e = 0.25 * g.k + PAD, solids = this.solids
    const blocked = p => {
      const n = g.near(p[0] - e, p[1] - e, p[2] - e, p[0] + e, p[1] + e, p[2] + e), found = g.found
      for (let i = 0; i < n; i++) {
        const s = solids[found[i]]
        if (len(sub(p, s.o)) < s.R + 0.3 && this.out(s, p, 0.25)) return true
      }
      return false
    }
    for (let k = 0; k < (a.n ? 6 : 1); k++) {
      if (!blocked(a.via)) return a.ok = true
      if (a.n) a.via = add(a.via, a.n, 0.5)
    }
    return a.ok = false
  }

  P.reach = function (p, q, { ext = 0.5, bed = 0.4, hang = false } = {}) {
    if (!World.fast.reach) return reach.call(this, p, q, { ext, bed, hang })
    const d = sub(q, p), L = len(d), lo = -ext, hi = 1 + ext
    const g = this.index(), n = g.along(p, d, lo, hi), found = g.found, solids = this.solids, ins = []
    for (let i = 0; i < n; i++) {
      const hit = this.cut(solids[found[i]], p, d, lo, hi)
      if (hit) ins.push(hit)
    }
    ins.sort((a, b) => a[0] - b[0])
    const walls = []
    for (const i of ins) {
      const last = walls[walls.length - 1]
      if (last && i[0] <= last[1]) last[1] = Math.max(last[1], i[1])
      else walls.push([...i])
    }
    const e = bed / L, at = t => add(p, d, t)
    if (hang) {
      const from = walls.find(w => w[0] <= 0 && w[1] > 0), t0 = from ? from[1] : 0
      const stop = walls.find(w => w[0] > t0 + 1e-6)
      return [at(t0), at(stop ? Math.min(1, stop[0] + e) : 1)]
    }
    let best = null, most = 0.2
    for (let i = 0; i + 1 < walls.length; i++) {
      const a = walls[i][1], b = walls[i + 1][0], seen = Math.min(b, 1) - Math.max(a, 0)
      if (seen > most) { most = seen; best = [at(a - e), at(b + e)] }
    }
    return best
  }

  P.clear = function (p, q) {
    if (!World.fast.clear) return clear.call(this, p, q)
    const d = sub(q, p), L = len(d), e = Math.min(0.1, 0.1 / L), mid = mix(p, q, 0.5)
    const g = this.index(), n = g.along(p, d, e, 1 - e), found = g.found, solids = this.solids
    for (let i = 0; i < n; i++) {
      const s = solids[found[i]]
      if (len(sub(s.o, mid)) < s.R + L / 2 && this.cut(s, p, d, e, 1 - e)) return false
    }
    return true
  }

  P.rope = function (path, slack, r, free = false) {
    if (!World.fast.rope) return rope.call(this, path, slack, r, free)
    const legs = path.slice(1).map((b, i) => len(sub(b, path[i]))), run = legs.reduce((a, b) => a + b, 0)
    const p = path[0], q = path[path.length - 1]
    const L = run * (1 + slack), n = Math.min(72, Math.max(6, Math.round(L / 0.9))), rest = L / n
    const mid = free ? p : mix(p, q, 0.5), span = free ? L : L / 2
    const g = this.index(), S = SITES, X = S.X, W = S.W
    for (let i = 0; i <= n; i++) {
      let d = run * i / n, k = 0
      while (k < legs.length - 1 && d > legs[k]) d -= legs[k++]
      const at = mix(path[k], path[k + 1], legs[k] ? d / legs[k] : 0)
      for (let c = 0; c < 3; c++) X[i * 3 + c] = W[i * 3 + c] = at[c]
    }
    const last = free ? n : n - 1, m = r + 0.14
    S.begin(g, mid, span, World.fast.slop ?? Math.max(1, rest), m * g.k + PAD, 2 * n + 1)
    const steps = relax(S, n, last, rest, m, World.fast.settle)
    World.skipped = (World.skipped || 0) + 110 - steps
    World.steps = (World.steps || 0) + 110
    const pts = []
    for (let i = 0; i <= n; i++) pts.push([X[i * 3], X[i * 3 + 1], X[i * 3 + 2]])
    return bendRound(this, S, pts, m)
  }

  P.pipeIndex = function () {
    const g = this.pipeGrid ||= Object.assign(new Grid(), { r: 0 }), pipes = this.pipes
    while (g.n < pipes.length) {
      const { p, q, r } = pipes[g.n]
      if (r > g.r) g.r = r
      g.add(Math.min(p[0], q[0]) - PAD, Math.min(p[1], q[1]) - PAD, Math.min(p[2], q[2]) - PAD, Math.max(p[0], q[0]) + PAD, Math.max(p[1], q[1]) + PAD, Math.max(p[2], q[2]) + PAD)
    }
    return g
  }

  P.fits = function (hulls, { m = 0.6, inset = Infinity } = {}) {
    if (!World.fast.fits) return fits.call(this, hulls, { m, inset })
    const g = this.index(), pg = this.pipeIndex(), solids = this.solids, pipes = this.pipes, box = g.box
    for (const h of hulls) {
      let b = bounds(h.o, h.dirs, h.half[0] + m + pg.r, h.half[1] + m + pg.r, h.half[2] + m + pg.r)
      const count = pg.near(b[0], b[1], b[2], b[3], b[4], b[5]), ids = pg.found.slice(0, count)
      for (const id of ids) {
        const { p, q, r } = pipes[id]
        const L = len(sub(q, p))
        if (len(sub(mix(p, q, 0.5), h.o)) > h.R + L / 2 + r + m) continue
        const n = Math.max(1, Math.ceil(L / 0.5))
        for (let i = 0; i <= n; i++) if (this.within(h, mix(p, q, i / n), r + m)) return false
      }
      const near = this.hulls.filter(o => len(sub(o.o, h.o)) < o.R + h.R + m)
      const solid = []
      if (inset < h.half[0]) {
        const D = h.dirs, hh = h.half, o = h.o
        const ex = Math.abs(D[0][0]) * hh[0] + Math.abs(D[1][0]) * hh[1] + Math.abs(D[2][0]) * hh[2] + PAD
        const ey = Math.abs(D[0][1]) * hh[0] + Math.abs(D[1][1]) * hh[1] + Math.abs(D[2][1]) * hh[2] + PAD
        const ez = Math.abs(D[0][2]) * hh[0] + Math.abs(D[1][2]) * hh[1] + Math.abs(D[2][2]) * hh[2] + PAD
        const count = g.near(o[0] - ex, o[1] - ey, o[2] - ez, o[0] + ex, o[1] + ey, o[2] + ez), found = g.found
        for (let i = 0; i < count; i++) {
          const s = solids[found[i]]
          if (len(sub(s.o, h.o)) < s.R + h.R) solid.push(found[i])
        }
      }
      if (!near.length && !solid.length) continue
      const n = h.half.map(v => Math.min(60, Math.ceil(v * 2 / 1.2)))
      for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let k = 0; k <= n[2]; k++) {
        const c = [i / n[0] - 0.5, j / n[1] - 0.5, k / n[2] - 0.5].map((t, a) => t * 2 * h.half[a])
        const pt = add(add(add(h.o, h.dirs[0], c[0]), h.dirs[1], c[1]), h.dirs[2], c[2])
        if (h.arch && !this.within(h, pt)) continue
        if (near.some(o => this.within(o, pt, m))) return false
        if (Math.abs(c[0]) < h.half[0] - inset) for (let t = 0; t < solid.length; t++) {
          const e = solid[t] * 6
          if (pt[0] < box[e] || pt[0] > box[e + 3] || pt[1] < box[e + 1] || pt[1] > box[e + 4] || pt[2] < box[e + 2] || pt[2] > box[e + 5]) continue
          if (this.out(solids[solid[t]], pt, 0)) return false
        }
      }
    }
    return true
  }

  P.string = function (p, q, sag, r) {
    if (!World.fast.string) return string.call(this, p, q, sag, r)
    const pg = this.anchorGrid ||= new Points(32), anchors = this.anchors
    while (pg.n < anchors.length) pg.add(anchors[pg.n].p)
    const near = at => pg.near(at, 30).map(i => [len(sub(anchors[i].p, at)), anchors[i]]).filter(e => e[0] < 30 && !(e[1].used > 1) && this.open(e[1])).sort((x, y) => x[0] - y[0]).slice(0, 8).map(e => e[1])
    const A = near(p), B = near(q)
    for (const a of A) for (const b of B)
      if (a !== b && this.leaves(a, b) && this.leaves(b, a) && this.clear(a.via, b.via)) {
        a.used = (a.used || 0) + 1
        b.used = (b.used || 0) + 1
        return this.cable(a.p, b.p, sag, r, { fit: false, strays: Math.round(this.mess * 1.2), via: [a.via, b.via] })
      }
  }

  const solidOf = (round, x, y, z, o, lx, ly, lz) => {
    // big: middle size at least 5
    let a = lx, b = ly, t
    if (a > b) { t = a; a = b; b = t }
    if (b > lz) b = lz
    if (a > b) b = a
    return { o, round, big: b >= 5, axes: [mul(x, 1 / dot(x, x)), mul(y, 1 / dot(y, y)), mul(z, 1 / dot(z, z))], dirs: [mul(x, 1 / lx), mul(y, 1 / ly), mul(z, 1 / lz)], half: [lx / 2, ly / 2, lz / 2], R: HYP3(lx, ly, lz) / 2 }
  }
  P.put = function (shape, x, y, z, o, mat = CONCRETE) {
    if (!World.fast.put) return put.call(this, shape, x, y, z, o, mat)
    if (mat === CONCRETE) {
      const lx = len(x), ly = len(y), lz = len(z)
      let a = lx, b = ly, c = lz, t
      if (a > b) { t = a; a = b; b = t }
      if (b > c) { t = b; b = c; c = t }
      if (a > b) b = a
      if (b >= 1 && c >= 2) {
        if (SOLID[shape] !== undefined) this.solids.push(solidOf(SOLID[shape], x, y, z, o, lx, ly, lz))
        else for (const [round, at, k] of slices(shape, Math.min(7, Math.max(2, Math.ceil(c / 2))))) {
          const sx = mul(x, k[0]), sy = mul(y, k[1]), sz = mul(z, k[2])
          this.solids.push(solidOf(round, sx, sy, sz, add(add(add(o, x, at[0]), y, at[1]), z, at[2]), len(sx), len(sy), len(sz)))
        }
      }
    }
    let h = 2166136261
    h = Math.imul(h ^ (o[0] * 50), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
    h = Math.imul(h ^ (o[1] * 50), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
    h = Math.imul(h ^ (o[2] * 50), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
    this.parts[shape].push(x[0], x[1], x[2], y[0], y[1], y[2], z[0], z[1], z[2], o[0], o[1], o[2], mat, (h >>> 0) % 97)
  }
}
