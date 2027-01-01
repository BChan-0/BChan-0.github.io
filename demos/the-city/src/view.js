const DEG = Math.PI / 180

// distance to first surface
World.prototype.cast = function (p, dir, far) {
  const g = this.index(), d = [dir[0] * far, dir[1] * far, dir[2] * far], n = g.along(p, d, 0, 1), found = g.found, solids = this.solids
  let best = Infinity
  this.hit = -1
  for (let i = 0; i < n; i++) {
    const h = this.cut(solids[found[i]], p, d, 0, 1)
    if (h && h[0] < best) { best = h[0]; this.hit = found[i] }
  }
  return best * far
}

// level ground
World.prototype.walks = function () {
  if (this._walks) return this._walks
  const out = []
  let sum = 0
  for (const s of this.solids) {
    if (s.round === 2) continue
    const k = s.round ? 1 : [0, 1, 2].find(i => Math.abs(s.dirs[i][1]) > 0.985)
    if (k === undefined || Math.abs(s.dirs[k][1]) < 0.985) continue
    const [i, j] = [0, 1, 2].filter(a => a !== k), a = s.half[i], b = s.half[j]
    if (Math.min(a, b) < 1.2) continue
    sum += Math.min(30, Math.sqrt(a * b))
    out.push({ c: add(s.o, [0, s.half[k], 0]), u: s.dirs[i], v: s.dirs[j], a, b, round: s.round, upTo: sum })
  }
  return this._walks = out
}

// standing point
World.prototype.stand = function (r, tries = 40) {
  const walks = this.walks()
  if (!walks.length) return null
  for (let n = 0; n < tries; n++) {
    const at = r.range(0, walks[walks.length - 1].upTo)
    let lo = 0, hi = walks.length - 1
    while (lo < hi) { const m = (lo + hi) >> 1; walks[m].upTo < at ? lo = m + 1 : hi = m }
    const s = walks[lo], a = r.range(-0.9, 0.9), b = r.range(-0.9, 0.9)
    if (s.round && a * a + b * b > 0.8) continue
    const p = add(add(s.c, s.u, a * s.a), s.v, b * s.b)
    if (this.cast(add(p, [0, 0.15, 0]), [0, 1, 0], 5) < 5) continue
    return { p, patch: s }
  }
  return null
}

const SIX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
// open air
World.prototype.hover = function (r, core, tries = 40) {
  for (let n = 0; n < tries; n++) {
    const p = core[0].map((lo, i) => r.range(lo, core[1][i]))
    if (SIX.every(d => this.cast(p, d, 3) >= 3)) return p
  }
  return null
}

// yaw 0 is -z
function frame(yaw, pitch, roll = 0) {
  const cp = Math.cos(pitch), f = [Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]
  let x = [Math.cos(yaw), 0, Math.sin(yaw)], y = cross(x, f)
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll); [x, y] = [add(mul(x, c), y, s), add(mul(y, c), x, -s)] }
  return { f, x, y }
}

// coarse depth
function probe(world, c, far, nx, ny) {
  const { f, x, y } = frame(c.yaw, c.pitch, c.roll), tan = Math.tan(c.fov * DEG / 2), d = new Float32Array(nx * ny), seen = new Map()
  for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
    const sx = ((k + 0.5) / nx * 2 - 1) * tan * c.aspect, sy = (1 - (j + 0.5) / ny * 2) * tan
    d[i++] = Math.min(1, world.cast(c.eye, norm([f[0] + x[0] * sx + y[0] * sy, f[1] + x[1] * sx + y[1] * sy, f[2] + x[2] * sx + y[2] * sy]), far) / far)
    seen.set(world.hit, (seen.get(world.hit) || 0) + 1)
  }
  seen.delete(-1)
  d.things = seen.size
  d.most = Math.max(0, ...seen.values())
  return d
}

function measure(d, nx, ny) {
  const n = nx * ny, m = { void: 0, near: 0, top: 0, left: 0, right: 0, jumps: 0, sym: 0, centre: 0, lo: 1, hi: 0, layers: 0 }, bins = [0, 0, 0, 0, 0, 0, 0]
  const step = (a, b) => Math.abs(Math.log(a + 0.01) - Math.log(b + 0.01)) > 0.5 ? 1 : 0
  let mid = 0
  for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
    const v = d[j * nx + k]
    bins[v < 0.02 ? 0 : v < 0.05 ? 1 : v < 0.12 ? 2 : v < 0.3 ? 3 : v < 0.7 ? 4 : v < 1 ? 5 : 6]++
    if (v >= 1) m.void++
    else {
      m.lo = Math.min(m.lo, v)
      m.hi = Math.max(m.hi, v)
      if (v < 0.04) { m.near++; if (j < ny / 3) m.top++; if (k < nx / 3) m.left++; if (k >= nx * 2 / 3) m.right++ }
    }
    if (k) m.jumps += step(v, d[j * nx + k - 1])
    if (j) m.jumps += step(v, d[(j - 1) * nx + k])
    if (k < nx / 2) m.sym += Math.abs(v - d[j * nx + nx - 1 - k])
    if (Math.abs(k - nx / 2 + 0.5) < nx / 6 && Math.abs(j - ny / 2 + 0.5) < ny / 6) { m.centre += v; mid++ }
  }
  for (const k of ['void', 'near', 'top', 'left', 'right']) m[k] /= n
  m.jumps /= 2 * n
  m.layers = bins.filter(b => b / n >= 0.06).length
  m.sym = 1 - m.sym / (n / 2)
  m.centre /= mid || 1
  m.things = d.things / n
  m.most = d.most / n
  return m
}

const short = (x, [lo, hi]) => x < lo ? lo - x : x > hi ? x - hi : 0

// degrees, up -1 bottom to 1 top
const SHOTS = [
  { name: 'on foot', pitch: [-6, 9], fov: [50, 78], tall: [0.026, 0.06], up: [-0.8, -0.35], panels: [0.7, 0.79, 1.4], void: [0.04, 0.45] },
  { name: 'looking up', pitch: [22, 56], fov: [56, 86], tall: [0.02, 0.04], up: [-0.8, -0.1], panels: [0.56, 0.7], void: [0.03, 0.5] },
  { name: 'looking down', pitch: [-58, -34], fov: [50, 82], tall: [0.02, 0.045], up: [-0.3, 0.75], panels: [0.6, 0.7, 1], void: [0, 0.5] },
  { name: 'from above', pitch: [-34, -14], fov: [42, 70], tall: [0.02, 0.036], up: [-0.7, 0.2], panels: [0.79, 1.4], void: [0.02, 0.4] },
  { name: 'long lens', pitch: [-12, 12], fov: [12, 28], tall: [0.024, 0.05], up: [-0.7, 0.3], panels: [0.7, 1.4, 1.8], void: [0, 0.4] },
  { name: 'down the axis', pitch: [-4, 7], fov: [44, 74], tall: [0.024, 0.05], up: [-0.75, -0.25], axis: true, panels: [0.7, 1, 1.4], void: [0.02, 0.45], more: m => (m.sym - 0.7) + m.centre * 0.4 },
  { name: 'tilted', pitch: [-40, 34], fov: [58, 84], tall: [0.022, 0.045], up: [-0.6, 0.5], roll: [9, 24], panels: [0.7, 0.79, 1.4], void: [0.02, 0.5] },
]
// smallest figure
const LEAST = 34

function foothold(w, sc, r) {
  for (let n = 0; n < 12; n++) {
    let p = w.spots.length && r.chance(0.8) ? r.pick(w.spots) : null
    if (!p) {
      const s = w.stand(r, 6)
      if (!s || Math.min(s.patch.a, s.patch.b) < (s.patch.round ? 8 : 3)) continue
      p = s.p
    }
    if (p.some((v, i) => v < sc.core[0][i] - 1 || v > sc.core[1][i] + 1)) continue
    const down = w.cast(add(p, [0, 1.6, 0]), [0, -1, 0], 3.2)
    if (down === Infinity || down < 0.4 || w.cast(add(p, [0, 1.7 - down, 0]), [0, 1, 0], 3) < 3) continue
    const at = add(p, [0, 1.6 - down, 0])
    at.way = p.way; at.slope = p.slope; at.flight = p.flight
    return at
  }
  return null
}

// score
function rate(shot, m, close, open) {
  if (m.void > 0.9) return -1
  return 1 - 3 * short(m.void, shot.void) - 5 * Math.max(0, close - 0.1) + Math.min(0.4, m.jumps * 2.4) + (shot.more ? shot.more(m) : 0)
    - 0.35 * Math.max(0, 4 - m.layers) + Math.min(0.6, m.things * 4) - Math.max(0, m.most - (open ? 0.5 : 0.26)) * 4
}

// best first
function hunt(sc, shot, r, aspect, tries = 170) {
  const w = sc.world, far = Math.min(1500, sc.fog * 1.1), pool = []
  for (let n = 0; n < tries; n++) {
    const feet = foothold(w, sc, r)
    if (!feet) continue
    const panel = r.pick(shot.panels), c = { shot, feet, aspect: aspect || panel, fov: r.range(...shot.fov), pitch: r.range(...shot.pitch) * DEG, roll: shot.roll ? r.pick([-1, 1]) * r.range(...shot.roll) * DEG : 0 }
    const pick = shot.axis || sc.along ? 0 : r.next()
    if (pick < 0.3) { const a = r.pick(sc.axes.filter(v => Math.abs(v[1]) < 0.9).concat([[0, 0, 1]])), s = r.pick([-1, 1]); c.yaw = Math.atan2(a[0] * s, -a[2] * s) + (shot.axis ? 0 : r.range(-0.35, 0.35)) }
    else if (pick < 0.7 && w.marks.length) { const v = sub(w.focus && r.chance(0.6) ? w.focus : r.pick(w.marks), feet); c.yaw = Math.atan2(v[0], -v[2]) + r.range(-0.4, 0.4) }
    else c.yaw = r.range(0, 6.283)
    const { f, x, y } = frame(c.yaw, c.pitch, c.roll), tan = Math.tan(c.fov * DEG / 2), px = Math.sqrt(1540000 / c.aspect)
    const z = 1.3 * Math.cos(c.pitch) / (2 * tan * Math.max(r.range(...shot.tall), LEAST / px) * (feet.way === undefined ? 1 : 1.12)), sx = r.pick([-1, 1]) * r.range(0.12, 0.62) * tan * c.aspect, sy = r.range(...shot.up) * tan
    c.eye = add(add(add(add(feet, [0, 0.65, 0]), f, -z), x, -sx * z), y, -sy * z)
    if (!SIX.every(d => w.cast(c.eye, d, 2.2) >= 2.2)) continue
    if (sc.must && !sc.loose && !sc.must.some(p => inFrame(w, c, p, 0.9))) continue
    if (![0.25, 0.7, 1.2].every(h => { const v = sub(add(feet, [0, h, 0]), c.eye), d = len(v); return w.cast(c.eye, mul(v, 1 / d), d) > d - 0.35 })) continue
    const look = (nx, ny) => {
      const d = probe(w, c, far, nx, ny)
      // favour whole stair
      const run = feet.flight ? [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].filter(t => inFrame(w, c, add(mix(...feet.flight, t), [0, 1.2, 0]), 1)).length / 8 : 0
      return run * 0.7 + rate(shot, measure(d, nx, ny), d.filter(v => v * far < z * 0.34).length / (nx * ny), sc.open) + (w.focus && inFrame(w, c, w.focus) ? 0.4 : 0)
    }
    c.score = look(9, 11)
    if (c.score > 0 || sc.loose) { c.look = look; pool.push(c) }
    if (pool.length >= 32) break
  }
  const best = pool.sort((a, b) => b.score - a.score).slice(0, 9)
  for (const c of best) c.score = c.look(20, 25)
  return best.sort((a, b) => b.score - a.score)
}

// light
function dress(sc, c, r) {
  const la = c.yaw + r.pick([1.2, -1.2, 1.8, -1.8, 2.3, -2.3, 0.7, -0.7]), le = r.range(0.65, 1.2)
  const { f, x } = frame(c.yaw, c.pitch), z = len(sub(c.feet, c.eye)), size = Math.max(14, z * r.range(0.3, 0.75))
  const look = { ...sc, ...c, name: c.shot.name, target: add(c.eye, f), light: [Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le)], key: r.range(0, 0.1) + (sc.dim || 0) }
  look.pool = [...add(add(c.feet, x, r.range(-0.4, 0.4) * size), f, r.range(-0.2, 0.7) * size), size]
  look.walker = c.feet
  look.shadow = shadowFor(look)
  const fig = Object.create(World.prototype)
  fig.parts = Object.fromEntries(SHAPES.map(s => [s, []]))
  fig.solids = []
  const turn = r.pick([-1, 1]), any = c.yaw + turn * r.range(0.3, 1.9), up = turn > 0 ? 1 : -1, on = c.feet.way !== undefined
  fig.figure(...c.feet, sc.world.man, on ? c.feet.way + (up > 0 ? 0 : Math.PI) : any, on ? 0.55 : 0.35, on ? c.feet.slope * up : 0)
  look.figure = fig.parts
  return look
}

// pick view
function compose(sc, { aspect = 0, only = null, judge = null } = {}) {
  const w = sc.world, mix = new Rng(w.seed, 400), order = SHOTS.map(s => s)
  sc.core ||= coreOf(w)
  for (let i = order.length - 1; i > 0; i--) { const j = mix.int(0, i); [order[i], order[j]] = [order[j], order[i]] }
  let best = null
  for (const [i, shot] of (only ? SHOTS.filter(s => s.name === only) : order.filter(s => !sc.kinds || sc.kinds.includes(s.name))).entries()) {
    const r = new Rng(w.seed, 402, i)
    for (const c of hunt(sc, shot, r, aspect).slice(0, 5)) {
      const look = dress(sc, c, r)
      look.worth = c.score * 0.5 + (judge ? judge(look) : 0) - i * 0.12
      if (!best || look.worth > best.worth) best = look
    }
    if (i >= 3 && best && best.worth > 0.9) break
  }
  // retry without subject
  if (!best && !sc.loose) return compose({ ...sc, loose: true, core: coreOf(w), kinds: null, along: false }, { aspect, judge })
  return best
}

// in frame
function inFrame(w, c, p, within = 0.8) {
  const { f, x, y } = frame(c.yaw, c.pitch, c.roll), tan = Math.tan(c.fov * DEG / 2), v = sub(p, c.eye), z = dot(v, f), d = len(v)
  return z > 1 && Math.abs(dot(v, x)) < z * tan * c.aspect * within && Math.abs(dot(v, y)) < z * tan * within && w.cast(c.eye, mul(v, 1 / d), d) > d - 6
}

const shadowFor = c => {
  const rad = Math.max(140, Math.min(1300, c.fog * 0.6))
  return [add(c.eye, norm(sub(c.target, c.eye)), rad * 0.75), rad]
}

function coreOf(w) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (const s of w.walks()) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.c[i]); hi[i] = Math.max(hi[i], s.c[i]) }
  return [lo, [hi[0], hi[1] + 60, hi[2]]]
}

// x, y, z, yaw, pitch, roll, fov
const fromCam = ([x, y, z, yaw, pitch, roll, fov], base) => {
  const c = { ...base, eye: [x, y, z], yaw, pitch, roll, fov, target: add([x, y, z], frame(yaw, pitch).f) }
  c.shadow = shadowFor(c)
  return c
}
