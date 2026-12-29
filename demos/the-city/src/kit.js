const CONCRETE = 0, BLACK = 1, SPOT = 2, PLAIN = 3, WIRE = 4
const SOLID = { cube: 0, tube: 1, drum: 1, ball: 2 }
const SHAPES = ['cube', 'tube', 'drum', 'ball', 'cone', 'taper', 'wedge', 'arch']

const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const sub = (a, b) => add(a, b, -1)
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = a => Math.hypot(a[0], a[1], a[2])
const norm = a => mul(a, 1 / len(a))
const mix = (a, b, t) => add(a, sub(b, a), t)

class World {
  constructor(seed) {
    this.seed = seed
    // how loose the drawing hand is: seeds come out either tidy or messy
    const m = hash(seed, 77) / 4294967296
    this.mess = World.mess ?? (m < 0.5 ? m * 0.4 : 0.2 + m * 0.8)
    this.parts = Object.fromEntries(SHAPES.map(s => [s, []]))
    this.solids = []
    this.anchors = []
    this.queue = []
    this.pipes = []
    this.hulls = []
  }

  // a hitbox: an oriented box, with an arch's opening cut out of it if it has one.
  // Bridges, arches and viaducts claim theirs, and nothing may be built through a claimed one
  hull(o, x, y, z, arch = false) {
    const size = [x, y, z].map(len)
    return { o, round: 0, arch, dirs: [x, y, z].map(norm), half: size.map(v => v / 2), R: len(size) / 2 }
  }

  // is p inside hitbox h, or within m of it
  within(h, p, m = 0) {
    if (len(sub(p, h.o)) > h.R + m || !this.out(h, p, m)) return false
    if (!h.arch) return true
    const v = sub(p, h.o), a = 0.8 * h.half[0] - m, b = 1.72 * h.half[1] - m
    return !(a > 0 && b > 0 && (dot(v, h.dirs[0]) / a) ** 2 + ((dot(v, h.dirs[1]) + h.half[1]) / b) ** 2 < 1)
  }

  // do these hitboxes stand clear of every pipe and every hitbox already claimed?
  // inset: also of everything solid, except within that distance of their two ends, which rest in walls
  fits(hulls, { m = 0.6, inset = Infinity } = {}) {
    for (const h of hulls) {
      for (const { p, q, r } of this.pipes) {
        const L = len(sub(q, p))
        if (len(sub(mix(p, q, 0.5), h.o)) > h.R + L / 2 + r + m) continue
        const n = Math.max(1, Math.ceil(L / 0.5))
        for (let i = 0; i <= n; i++) if (this.within(h, mix(p, q, i / n), r + m)) return false
      }
      const near = this.hulls.filter(o => len(sub(o.o, h.o)) < o.R + h.R + m)
      const solid = inset < h.half[0] ? this.solids.filter(s => len(sub(s.o, h.o)) < s.R + h.R) : []
      if (!near.length && !solid.length) continue
      const n = h.half.map(v => Math.min(60, Math.ceil(v * 2 / 1.2)))
      for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let k = 0; k <= n[2]; k++) {
        const c = [i / n[0] - 0.5, j / n[1] - 0.5, k / n[2] - 0.5].map((t, a) => t * 2 * h.half[a])
        const pt = add(add(add(h.o, h.dirs[0], c[0]), h.dirs[1], c[1]), h.dirs[2], c[2])
        if (h.arch && !this.within(h, pt)) continue
        if (near.some(o => this.within(o, pt, m))) return false
        if (Math.abs(c[0]) < h.half[0] - inset && solid.some(s => this.out(s, pt, 0))) return false
      }
    }
    return true
  }

  claim(hulls) { this.hulls.push(...hulls) }

  put(shape, x, y, z, o, mat = CONCRETE) {
    // anything with some bulk is remembered, so ropes and pipes can feel it.
    // big: it has a face large enough to build a bridge off
    const round = SOLID[shape], size = [x, y, z].map(len), by = [...size].sort((a, b) => a - b)
    if (round !== undefined && mat === CONCRETE && by[1] >= 1 && by[2] >= 2)
      this.solids.push({ o, round, big: by[1] >= 5, axes: [x, y, z].map(a => mul(a, 1 / dot(a, a))), dirs: [x, y, z].map(norm), half: size.map(v => v / 2), R: len(size) / 2 })
    this.parts[shape].push(...x, ...y, ...z, ...o, mat, hash(...o.map(v => v * 50)) % 97)
  }

  shape(name, x, y, z, w, h, d, mat) { this.put(name, [w, 0, 0], [0, h, 0], [0, 0, d], [x, y, z], mat) }
  box(...a) { this.shape('cube', ...a) }

  span(shape, p, q, w, d, mat) {
    const y = sub(q, p)
    const up = Math.abs(y[1]) > 0.99 * len(y) ? [0, 0, 1] : [0, 1, 0]
    const x = norm(cross(up, y))
    const z = norm(cross(x, y))
    this.put(shape, mul(x, w), y, mul(z, d), mix(p, q, 0.5), mat)
  }

  beam(p, q, w, d = w, mat) { this.span('cube', p, q, w, d, mat) }
  tube(p, q, r, mat) { this.span(r > 3 ? 'drum' : 'tube', p, q, r * 2, r * 2, mat) }

  // things that span between structures wait until the structures exist
  defer(fn) { this.queue.push(fn) }
  flush() { while (this.queue.length) this.queue.shift()() }

  // where the line p-q is inside one solid, as [t in, t out]
  cut(s, p, d, lo, hi) {
    const a = s.axes.map(ax => dot(sub(p, s.o), ax)), b = s.axes.map(ax => dot(d, ax))
    const slab = i => {
      if (Math.abs(b[i]) < 1e-9) return Math.abs(a[i]) <= 0.5
      const t0 = (-0.5 - a[i]) / b[i], t1 = (0.5 - a[i]) / b[i]
      lo = Math.max(lo, Math.min(t0, t1))
      hi = Math.min(hi, Math.max(t0, t1))
      return lo < hi
    }
    const disc = ids => {
      let A = 0, B = 0, C = -0.25
      for (const i of ids) { A += b[i] * b[i]; B += 2 * a[i] * b[i]; C += a[i] * a[i] }
      if (A < 1e-12) return C <= 0
      const D = B * B - 4 * A * C
      if (D <= 0) return false
      lo = Math.max(lo, (-B - Math.sqrt(D)) / (2 * A))
      hi = Math.min(hi, (-B + Math.sqrt(D)) / (2 * A))
      return lo < hi
    }
    const ok = s.round === 0 ? slab(0) && slab(1) && slab(2) : s.round === 1 ? slab(1) && disc([0, 2]) : disc([0, 1, 2])
    return ok ? [lo, hi] : null
  }

  // fit a span to real surfaces: both ends land on something solid, or there is no span.
  // The line may be extended a little to find them. hang: only the first end needs a hold
  reach(p, q, { ext = 0.5, bed = 0.4, hang = false } = {}) {
    const d = sub(q, p), L = len(d), lo = -ext, hi = 1 + ext
    const ins = this.solids.map(s => this.cut(s, p, d, lo, hi)).filter(Boolean).sort((a, b) => a[0] - b[0])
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

  // somewhere a wire can plausibly come from: n points out of the surface, if there is one
  // via: the first clear point outside it, when p itself sits on or in something
  anchor(p, n, kind, via) { this.anchors.push({ p, n, kind, via: via || (n ? add(p, n, 0.45) : p) }) }

  // nothing solid stands between two points
  clear(p, q) {
    const d = sub(q, p), L = len(d), e = Math.min(0.1, 0.1 / L), mid = mix(p, q, 0.5)
    return !this.solids.some(s => len(sub(s.o, mid)) < s.R + L / 2 && this.cut(s, p, d, e, 1 - e))
  }

  // how far point p must move to be m clear of solid s, or null if it already is
  // from: where the point was before. It goes back out the side it came in by,
  // so a rope lying on a wall is never pushed through a thin panel into the wall behind
  out(s, p, m, from) {
    const v = sub(p, s.o), l = s.dirs.map(d => dot(v, d)), h = s.half
    if (s.round === 0) {
      let best = -1, pen = Infinity
      for (let i = 0; i < 3; i++) {
        const k = h[i] + m - Math.abs(l[i])
        if (k <= 0) return null
        if (k < pen) { pen = k; best = i }
      }
      if (from) {
        const f = sub(from, s.o)
        let far = 0
        for (let i = 0; i < 3; i++) {
          const c = dot(f, s.dirs[i]), over = Math.abs(c) - h[i]
          if (over > far) { far = over; best = i; pen = h[i] + m - Math.sign(c) * l[i] }
        }
        if (far > 0) return mul(s.dirs[best], Math.sign(dot(f, s.dirs[best])) * pen)
      }
      return mul(s.dirs[best], Math.sign(l[best]) * pen)
    }
    if (s.round === 1) {
      const rho = Math.hypot(l[0], l[2]), side = h[0] + m - rho, cap = h[1] + m - Math.abs(l[1])
      if (side <= 0 || cap <= 0) return null
      if (from) {
        const f = sub(from, s.o), fy = dot(f, s.dirs[1]), fr = Math.hypot(dot(f, s.dirs[0]), dot(f, s.dirs[2]))
        if (Math.abs(fy) > h[1] && Math.abs(fy) - h[1] > fr - h[0]) return mul(s.dirs[1], Math.sign(fy) * (h[1] + m - Math.sign(fy) * l[1]))
        if (fr > h[0] && rho > 1e-6) return add(mul(s.dirs[0], l[0] / rho * side), s.dirs[2], l[2] / rho * side)
      }
      if (cap < side || rho < 1e-6) return mul(s.dirs[1], Math.sign(l[1]) * cap)
      return add(mul(s.dirs[0], l[0] / rho * side), s.dirs[2], l[2] / rho * side)
    }
    const u = Math.hypot(...l.map((c, i) => c / (h[i] + m)))
    return u >= 1 || u < 1e-6 ? null : mul(v, 1 / u - 1)
  }

  // an anchor is only usable if its way out is really in the open; a wall anchor may step further out to find it
  open(a) {
    if (a.ok !== undefined) return a.ok
    const blocked = p => this.solids.some(s => len(sub(p, s.o)) < s.R + 0.3 && this.out(s, p, 0.25))
    for (let k = 0; k < (a.n ? 6 : 1); k++) {
      if (!blocked(a.via)) return a.ok = true
      if (a.n) a.via = add(a.via, a.n, 0.5)
    }
    return a.ok = false
  }

  inside(p, m = 0) { return this.solids.some(s => s.big && len(sub(p, s.o)) < s.R + m && this.out(s, p, m)) }

  // let a chain of points fall and settle against everything solid.
  // slack: how much longer than the straight line it is. free: the far end is not held
  rope(path, slack, r, free = false) {
    const legs = path.slice(1).map((b, i) => len(sub(b, path[i]))), run = legs.reduce((a, b) => a + b, 0)
    const p = path[0], q = path[path.length - 1]
    const L = run * (1 + slack), n = Math.min(72, Math.max(6, Math.round(L / 0.9))), rest = L / n
    const mid = free ? p : mix(p, q, 0.5), span = free ? L : L / 2
    const near = this.solids.filter(s => len(sub(s.o, mid)) < s.R + span + 2)
    const pts = [], was = []
    for (let i = 0; i <= n; i++) {
      let d = run * i / n, k = 0
      while (k < legs.length - 1 && d > legs[k]) d -= legs[k++]
      pts.push(mix(path[k], path[k + 1], legs[k] ? d / legs[k] : 0))
      was.push(pts[i].slice())
    }
    const last = free ? n : n - 1, m = r + 0.14
    for (let step = 0; step < 110; step++) {
      for (let i = 1; i <= last; i++) for (let c = 0; c < 3; c++) {
        const v = (pts[i][c] - was[i][c]) * 0.86
        was[i][c] = pts[i][c]
        pts[i][c] += v - (c === 1 ? rest * 0.07 : 0)
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[i + 1], d = sub(b, a), l = len(d) || 1e-6, k = (l - rest) / l
          const wa = i === 0 ? 0 : 1, wb = i + 1 > last ? 0 : 1
          if (!(wa + wb)) continue
          for (let c = 0; c < 3; c++) { a[c] += d[c] * k * wa / (wa + wb); b[c] -= d[c] * k * wb / (wa + wb) }
        }
        for (let i = 1; i <= last; i++) for (const s of near) {
          const q = pts[i], dx = q[0] - s.o[0], dy = q[1] - s.o[1], dz = q[2] - s.o[2], far = s.R + m
          if (dx * dx + dy * dy + dz * dz > far * far) continue
          const push = this.out(s, q, m, was[i])
          if (!push) continue
          // where it touches, it grips
          for (let c = 0; c < 3; c++) { pts[i][c] += push[c]; was[i][c] += (pts[i][c] - was[i][c]) * 0.7 }
        }
        // the stretch between two points must stay out too, or it cuts corners
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[i + 1], c = mix(a, b, 0.5)
          for (const s of near) {
            const dx = c[0] - s.o[0], dy = c[1] - s.o[1], dz = c[2] - s.o[2], far = s.R + m
            if (dx * dx + dy * dy + dz * dz > far * far) continue
            const push = this.out(s, c, m, mix(was[i], was[i + 1], 0.5))
            if (!push) continue
            if (i > 0) for (let k = 0; k < 3; k++) a[k] += push[k]
            if (i + 1 <= last) for (let k = 0; k < 3; k++) b[k] += push[k]
          }
        }
      }
    }
    // anything still passing through a corner gets an extra point bent round it
    const bent = [pts[0]]
    for (let i = 1; i <= n; i++) {
      const a = pts[i - 1], d = sub(pts[i], a)
      for (const s of near) {
        const hit = this.cut(s, a, d, 0.02, 0.98)
        if (!hit) continue
        const c = add(a, d, (hit[0] + hit[1]) / 2), push = this.out(s, c, m)
        if (push) { bent.push(add(c, push)); break }
      }
      bent.push(pts[i])
    }
    return bent
  }

  // can a wire leave anchor a towards b without passing back through its own wall
  leaves(a, b) { return !a.n || dot(norm(sub(b.p, a.p)), a.n) > -0.05 }

  // fit: trim the line to the surfaces it crosses. Without it the ends are trusted as given
  // free: only p is held and the rest hangs. hang: a long straight drop, not simulated
  cable(p, q, sag, r = 0.12, { n = 18, strays = Math.round(this.mess * 2.4), hang = false, fit = true, free = false, via = [] } = {}) {
    const k = new Rng(this.seed, ...p.map(v => v * 16), ...q.map(v => v * 16))
    // each wire carries its own id so the pen can vary it independently
    const mat = WIRE + k.range(0.01, 0.98), s = fit ? 2.5 : 0.12
    const off = () => [k.range(-s, s), k.range(-s, s), k.range(-s, s)]
    for (let i = 0; i < strays; i++) this.cable(add(p, off()), add(q, off()), sag * k.range(0.4, 2.2) + k.range(0, fit ? 5 : 1.5), r * 0.7, { n, strays: 0, hang, fit, free, via })
    if (fit) {
      const span = this.reach(p, q, { hang, bed: 0.1 })
      if (!span) return
      ;[p, q] = span
    }
    const L = len(sub(q, p))
    const pts = hang ? Array.from({ length: n + 1 }, (_, i) => mix(p, q, i / n)) : this.rope([p, ...via, q].filter((v, i, all) => !i || len(sub(v, all[i - 1])) > 1e-3), Math.max(0.004, 1.6 * (sag / L) ** 2), r, free)
    pts.forEach((b, i) => {
      if (!i) return
      this.tube(pts[i - 1], b, r, mat)
      if (i === Math.round(pts.length * 0.35) || i === Math.round(pts.length * 0.7)) this.anchor(b, null, 'cable')
    })
  }

  // a wire between two rough places: each end moves to the nearest real anchor it can use
  string(p, q, sag, r) {
    const near = at => this.anchors.map(a => [len(sub(a.p, at)), a]).filter(e => e[0] < 30 && !(e[1].used > 1) && this.open(e[1])).sort((x, y) => x[0] - y[0]).slice(0, 8).map(e => e[1])
    const A = near(p), B = near(q)
    for (const a of A) for (const b of B)
      if (a !== b && this.leaves(a, b) && this.leaves(b, a) && this.clear(a.via, b.via)) {
        a.used = (a.used || 0) + 1
        b.used = (b.used || 0) + 1
        return this.cable(a.p, b.p, sag, r, { fit: false, strays: Math.round(this.mess * 1.2), via: [a.via, b.via] })
      }
  }

  // scatter short wires over the anchors that pass `where`: tight drapes, loose spans and loose ends
  wires(r, count, where = () => true) {
    const pool = this.anchors.filter(a => where(a) && this.open(a))
    if (pool.length < 2) return
    for (let i = 0; i < count; i++) {
      const a = r.pick(pool), kind = r.weighted([['drape', 5], ['span', 2], ['dangle', 3]])
      const strands = r.int(1, 4), rad = r.range(0.06, 0.15)
      if (kind === 'dangle') {
        for (let k = 0; k < strands; k++) {
          const L = r.range(3, 24), end = add(a.via, [r.range(-0.2, 0.2) * L, -L, r.range(-0.2, 0.2) * L])
          // it is only as long as the drop to whatever is underneath
          this.cable(a.p, this.reach(a.via, end, { hang: true, bed: -0.3 })[1], 0, rad, { fit: false, strays: 0, free: true, via: [a.via] })
        }
        continue
      }
      const [lo, hi] = kind === 'drape' ? [2.5, 16] : [16, 85]
      const ends = pool.filter(b => {
        const d = len(sub(b.p, a.p))
        return b !== a && d > lo && d < hi && this.leaves(a, b) && this.leaves(b, a)
      })
      for (let tries = 0; tries < 6 && ends.length; tries++) {
        const b = r.pick(ends), d = len(sub(b.p, a.p))
        if (!this.clear(a.via, b.via)) continue
        const sag = d * (kind === 'drape' ? r.range(0.2, 0.65) : r.range(0.04, 0.28))
        for (let k = 0; k < strands; k++) this.cable(a.p, b.p, sag * (1 + k * 0.22), rad, { fit: false, strays: Math.round(this.mess), via: [a.via, b.via] })
        break
      }
    }
  }

  // pipe through points, rounding the corners
  run(pts, r, mat) {
    for (const p of pts.slice(1, -1)) this.anchor(p, null, 'pipe', add(p, [0, r + 0.4, 0]))
    let from = pts[0]
    const tube = (a, b) => { this.pipes.push({ p: a, q: b, r }); this.tube(a, b, r, mat) }
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], next = pts[i + 1]
      if (!next) { tube(from, p); break }
      const bend = Math.min(r * 2.4, len(sub(p, pts[i - 1])) / 2, len(sub(next, p)) / 2)
      const a = add(p, norm(sub(pts[i - 1], p)), bend), b = add(p, norm(sub(next, p)), bend)
      tube(from, a)
      let last = a
      for (let k = 1; k <= 4; k++) {
        const t = k / 4, c = mix(mix(a, p, t), mix(p, b, t), t)
        tube(last, c)
        last = c
      }
      from = b
    }
  }

  ring([x, y, z], R, w, h, { from = 0, to = 2 * Math.PI, n = 56, mat } = {}) {
    const at = i => { const a = from + (to - from) * i / n; return [x + Math.sin(a) * R, y, z + Math.cos(a) * R] }
    for (let i = 0; i < n; i++) this.beam(at(i), at(i + 1.04), w, h, mat)
  }

  density(p) {
    const a = noise3(p[0] / 46, p[1] / 46, p[2] / 46, this.seed), b = noise3(p[0] / 15, p[1] / 15, p[2] / 15, this.seed + 9)
    return Math.min(1, Math.max(0, (a * 0.72 + b * 0.28 - 0.5) * 2.1 + 0.42))
  }

  // a walker caught mid-stride. s: height scale (1 is about 1.85 units tall). heading: which way
  // they walk, in radians; 0 is straight away from the camera (-z), Math.PI / 2 is to the right.
  // stride: 0 stands still, 1 is a brisk walk, more is a run
  figure(x, y, z, s = 1, heading = 0, stride = 1) {
    const f = [Math.sin(heading), 0, -Math.cos(heading)], side = [Math.cos(heading), 0, Math.sin(heading)], k = stride
    const at = (fwd, up, out = 0) => add(add([x, y + up * s, z], f, fwd * s), side, out * s)
    const limb = (a, b, w) => this.beam(a, b, w * s, w * s, BLACK)
    const lean = 0.1 * k, hip = 0.86 - 0.04 * k
    // leading leg reaches out almost straight; trailing leg is bent with the heel coming up
    limb(at(lean * 0.3, hip, 0.1), at(0.2 * k, 0.44, 0.1), 0.18)
    limb(at(0.2 * k, 0.46, 0.1), at(0.36 * k, 0, 0.1), 0.15)
    limb(at(lean * 0.3, hip, -0.1), at(-0.14 * k, 0.42, -0.1), 0.18)
    limb(at(-0.14 * k, 0.44, -0.1), at(-0.46 * k, 0.05 + 0.14 * k, -0.1), 0.15)
    // body tipped into the walk, long coat trailing behind
    limb(at(lean * 0.3, hip - 0.08), at(lean * 1.5, 1.5), 0.42)
    limb(at(lean * 0.2, hip + 0.1), at(-0.16 * k, 0.5), 0.3)
    // arms swing against the legs
    limb(at(lean * 1.4, 1.44, 0.27), at(lean - 0.26 * k, 0.9, 0.3), 0.12)
    limb(at(lean * 1.4, 1.44, -0.27), at(lean + 0.28 * k, 0.94, -0.3), 0.12)
    const head = at(lean * 2, 1.68)
    this.shape('ball', ...head, 0.27 * s, 0.32 * s, 0.28 * s, BLACK)
  }
}

function noise3(x, y, z, seed) {
  const f = [x, y, z].map(Math.floor), t = [x - f[0], y - f[1], z - f[2]].map(v => v * v * (3 - 2 * v))
  let sum = 0
  for (let i = 0; i < 8; i++) {
    const c = [i & 1, i >> 1 & 1, i >> 2]
    sum += hash(seed, f[0] + c[0], f[1] + c[1], f[2] + c[2]) / 4294967296 * c.reduce((w, v, k) => w * (v ? t[k] : 1 - t[k]), 1)
  }
  return sum
}

// how far things stick out of a wall, on a coarse grid
class Relief {
  constructor(w, h) {
    this.s = Math.max(1.2, Math.max(w, h) / 40)
    this.nx = Math.max(1, Math.floor(w / this.s))
    this.ny = Math.max(1, Math.floor(h / this.s))
    this.top = new Float32Array(this.nx * this.ny)
    this.used = new Uint8Array(this.nx * this.ny)
    this.ports = []
  }
  raise(a, b, w, h, top) {
    const { s, nx, ny } = this
    for (let y = Math.max(0, Math.floor(b / s)); y < Math.min(ny, (b + h) / s); y++)
      for (let x = Math.max(0, Math.floor(a / s)); x < Math.min(nx, (a + w) / s); x++)
        this.top[y * nx + x] = Math.max(this.top[y * nx + x], top)
  }
}

// a wall-local frame: u right, v up, n out of the wall
class Face {
  constructor(world, o, u, n, v = [0, 1, 0]) { Object.assign(this, { world, o, u, n, v, off: [0, 0, 0] }) }
  at(a, b, c) { return add(add(add(this.o, this.u, a), this.v, b), this.n, c) }
  shift(a, b, c) {
    const f = new Face(this.world, this.at(a, b, c), this.u, this.n, this.v)
    f.relief = this.relief
    f.off = add(this.off, [a, b, c])
    return f
  }
  mark(a, b, w, h, top) { this.relief?.raise(this.off[0] + a, this.off[1] + b, w, h, this.off[2] + top) }
  port(a, b) { this.relief?.ports.push([this.off[0] + a, this.off[1] + b]) }
  shape(name, a, b, c, w, h, d, mat, flip = 1) {
    this.mark(a, b, w, h, c + d)
    // dark openings let wires out
    if (mat === BLACK) for (const k of w > 3 ? [0.2, 0.8] : [0.5]) this.world.anchor(this.at(a + w * k, b + h * (w > 3 ? 0.85 : 0.5), c + d + 0.05), this.n, 'dark')
    // a ledge holds its wire on top, back from the lip, so the wire has to come over the edge
    if (name === 'cube' && mat === undefined && d >= 1 && w >= 1.5) {
      const x = a + w * (0.25 + 0.5 * (hash(a * 31, b * 17, w * 7) % 100) / 100)
      this.world.anchor(this.at(x, b + h + 0.05, c + d * 0.35), null, 'ledge', this.at(x, b + h + 0.35, c + d + 0.4))
    }
    this.world.put(name, mul(this.u, w), mul(this.v, h * flip), mul(this.n, d), this.at(a + w / 2, b + h / 2, c + d / 2), mat)
  }
  box(...a) { this.shape('cube', ...a) }
  hull(a, b, c, w, h, d, arch) { return this.world.hull(this.at(a + w / 2, b + h / 2, c + d / 2), mul(this.u, w), mul(this.v, h), mul(this.n, d), arch) }
  tube(a, b, r, mat) {
    this.mark(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.abs(a[0] - b[0]) + 2 * r, Math.abs(a[1] - b[1]) + 2 * r, Math.max(a[2], b[2]) + r)
    if (mat === BLACK) this.world.anchor(this.at(b[0], b[1], b[2] + 0.05), this.n, 'dark')
    this.world.tube(this.at(...a), this.at(...b), r, mat)
  }
  beam(a, b, w, mat) { this.world.beam(this.at(...a), this.at(...b), w, w, mat) }
}
