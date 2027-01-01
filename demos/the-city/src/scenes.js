const chance = (r, p, fn) => { if (r.chance(p)) fn() }

function wallChunk(world, side, W, cell, iy, iz, seed, near) {
  const r = new Rng(seed, side, iy, iz), n = [-side, 0, 0]
  let kind = r.weighted([['slab', 6], ['silo', 1.3], ['vault', 1.6], ['batter', 1.1]])
  let set = r.weighted([[0, 4], [r.range(4, 10), 3], [r.range(12, 18), 1], [-r.range(5, 14), 2]])
  if (kind === 'vault' && !world.stone) kind = 'slab'
  // 0 mixed, 1 flat, 2 stepped
  const layout = world.variant % 3
  if (layout) {
    kind = 'slab'
    set = layout === 1 ? 0 : new Rng(seed, side, 5, Math.floor(iy / 3), Math.floor(iz / 2)).pick([0, 0, 0, 9, 16, -10])
  }
  const x = side * (W - set), y = iy * cell, z = -iz * cell, deep = kind === 'vault' ? 16 : 0
  const opts = { min: near ? 6 : 10, pipes: near ? 4 : 0, bias: layout ? -0.14 : 0 }
  world.box(x + side * (deep + 40), y + cell / 2, z - cell / 2, 80, cell, cell)
  const f = new Face(world, [x, y, z], [0, 0, -1], n)
  if (kind === 'slab') facade(f, cell, cell, r, opts)
  if (kind === 'vault') {
    f.shape('arch', 0, 0, -16, cell, cell, 16)
    facade(f.shift(cell * 0.1, 0, -16), cell * 0.8, cell * 0.9, r, { ...opts, bias: 0.12 })
  }
  if (kind === 'batter') {
    f.shape('wedge', 0, 0, 0, cell, cell * 0.8, 13)
    facade(f.shift(0, cell * 0.8, 0), cell, cell * 0.2, r, { ...opts, pipes: 0 })
  }
  if (kind === 'silo') silo(world, [x, y - 1, z - cell / 2], 17, cell + 2, r, { facing: side > 0 ? -Math.PI / 2 : Math.PI / 2, arc: 1.7, pipes: near ? 1 : 0 })
  if (kind !== 'vault' && layout !== 1) {
    facade(new Face(world, [x + (side > 0 ? 0 : -24), y, z], [1, 0, 0], [0, 0, 1]), 24, cell, r, { min: 9, lift: 1.5 })
    facade(new Face(world, [x + (side > 0 ? 24 : 0), y, z - cell], [-1, 0, 0], [0, 0, -1]), 24, cell, r, { min: 9, lift: 1.5 })
  }
}

// column section
function column(world, x, z, rad, y0, y1, r, { round, near, min = 7 }) {
  const h = y1 - y0, o = { bias: -0.2, min, quiet: 0.05, fine: 0.5 }
  if (h < 2) return
  if (round) return silo(world, [x, y0, z], rad, h, r, { arc: Math.PI, ...o, pipes: near ? 1 : 0 })
  const s = rad * 0.9
  world.box(x, y0 + h / 2, z, s * 2, h, s * 2)
  for (const [ox, oz, u, n] of [[-s, s, [1, 0, 0], [0, 0, 1]], [s, s, [0, 0, -1], [1, 0, 0]], [s, -s, [-1, 0, 0], [0, 0, -1]], [-s, -s, [0, 0, 1], [-1, 0, 0]]])
    facade(new Face(world, [x + ox, y0, z + oz], u, n), s * 2, h, r, { ...o, lift: 2, pipes: near ? 3 : 0 })
}

// yummy column lemme take a bite
function wound(world, x, z, rad, y0, y1, r, round, toward) {
  const h = y1 - y0, half = r.range(0.8, 1.5), dir = a => [Math.sin(a), 0, Math.cos(a)]
  if (round) {
    world.tube([x, y0, z], [x, y1, z], rad * 0.42)
    world.ring([x, y0 + h / 2, z], rad * 0.94, rad * 0.12, h, { from: toward + half, to: toward + 2 * Math.PI - half, n: 30 })
    for (let y = y0 + r.range(2, 6); y < y1 - 2; y += r.range(6, 12)) {
      const reach = rad * r.range(0.5, 0.96), d = dir(toward + r.range(-0.5, 0.5)), off = rad * 0.94 - reach
      world.tube([x - d[0] * off, y, z - d[2] * off], [x - d[0] * off, y + 0.9, z - d[2] * off], reach)
    }
    for (let a = toward - half; a < toward + half; a += 0.16) for (const up of [0, 1]) {
      const len = r.range(1, h * 0.42) * (r.chance(0.25) ? 1.5 : 1)
      world.ring([x, up ? y1 - len / 2 : y0 + len / 2, z], rad * 0.94, rad * 0.12, Math.min(len, h * 0.48), { from: a, to: a + 0.16, n: 2 })
    }
    return
  }
  const s = rad * 0.9, sx = Math.sin(toward) >= 0 ? 1 : -1
  world.box(x, y0 + h / 2, z, s * 0.9, h, s * 0.9)
  world.box(x, y0 + h / 2, z - s * 0.94, s * 2, h, s * 0.12)
  world.box(x - sx * s * 0.94, y0 + h / 2, z, s * 0.12, h, s * 2)
  for (let y = y0 + r.range(2, 6); y < y1 - 2; y += r.range(6, 12)) {
    const a = s * r.range(1.1, 1.95), b = s * r.range(1.1, 1.95)
    world.box(x - sx * (s - a / 2), y, z - (s - b / 2), a, 0.9, b)
  }
  const n = 12
  for (let i = 0; i < n; i++) for (const up of [0, 1]) for (const face of [0, 1]) {
    const len = Math.min(r.range(1, h * 0.42) * (r.chance(0.25) ? 1.5 : 1), h * 0.48), p = -s + (i + 0.5) * 2 * s / n, yc = up ? y1 - len / 2 : y0 + len / 2
    if (face) world.box(x + p, yc, z + s * 0.94, 2 * s / n, len, s * 0.12)
    else world.box(x + sx * s * 0.94, yc, z + p, s * 0.12, len, 2 * s / n)
  }
}

// whole column
function stack(world, x, z, rad, y0, y1, r, round, min) {
  for (let y = y0; y < y1;) {
    const h = Math.min(y1 - y, r.range(160, 420)), bite = world.wear > 0.3 && y > y0 + 60 && h > 150 && r.chance(0.5 * world.wear) ? Math.min(h * 0.5, r.range(60, 160)) : 0
    column(world, x, z, rad, y, y + h - bite, r, { round, near: false, min })
    if (bite) wound(world, x, z, rad, y + h - bite, y + h, r, round, r.range(0, 6.28))
    y += h
  }
}

const scenes = {
  canyon(seed) {
    const form = formOf('canyon', seed)
    if (form) return form(seed)
    const w = new World(seed), r = new Rng(seed, 1), W = 36, cell = 48
    w.stone = World.stone ?? new Rng(seed, 99).chance(0.5)
    for (let iz = -7; iz < 22; iz++)
      for (let iy = -4; iy < 6; iy++)
        for (const s of [-1, 1]) wallChunk(w, s, W, cell, iy, iz, seed, iz > -3 && iz < 12)
    // mains first
    for (const [x0, y, rad] of [[25, -13, 1.9], [25, -17.5, 1.9], [29, 58, 2.8]]) {
      const xs = []
      for (let z = 340; z >= -1050; z -= 12) {
        let x = x0
        while (x > 2 && [-6, 0, 6].some(dz => w.inside([x, y, z + dz], rad + 0.8))) x -= 2
        xs.push([x, z])
      }
      const pts = [[xs[0][0], y, 340]]
      for (let i = 1; i < xs.length; i++) {
        const [a, za] = xs[i - 1], [b, zb] = xs[i]
        if (a !== b) pts.push([a, y, (za + zb) / 2 + 2], [b, y, (za + zb) / 2 - 2])
      }
      pts.push([xs[xs.length - 1][0], y, -1050])
      const many = Math.round(rad * 2 / 1.05), pr = 0.36, up = q => -rad + pr + 0.1 + q * (rad * 2 - pr * 2) / (many - 1)
      for (let q = 0; q < many; q++) w.run(pts.map(p => add(p, [0, up(q), 0])), pr)
      for (let i = 4; i < xs.length - 1; i += 2) {
        const [x, z] = xs[i]
        if (xs[i - 1][0] !== x || xs[i + 1][0] !== x) continue
        let wall = x
        while (wall < 60 && !w.inside([wall, y, z])) wall += 1
        w.box(x + pr + 0.2, y, z - 0.6, 0.35, rad * 2 + 0.6, 0.5)
        for (let q = 0; q < many; q++) w.tube([x, y + up(q), z - 0.4], [x, y + up(q), z - 0.8], pr * 1.3)
        w.box((x + wall) / 2 + 0.5, y - rad - 0.6, z - 0.6, wall - x + 2, 1.2, 1.4)
      }
    }
    if (w.variant % 4 === 1) {
      const side = r.pick([-1, 1]), z0 = r.range(-60, 60), off = 28
      flight(w, [side * (W - off), -130, z0], [side * (W - off), 50, z0 - 380], 11, { under: 'wall', to: [side, 0, 0], reach: off + 14 })
      const t = Math.min(60, w.cast([side * (W - off), 57, z0 - 388], [side, 0, 0], 60))
      w.box(side * (W - off + t / 2), 49.2, z0 - 388, t + 12, 1.6, 16)
      door(w, [side * (W - off + t), 50, z0 - 388], [0, 0, 1], [-side, 0, 0])
    }
    for (let i = 0; i < 17; i++) {
      const z = 250 - i * 66 - r.range(0, 30), y = r.range(-90, 110)
      bridge(w, [-W - 10, y, z], [W + 10, y + r.range(-2, 2), z - r.range(-12, 12)], r)
    }
    for (let i = 0; i < 5; i++) {
      const z = 250 - i * 190, y = r.range(-20, 60)
      for (const dy of [0, 8, -8, 16, -16, 24, -24]) {
        const hulls = [w.hull([0, y + dy, z], [W * 2 + 24, 0, 0], [0, 62, 0], [0, 0, 12], true), w.hull([0, y + dy + 33, z], [W * 2 + 24, 0, 0], [0, 4, 0], [0, 0, 16])]
        if (!w.stone) break
        if (!w.fits(hulls)) continue
        w.claim(hulls)
        w.shape('arch', 0, y + dy, z, W * 2 + 24, 62, 12)
        w.box(0, y + dy + 33, z, W * 2 + 24, 4, 16)
        w.marks.push([0, y + dy, z])
        break
      }
    }
    for (let k = 0; k < 12; k++) {
      const z = 200 - r.range(0, 700), y = r.range(-10, 90), dz = r.range(-20, 20)
      for (let i = 0; i < r.int(2, 6); i++) w.string([-W, y + i * 0.7, z], [W, y + dz * 0.4 + i, z + dz], 7 + i * 1.7, r.range(0.08, 0.24))
    }
    if (w.event === 'machine') {
      const ev = new Rng(seed, 8), z = -ev.range(120, 260), R = 4.5, x = ev.range(-6, 6)
      girder(w, [x, -900, z], [x, 1100, z], R * 2, R * 2)
      for (const y of [ev.range(-40, -5), ev.range(55, 100)]) for (const s of [-1, 1]) {
        const t = w.cast([x + s * R, y, z], [s, 0, 0], 90)
        if (t === Infinity) continue
        const wx = x + s * (R + t)
        girder(w, [x + s * R, y, z], [wx - s * 1.4, y, z], R, R)
        w.box(wx - s * 0.7, y, z, 1.4, R * 3.6, R * 3.6)
        ram(w, [x + s * R, y - R * 3.2, z], [wx - s * 1.6, y - R * 0.7, z], R * 0.22)
      }
      fittings(w, [x, ev.range(8, 30), z + R], [0, 1, 0], [0, 0, 1], [1, 0, 0], R * 4, ev)
      w.focus = [x, 30, z]
    }
    w.flush()
    w.wires(new Rng(seed, 21), 60, a => a.p[2] > -620 && a.p[2] < 220 && Math.abs(a.p[1] - 10) < 110)
    return { world: w, eye: [9, 9, 14], target: [-3, 11, -100], fov: 62, contrast: 0.9, light: [0.3, 0.5, 0.8], fog: 270, shadow: [[0, 10, -150], 260], core: [[-30, -150, -620], [30, 200, 220]], axes: [[0, 0, 1]] }
  },

  shaft(seed) {
    const form = formOf('shaft', seed)
    if (form) return form(seed)
    const w = new World(seed), r = new Rng(seed, 2), W = 40, cell = 40, stairs = w.variant % 2 === 1
    w.stone = World.stone ?? false
    const walls = [[[-W, 0, W], [0, 0, -1], [1, 0, 0]], [[W, 0, W], [0, 0, -1], [-1, 0, 0]], [[-W, 0, -W], [1, 0, 0], [0, 0, 1]], [[-W, 0, W], [1, 0, 0], [0, 0, -1]]]
    walls.forEach(([o, u, n], k) => {
      for (let iy = -16; iy < 2; iy++) for (let iu = 0; iu < 2; iu++) {
        const c = new Rng(seed, k, iy, iu), near = iy > -9, vault = c.chance(0.3) && w.stone
        const d = vault ? 4 : c.pick([0, 0, 3, 6, 10])
        const f = new Face(w, add(add(o, u, iu * cell), [0, iy * cell, 0]), u, n)
        f.box(0, 0, -30, cell, cell, vault ? 18 : 30 + d)
        const opts = { min: near ? 6 : 10, lift: 3, pipes: near ? 4 : 0 }
        if (vault) {
          f.shape('arch', 0, 0, -12, cell, cell, 12 + d)
          facade(f.shift(cell * 0.1, 0, -12), cell * 0.8, cell * 0.9, c, { ...opts, bias: 0.1 })
        } else facade(f.shift(0, 0, d), cell, cell, c, opts)
      }
    })
    if (stairs) {
      let y = 20
      for (let k = 0; y > -560; k++) {
        const [[o, u, n], back] = [[walls[0], 0], [walls[2], 0], [walls[1], 1], [walls[3], 1]][k % 4]
        const at = t => add(add(add(o, u, t), n, 16), [0, y, 0]), from = back ? 70 : 10, to = back ? 10 : 70
        flight(w, add(at(to), [0, -32, 0]), at(from), 7, { under: 'wall', to: mul(n, -1), reach: 16 })
        w.put('cube', mul(u, 14), [0, 1.2, 0], mul(n, 12), add(add(add(o, u, back ? 6 : 74), n, 14), [0, y - 32.6, 0]))
        y -= 32
      }
    } else for (const [x, z, a] of [[-1, -1, Math.PI / 4 + Math.PI], [1, -1, -Math.PI / 4 + Math.PI], [-1, 1, -Math.PI / 4], [1, 1, Math.PI / 4]].map(([x, z]) => [x, z, Math.atan2(-x, -z)]))
      silo(w, [x * 38, -640, z * 38], 15, 720, new Rng(seed, 77, x + 2, z + 2), { facing: a, arc: 0.8, min: 9 })
    ;[-108, -172, -262, -390].forEach((y, i) => {
      if (stairs) return
      const gap = r.range(0.4, 1.3), from = r.range(0, 6), R = 31 + i * 0.5, o = { from, to: from + 2 * Math.PI - gap }
      w.ring([0, y, 0], R, 7, 1.6, o)
      for (let k = 1; k < 12; k++) { const a = from + (2 * Math.PI - gap) * k / 12; w.spots.push([Math.sin(a) * R, y + 0.8, Math.cos(a) * R]) }
      w.ring([0, y - 2.4, 0], R + 1, 2, 3.4, o)
      for (let k = 0; k < 40; k += 4) {
        const a = from + (2 * Math.PI - gap) * k / 40, s = Math.sin(a), c = Math.cos(a)
        w.beam([s * (R - 1), y - 3, c * (R - 1)], [s * (R + 13), y - 14, c * (R + 13)], 1.1)
      }
    })
    for (let i = 0; i < 9; i++) {
      const y = -70 - i * 52 - r.range(0, 20), t = r.range(-24, 24), v = r.range(-14, 14)
      r.chance(0.5) ? bridge(w, [-W, y, t], [W, y, t + v], r) : bridge(w, [t, y, -W], [t + v, y, W], r)
      w.marks.push([0, y, t])
    }
    for (let k = 0; k < 4; k++) {
      const x = r.range(-12, 12), z = r.range(-12, 12)
      for (let i = 0; i < r.int(2, 5); i++) w.cable([x + i * 0.8, 60, z], [x + i * 0.8, -640, z], 0, r.range(0.1, 0.3), { n: 4, hang: true })
    }
    w.wires(new Rng(seed, 22), 44, a => a.p[1] > -420 && a.p[1] < 0)
    return { world: w, eye: [15, 6, 28], target: [-3, -70, -14], fov: 80, light: [0.5, 0.7, 0.5], fog: 150, shadow: [[0, -90, 0], 190], core: [[-28, -420, -28], [28, 10, 28]], axes: [[0, 1, 0]] }
  },

  // metal, stone
  hall(seed) {
    const form = formOf('hall', seed)
    if (form) return form(seed)
    const w = new World(seed), r = new Rng(seed, 3), gap = 220, H = r.pick([400, 520, 680]), round = w.variant % 2 === 0, N = 6
    w.stone = World.stone ?? r.chance(0.5)
    const rad = r.range(27, 36), s = round ? rad : rad * 0.9, pad = 0.36 * rad, fh = 2.1 * rad, rise = 150
    const top = w.stone ? H - rise - 8 : H - pad - fh
    const ev = new Rng(seed, 8), crack = w.event === 'crack' && rift(ev, ev.range(-500, 500), ev.range(-500, 500), -1300, 1300, 30)
    w.box(0, H + 40, 0, (2 * N + 9) * gap, 80, (2 * N + 9) * gap)
    if (crack) w.focus = [crack(0)[0], 0, 0]
    w.box(0, -37, 0, (2 * N + 9) * gap, 6, (2 * N + 9) * gap, BLACK)
    for (let ix = -N - 4; ix <= N + 4; ix++) for (let iz = -N - 4; iz <= N + 4; iz++) {
      const x = (ix + 0.5) * gap, z = (iz + 0.5) * gap, k = new Rng(seed, 33, ix, iz)
      const hit = crack && [0, 0.25, 0.5, 0.75, 1].some(t => { const [c, hw] = crack(z - gap / 2 + t * gap); return hw > 0 && c + hw > x - gap / 2 && c - hw < x + gap / 2 })
      if (hit) riven(new Face(w, [x - gap / 2 + 0.7, 0, z - gap / 2 + 0.7], [1, 0, 0], [0, 1, 0], [0, 0, 1]), gap - 1.4, gap - 1.4, 34, v => { const [c, hw] = crack(z - gap / 2 + v); return [c - x + gap / 2, hw] }, k, 10)
      else w.box(x, -17, z, gap - 1.4, 34, gap - 1.4)
    }
    for (let ix = -N; ix <= N; ix++) for (let iz = -N; iz <= N; iz++) {
      const k = new Rng(seed, 3, ix, iz), x = ix * gap, z = iz * gap, near = Math.hypot(x, z) < 720
      if (w.stone) {
        if (ix < N) w.shape('arch', x + gap / 2, H - rise / 2, z, gap, rise, s * 2)
        if (iz < N) w.put('arch', [0, 0, gap], [0, rise, 0], [s * 2, 0, 0], [x, H - rise / 2, z + gap / 2])
        w.box(x, H - rise - 4, z, s * 2.1, 8, s * 2.1)
      } else if (round) {
        w.tube([x, H - pad, z], [x, H, z], rad * 2.25)
        w.shape('cone', x, H - pad - fh / 2, z, rad * 4.44, -fh, rad * 4.44)
      } else {
        w.box(x, H - pad / 2, z, s * 3.7, pad, s * 3.7)
        w.shape('taper', x, H - pad - fh / 2, z, s * 3.64, -fh, s * 3.64)
      }
      round ? w.tube([x, 0, z], [x, rad * 0.5, z], rad * 1.5) : w.box(x, rad * 0.25, z, s * 3, rad * 0.5, s * 3)
      if (!near) { round ? w.tube([x, 0, z], [x, top, z], rad) : w.box(x, top / 2, z, s * 2, top, s * 2); continue }
      if (ix % 2 === 0 && iz % 2 === 0) w.marks.push([x, top * 0.5, z])
      if ((ix || iz) && w.wear > 0.3 && k.chance(0.2 * w.wear)) {
        const h = k.range(60, 0.45 * top)
        column(w, x, z, rad, 0, h, k, { round, near })
        ruin(w, x, h - 6, z, rad * 1.7, rad * 1.7, k)
        column(w, x, z, rad, h + k.range(90, 0.35 * top), top, k, { round, near: false })
      } else {
        const bite = w.wear > 0.3 && k.chance(0.15 + 0.45 * w.wear) ? k.range(50, 120) : 0, at = k.range(0.18, 0.6) * top
        if (!bite) column(w, x, z, rad, 0, top, k, { round, near })
        else {
          column(w, x, z, rad, 0, at, k, { round, near })
          wound(w, x, z, rad, at, at + bite, k, round, k.range(0, 6.28))
          column(w, x, z, rad, at + bite, top, k, { round, near: false })
        }
      }
      const rr = new Rng(seed, 31, ix, iz)
      if (w.wear > 0.3 && rr.chance(0.5 * w.wear)) w.defer(() => rupture(new Face(w, [x + gap / 2, H, z + gap / 2], [1, 0, 0], [0, 0, 1]), rr.range(-40, 40), rr.range(-40, 40), rr.range(12, 34), rr))
      w.defer(() => {
        chance(k, 0.25, () => { for (let i = 0; i < 4; i++) w.string([x, top * 0.7 + i * 2, z], [x + gap, top * 0.62 + i * 5, z], 30 + i * 8, 0.3) })
        chance(k, 0.14, () => bridge(w, [x, top * 0.45, z], [x + gap, top * 0.45, z], k, 12))
      })
    }
    if (w.variant % 3 === 0) {
      const cx = r.int(-2, 2) * gap, cz = r.int(-2, 1) * gap, hy = top * r.range(0.3, 0.5), off = s + 16
      flight(w, [cx + off, 0, cz + gap * 1.7], [cx + off, hy, cz + 18], 22, { foot: 0 })
      w.box(cx + off - 8, hy - 1, cz, 32 + 16, 2, 40)
      w.beam([cx + s, hy - 2, cz], [cx + off + 14, hy - 2, cz], 4, 4)
      w.beam([cx + s, hy - 2 - off, cz], [cx + off + 8, hy - 3, cz], 2.4)
      door(w, [cx + s, hy, cz], [0, 0, 1], [1, 0, 0])
    }
    if (w.event === 'machine') {
      const a = [(ev.int(-2, 1) + 0.5) * gap, 0, (ev.int(-2, 1) + 0.5) * gap], d = ev.pick([[1, 0], [0, 1]]), n = ev.int(2, 3)
      gantry(w, a, add(a, [d[0] * n * gap, 0, d[1] * n * gap]), 24, ev, { high: Math.min(H - 110, 300), top: H + 60 })
    }
    w.flush()
    w.wires(new Rng(seed, 23), 40, a => Math.hypot(a.p[0], a.p[2]) < 700)
    return { world: w, eye: [60, 2.2, 110], target: [64, 70, -100], fov: 84, light: [-0.35, 0.8, -0.2], fog: 1000, shadow: [[0, 180, 0], 900], core: [[-660, 2, -660], [660, top, 660]], axes: [[0, 0, 1], [1, 0, 0]] }
  },

  // pillar, towers, cells, stair
  plain(seed) {
    const w = new World(seed), r = new Rng(seed, 6), round = w.variant % 2 === 0, T = 300, what = ['pillar', 'towers', 'array', 'stair'][(w.variant >> 1) % 4]
    w.stone = World.stone ?? false
    const ev = new Rng(seed, 8), crack = w.event === 'crack' && rift(ev, ev.range(-700, 700), ev.range(-700, 700), -2100, 2100, 44)
    for (let ix = -11; ix <= 11; ix++) for (let iz = -11; iz <= 11; iz++) {
      const k = new Rng(seed, 61, ix, iz), x = ix * T, z = iz * T, g = k.range(1.5, 5), drop = k.chance(0.05 + 0.1 * w.wear) ? k.range(2, 9) : k.pick([0, 0, 0, 0.5, 0.9])
      const hit = crack && [0, 0.25, 0.5, 0.75, 1].some(t => { const [c, hw] = crack(z - T / 2 + t * T); return hw > 0 && c + hw > x - T / 2 && c - hw < x + T / 2 })
      if (hit) riven(new Face(w, [x - T / 2, 0, z - T / 2], [1, 0, 0], [0, 1, 0], [0, 0, 1]), T - g, T - g, 40, v => { const [c, hw] = crack(z - T / 2 + v); return [c - x + T / 2, hw] }, k, 12)
      else w.box(x, -20 - drop, z, T - g, 40, T - g)
    }
    w.box(0, -45, 0, 8000, 10, 8000, BLACK)
    if (crack) w.focus = [crack(0)[0], 0, 0]
    const taken = [], free = (x, z, R) => taken.every(t => Math.hypot(x - t[0], z - t[1]) > R + t[2]) && (taken.push([x, z, R]), true)
    const tower = (x, z, R, top) => {
      const tip = r.chance(0.2), foot = tip ? R * 5 : 0
      if (tip) {
        w.shape(round ? 'cone' : 'taper', x, foot - R * 1.25, z, R * 2, -R * 2.5, R * 2)
        w.shape(round ? 'cone' : 'taper', x, foot - R * 3.75, z, R * 0.9, -R * 2.5, R * 0.9)
        w.box(x, 1.5, z, R * 1.1, 3, R * 1.1)
      }
      stack(w, x, z, R, foot, top, r, round, 9)
      w.marks.push([x, 200, z])
    }
    if (what === 'pillar') {
      const a = r.range(0, 6.28), d = r.range(500, 900), mx = Math.sin(a) * d, mz = Math.cos(a) * d, mR = r.range(110, 160)
      free(mx, mz, mR * 3)
      let first = null
      for (let y = 0; y < 2600;) {
        const h = r.range(180, 460)
        stack(w, mx, mz, mR, y, y + h, r, round, 5)
        y += h
        for (let i = 0, n = r.int(1, 3), sy = y - r.range(20, 70); i < n; i++) {
          const reach = mR * r.range(1.35, 2.1), t = (reach - mR) * r.range(0.1, 0.16)
          first ||= [sy + t, reach]
          if (round) w.tube([mx, sy, mz], [mx, sy + t, mz], reach)
          else w.box(mx, sy + t / 2, mz, reach * 2, t, reach * 2)
          for (let k = 0; k < 12; k++) {
            const b = k / 12 * 6.283, c = Math.sin(b), e = Math.cos(b), q = round ? 1 : 1 / Math.max(Math.abs(c), Math.abs(e))
            w.beam([mx + c * mR * 0.95 * q, sy - (reach - mR) * 0.8, mz + e * mR * 0.95 * q], [mx + c * reach * 0.88 * q, sy, mz + e * reach * 0.88 * q], mR * 0.07)
          }
          sy += t + r.range(14, 40)
        }
      }
      w.marks.push([mx, first[0], mz], [mx, 500, mz])
      const out = norm([-mx, 0, -mz]), side = [out[2], 0, -out[0]], land = add(add([mx, first[0], mz], out, first[1] * 0.86), side, mR * 0.3)
      flight(w, add(add(land, out, first[0] * 1.7), [0, -first[0], 0]), land, 30, { foot: -20 })
      for (let i = 0; i < 5; i++) {
        const b = a + r.range(1.2, 5), e = r.range(500, 1900), x = Math.sin(b) * e, z = Math.cos(b) * e, R = r.range(16, 50)
        if (free(x, z, R * 3)) tower(x, z, R, 2600)
      }
    }
    if (what === 'towers') {
      let big = null
      for (let i = 0; i < 14; i++) {
        const b = r.range(0, 6.28), e = r.range(260, 1900), x = Math.sin(b) * e, z = Math.cos(b) * e, R = r.range(16, 64)
        if (!free(x, z, R * 4)) continue
        tower(x, z, R, 2600)
        if (!big || R > big[2]) big = [x, z, R]
      }
      const [x, z, R] = big, out = Math.abs(x) > Math.abs(z) ? [-Math.sign(x), 0, 0] : [0, 0, -Math.sign(z)], hy = r.range(140, 300), land = add([x, hy, z], out, R + 14)
      flight(w, add(add(land, out, hy * 1.8), [0, -hy, 0]), add(land, out, 10), 20, { foot: -20 })
      w.put('cube', mul([out[2], 0, -out[0]], 30), [0, 2, 0], mul(out, 30), add(land, [0, -1, 0]))
      w.beam(add([x, hy - 30, z], out, R * 0.9), add(land, [0, -2, 0]), 3)
      door(w, add([x, hy, z], out, round ? R : R * 0.9), [out[2], 0, -out[0]], out)
    }
    if (what === 'array') {
      const P = r.range(150, 220), cr = P * r.range(0.2, 0.28), ch = r.range(140, 330), n = 8
      for (let i = -n; i < n; i++) {
        const z = (i + 0.5) * P
        bank(w, [-n * P, ch + cr * 0.5, z], [n * P, ch + cr * 0.5, z], 6, 0.4, [0, 0, 1])
        for (let j = -n; j < n; j++) {
          const x = (j + 0.5) * P, k = new Rng(seed, 62, i, j)
          w.box(x, 3, z, cr * 2.7, 6, cr * 2.7)
          if (w.wear > 0.3 && k.chance(0.07 * w.wear)) { ruin(w, x, 6, z, cr * 2, cr * 2, k); continue }
          round ? w.tube([x, 6, z], [x, ch, z], cr) : w.box(x, 6 + (ch - 6) / 2, z, cr * 2, ch - 6, cr * 2)
          for (const t of [0.3, 0.66]) round ? w.tube([x, ch * t, z], [x, ch * t + cr * 0.1, z], cr * 1.05) : w.box(x, ch * t, z, cr * 2.12, cr * 0.1, cr * 2.12)
          round ? w.tube([x, ch, z], [x, ch + cr * 0.12, z], cr * 1.1) : w.box(x, ch + cr * 0.06, z, cr * 2.2, cr * 0.12, cr * 2.2)
          w.box(x, ch + cr * 0.25 - 0.3, z, 1.2, cr * 0.5 - 0.3, 6.6)
          bank(w, [x + 1.1, ch, z], [x + 1.1, ch + cr * 0.5, z], 6, 0.4, [0, 0, 1])
          door(w, [x, 6, z + cr], [1, 0, 0], [0, 0, 1])
          w.box(x + cr * 0.4, 6 + ch * 0.3, z + cr * (round ? 0.93 : 1) + 0.2, 0.42, ch * 0.6, 0.2)
        }
      }
      taken.push([0, 0, n * P * 1.1])
      w.marks.push([P * 0.5, ch * 0.6, P * 0.5], [-P * 2.5, ch, P * 1.5])
    }
    if (what === 'stair') {
      const b = r.int(0, 3) * Math.PI / 2, out = [Math.round(Math.sin(b)), 0, Math.round(Math.cos(b))], hy = r.range(700, 1200), base = mul(out, -r.range(100, 400)), land = add(add(base, out, hy * 2.1), [0, hy, 0]), R = r.range(60, 110)
      const tx = land[0] + out[0] * (R + 26), tz = land[2] + out[2] * (R + 26)
      flight(w, base, land, 46, { foot: -20 })
      w.put('cube', mul([out[2], 0, -out[0]], 70), [0, 3, 0], mul(out, 60), add(add(land, out, 22), [0, -1.5, 0]))
      free(tx, tz, R * 2)
      free(base[0] + out[0] * hy, base[2] + out[2] * hy, hy * 1.1)
      stack(w, tx, tz, R, 0, 3000, r, false, 9)
      door(w, [tx - out[0] * R * 0.9, hy, tz - out[2] * R * 0.9], [out[2], 0, -out[0]], mul(out, -1))
      w.marks.push(land, mix(base, land, 0.4))
    }
    if (new Rng(seed, 63).chance(0.55)) w.spots.length = 0
    for (const m of w.marks.slice()) for (let i = 0; i < 14; i++) { const b = r.range(0, 6.283), d = r.range(170, 520); w.spots.push([m[0] + Math.sin(b) * d, 0, m[2] + Math.cos(b) * d]) }
    if (w.event === 'machine') for (let n = 0; n < 30; n++) {
      const p = [ev.range(-600, 600), 0, ev.range(-600, 600)], b = ev.range(0, 6.28), q = add(p, [Math.sin(b) * 700, 0, Math.cos(b) * 700])
      if (![0, 0.25, 0.5, 0.75, 1].every(t => taken.every(k => Math.hypot(p[0] + (q[0] - p[0]) * t - k[0], p[2] + (q[2] - p[2]) * t - k[1]) > k[2] + 140))) continue
      gantry(w, p, q, 30, ev)
      break
    }
    w.flush()
    return { world: w, eye: [0, 2.4, 40], target: [0, 300, -800], fov: 82, light: [-0.5, 0.6, 0.45], fog: 3000, shadow: [[0, 400, -800], 1300], open: true, core: [[-1300, -1, -1300], [1300, 600, 1300]], axes: [[0, 0, 1], [1, 0, 0]] }
  },

  gate(seed) {
    const form = formOf('gate', seed)
    if (form) return form(seed)
    const w = new World(seed), r = new Rng(seed, 4), Z = -200, cw = 72, ch = 60, cols = 15, rows = 15, mid = 7
    w.stone = World.stone ?? false
    const style = w.variant % 4, way = (w.variant >> 2) % 3, g = style ? 0 : 5, proud = style === 3 ? 14 : style === 2 ? 20 : 4, off = proud + 12
    const x0 = -cols * cw / 2, y0 = 31 - 4 * ch, plate = { min: 14, lift: 2, bias: style ? -0.42 : -0.24, quiet: style ? 0.1 : 0.22 }, seam = { min: 2.5, lift: 1, bias: 0.5, pipes: 2 }
    const strata = [0, 7, 0, 0, 0, 0, 12, 4, 4, 14, 0, 9, 9, 0, 6], doorRow = way === 2 ? 8 : 4, doorY = y0 + doorRow * ch
    const landing = (x, y, wide) => {
      w.box(x, y - 0.8, Z + off, wide, 1.6, 18)
      w.spots.push([x - wide * 0.3, y, Z + off], [x, y, Z + off + 4], [x + wide * 0.3, y, Z + off + 2])
      for (const s of [-1, 1]) { w.box(x + s * wide * 0.3, y - 2.8, Z + off / 2, 2.4, 2.4, off + 9); w.beam([x + s * wide * 0.3, y - 3, Z + off], [x + s * wide * 0.3, y - 3 - off * 0.8, Z + 1], 1.4) }
    }
    if (way !== 1) {
      flight(w, [0, -41, -8], [0, 31, -153], 26)
      w.box(0, 30.2, (Z + off - 9 - 153) / 2, 7, 1.6, -153 - (Z + off - 9))
      landing(0, 31, 17)
    }
    if (way === 1) {
      flight(w, [-460, -170, Z + off], [-9, 31, Z + off], 16, { under: 'wall', to: [0, 0, -1], reach: off })
      landing(0, 31, 19)
    }
    if (way === 2) {
      let at = [0, 31]
      for (const to of [[150, 111], [-150, 191], [0, 271]]) {
        const s = Math.sign(to[0] - at[0])
        flight(w, [at[0] + s * 8, at[1], Z + off], [to[0] - s * 7, to[1], Z + off], 14, { under: 'wall', to: [0, 0, -1], reach: off })
        landing(to[0], to[1], 15)
        at = to
      }
    }
    w.marks.push([0, doorY + 15, Z + 10])
    // missing plates
    const gone = new Set(), key = (c, j) => c * 100 + j, ev = new Rng(seed, 8), es = ev.pick([-1, 1])
    let c = mid + r.pick([-1, 1]) * r.int(3, 5), j = r.int(5, 7)
    const c0 = c > mid ? c : c - 1, hole = w.event === 'machine' ? [2, 11] : null
    if (hole) for (const h of hole) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) gone.add(key(h + a, j + b))
    else for (let k = 0, n = w.wear > 0.3 ? Math.round(2 + 12 * w.wear) : 0; k < n; k++) {
      gone.add(key(c, j))
      const [dc, dj] = r.pick([[1, 0], [-1, 0], [0, 1], [0, 1], [0, -1]])
      if (Math.abs(c + dc - mid) > 2 && c + dc > 0 && c + dc < cols - 1) c += dc
      j = Math.min(9, Math.max(5, j + dj))
    }
    const crack = w.event === 'crack' && rift(ev, es * ev.range(120, 330), es * ev.range(120, 330), y0 + 1.5 * ch, y0 + 11.5 * ch, 15)
    if (crack) w.focus = [crack(y0 + 6 * ch)[0], y0 + 6 * ch, Z + 6]
    if (!w.focus && gone.size) w.focus = [x0 + (c0 + 0.5) * cw, y0 + (j + 0.5) * ch, Z + 4]
    const setOf = (c, j) => style === 3 ? strata[j] : style || (c === mid && (j === doorRow || j === doorRow - 1)) ? 0 : new Rng(seed, 41, c, j).pick([0, 0, 0, 2, 4, -3])
    for (let c = 0; c < cols; c++) for (let j = 0; j < rows; j++) {
      const X = x0 + c * cw, Y = y0 + j * ch, k = new Rng(seed, 42, c, j), door = c === mid && j === doorRow, set = setOf(c, j)
      if (gone.has(key(c, j))) {
        if (!hole) hollow(new Face(w, [X, Y, Z], [1, 0, 0], [0, 0, 1]), cw, ch, 48, k)
        for (const [dc, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (gone.has(key(c + dc, j + dj))) continue
          const n = dc ? 9 : 11, along = dc ? ch : cw
          for (let i = 0; i < n; i++) {
            const t = k.range(1.5, 16) * (k.chance(0.25) ? 1.8 : 1), a = i * along / n, sz = along / n * k.range(0.8, 1.1)
            if (dc) w.box(dc > 0 ? X + cw - t / 2 : X + t / 2, Y + a + sz / 2, Z - 4, t, sz, 8)
            else w.box(X + a + sz / 2, dj > 0 ? Y + ch - t / 2 : Y + t / 2, Z - 4, sz, t, 8)
          }
        }
        continue
      }
      if (crack && [0, 0.25, 0.5, 0.75, 1].some(t => { const [cx, hw] = crack(Y + t * ch); return hw > 0 && cx + hw > X && cx - hw < X + cw })) {
        riven(new Face(w, [X + g / 2, Y + g / 2, Z + set], [1, 0, 0], [0, 0, 1]), cw - g, ch - g, 48 + set, v => { const [cx, hw] = crack(Y + v); return [cx - X, hw] }, k)
        w.box(X + cw / 2, Y + ch / 2, Z - 49, cw, ch, 1, BLACK)
        continue
      }
      w.box(X + cw / 2, Y + ch / 2, Z - 28, cw, ch, 40)
      w.box(X + cw / 2, Y + ch / 2, Z - 4 + set / 2, cw - g, ch - g, 8 + set)
      if (!door) facade(new Face(w, [X + g / 2, Y + g / 2, Z + set], [1, 0, 0], [0, 0, 1]), cw - g, ch - g, k, plate)
      if (style || Math.abs(X + cw / 2) > 330 || Y < -220 || Y > 460) continue
      facade(new Face(w, [X - g / 2, Y, Z - 8], [1, 0, 0], [0, 0, 1]), g, ch, k, seam)
      facade(new Face(w, [X + g / 2, Y - g / 2, Z - 8], [1, 0, 0], [0, 0, 1]), cw - g, g, k, seam)
    }
    if (hole) for (const h of hole) boom(new Face(w, [x0 + (h + 1) * cw, y0 + (j + 1) * ch, Z], [1, 0, 0], [0, 0, 1]), cw * 2, ch * 2, 48, 15, new Rng(seed, 8, 1))
    if (style === 2) for (let c = 0; c <= cols; c++) {
      const X = x0 + c * cw, wide = c % 3 ? 9 : 16
      w.box(X, 150, Z + wide * 0.6, wide, 1500, wide * 1.2)
    }
    const dz = Z + setOf(mid, doorRow)
    w.box(0, doorY + 15, dz + 0.1, 9, 30, 0.2, BLACK)
    for (const s of [-1, 1]) w.box(s * 6.2, doorY + 16, dz + 1.5, 3.4, 32, 3)
    w.box(0, doorY + 32, dz + 2, 15.8, 4, 4)
    for (const s of [-1, 1]) {
      w.box(s * 522, 150, Z + 45, 36, 1500, 90)
      for (let y = -200; y < 420; y += 124) for (const [o, u, n] of [[[s * 504, y, Z + 90], [0, 0, -1], [-s, 0, 0]], [[s * 522 - 18, y, Z + 90], [1, 0, 0], [0, 0, 1]]])
        facade(new Face(w, o, u, n), n[2] ? 36 : 90, 124, r, { ...plate, bias: -0.8 })
    }
    for (let k = 0; k < 5; k++) {
      const x = r.pick([-1, 1]) * r.range(34, 300), z = r.range(-145, -60), rad = r.range(0.3, 0.6)
      w.tube([x, -700, z], [x, 900, z], rad)
      for (let y = r.range(-60, 0); y < 300; y += r.range(30, 90)) for (let i = 0; i < r.int(1, 4); i++) w.tube([x, y + i * 2.2, z], [x, y + i * 2.2 + 0.9, z], rad * 1.9)
    }
    w.flush()
    w.wires(new Rng(seed, 24), 30, a => a.p[2] > -215 && a.p[1] < 320 && a.p[1] > -160)
    return { world: w, eye: [6, -28, 26], target: [0, 44, -100], fov: 74, light: [-0.55, 0.6, 0.55], fog: 520, shadow: [[0, 80, -120], 330], core: [[-480, -170, Z + 2], [400, 460, 60]], axes: [[0, 0, 1], [1, 0, 0]] }
  },

  scroll(seed, at = 0) {
    const w = new World(seed)
    // seen from far
    w.man = 1.5
    w.stone = World.stone ?? new Rng(seed, 99).chance(0.5)
    const layers = [[0, 1], [-90, 1.3], [-210, 1.7], [-380, 2.2], [-600, 3]]
    const plan = (l, k, ix) => {
      const r = new Rng(seed, 5, l, ix)
      if (r.chance(l < 2 ? 0.42 : 0.25)) return null
      const cut = r.chance(0.5 * w.wear) && w.wear > 0.3
      return { r, cut, W: r.range(18, 44) * k, H: cut ? r.range(10, 100) * (0.75 + k * 0.4) : 420, x: ix * 46 * k + r.range(-8, 8) }
    }
    layers.forEach(([z, k], l) => {
      const mid = Math.floor(at / (46 * k))
      for (let ix = mid - 9; ix < mid + 9; ix++) {
        const here = plan(l, k, ix)
        if (!here) continue
        const { r, W, H, x, cut } = here, next = [1, 2, 3].map(i => plan(l, k, ix + i)).find(Boolean)
        const tiers = r.int(1, 3), round = r.chance(0.3), pipes = l < 2 ? 7 : 0, calm = { bias: -0.12, quiet: 0.06, fine: 0.5 }
        let y = -260, tw = round ? W * 0.8 : W, cx = x
        for (let t = 0; t < tiers; t++) {
          const h = (H + 260) / tiers * r.range(0.7, 1.3), tx = x + r.range(-0.1, 0.1) * W
          cx = tx
          if (round) silo(w, [tx, y, z - 16], tw / 2, h, r, { min: 6 * k, arc: 1.25, ...calm, pipes: pipes && 2 })
          else {
            w.box(tx, y + h / 2, z - 16, tw, h, 32)
            facade(new Face(w, [tx - tw / 2, y, z], [1, 0, 0], [0, 0, 1]), tw, h, r, { min: 7 * k, lift: 4, ...calm, pipes })
          }
          y += h
          if (t === tiers - 1) break
          if (round) w.tube([tx, y - 2 * k, z - 16], [tx, y + 2 * k, z - 16], tw * 0.56)
          else w.box(tx, y, z - 15, tw * 1.08, 4 * k, 34)
          tw *= r.pick([0.55, 0.75, 0.9, 1.15])
        }
        if (cut) ruin(w, cx, y - 1, z - 14, tw, 26, r)
        if (!next) continue
        const reach = Math.min(H, next.H, 150) * 0.7
        w.defer(() => {
          chance(r, 0.6, () => {
            const by = r.range(-25, reach * 0.6)
            if (!r.chance(0.45) || !viaduct(w, x, next.x, by, z - 16, r)) bridge(w, [x, by, z - 12], [next.x, by, z - 12], r, 6)
          })
          chance(r, 0.6, () => {
            const y0 = r.range(0, reach), y1 = r.range(0, reach)
            for (let i = 0; i < r.int(2, 5); i++) w.string([x, y0 - i * 0.8, z - 4], [next.x, y1 - i * 0.8, z - 4], 8 + i * 2.4, 0.14 * k)
          })
        })
      }
    })
    layers.slice(2).forEach(([z, k], l) => {
      const r = new Rng(seed, 55, l)
      for (let y = r.range(-60, 0); y < 240; y += r.range(70, 150) * k * 0.6) {
        const t = r.range(8, 16) * k * 0.5, span = 46 * k * 20, x = Math.floor(at / (46 * k)) * 46 * k
        w.box(x, y, z - 24, span, t, 40)
        for (let i = -4; i < 4; i++) facade(new Face(w, [x + i * span / 8, y - t / 2, z - 4], [1, 0, 0], [0, 0, 1]), span / 8, t, new Rng(seed, 56, l, Math.round(y), Math.round((x + i * span / 8) / 10)), { min: 5 * k, lift: 2, bias: -0.1, quiet: 0.05 })
      }
    })
    w.flush()
    w.wires(new Rng(seed, 25, Math.floor(at / 400)), 40, a => a.p[2] > -120 && Math.abs(a.p[0] - at) < 260 && a.p[1] > -40)
    const rr = new Rng(seed, 57, at), fig = Object.create(World.prototype)
    let best = null
    for (let i = 0; i < 1500; i++) {
      const x = at + rr.range(-95, 95), z = rr.range(-26, 6), top = rr.range(20, 88), t = w.cast([x, top, z], [0, -1, 0], 60)
      if (t === Infinity || t < 5) continue
      const p = [x, top - t, z], d = w.cast(add(p, [0, 1.2, 0.2]), [0, 0, 1], 150), s = Math.abs(p[1] - 44) + Math.abs(x - at) * 0.3
      if (d === Infinity && Math.abs(w.cast([x + 2, top, z], [0, -1, 0], 70) - t) < 0.1 && (!best || s < best.s)) best = { p, s }
    }
    fig.parts = Object.fromEntries(SHAPES.map(s => [s, []]))
    fig.solids = []
    if (best) fig.figure(...best.p, w.man, Math.PI / 2, 0.35)
    return { world: w, figure: fig.parts, walker: best && best.p, key: 0.02, pool: [at + 20, 48, 0, 60], eye: [at, 48, 200], target: [at, 48, 0], ortho: 54, shear: [0.12, -0.16], light: [-0.75, 0.6, 0.4], fog: 330, fogStart: 190, mist: -30, shadow: [[at, 40, -100], 420] }
  }
}
