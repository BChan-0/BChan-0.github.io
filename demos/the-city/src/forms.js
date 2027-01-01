// layouts for canyon, gate, hall, shaft

const lay2 = (yaw, s = 1) => [Math.sin(yaw) * s, 0, Math.cos(yaw) * s]

// middle, deep
function block(world, p, yaw, W, H, D, r, { lean = 0, roll = 0, sides = 'flr', deep = 30, min = 7, lift = 3, bias = 0, pipes = 0, quiet = 0.25, fine = 0.75 } = {}) {
  let n = lay2(yaw), u = [n[2], 0, -n[0]], v = [0, 1, 0]
  const turn = (a, b, t) => [add(mul(a, Math.cos(t)), b, Math.sin(t)), add(mul(b, Math.cos(t)), a, -Math.sin(t))]
  if (lean) [v, n] = turn(v, n, lean)
  if (roll) [v, u] = turn(v, u, roll)
  world.put('cube', mul(u, W), mul(v, H), mul(n, D), add(p, v, H / 2))
  const o = { min, lift, bias, pipes, quiet, fine }, at = (a, c) => add(add(p, u, a), n, c), back = mul(u, -1), in_ = mul(n, -1), d = Math.min(D, deep)
  if (sides.includes('f')) facade(new Face(world, at(-W / 2, D / 2), u, n, v), W, H, r, o)
  if (sides.includes('b')) facade(new Face(world, at(W / 2, -D / 2), back, in_, v), W, H, r, o)
  if (sides.includes('r')) facade(new Face(world, at(W / 2, D / 2), in_, u, v), d, H, r, { ...o, pipes: 0 })
  if (sides.includes('l')) facade(new Face(world, at(-W / 2, D / 2 - d), n, back, v), d, H, r, { ...o, pipes: 0 })
  return { u, v, n }
}

// ring in the plane u, v
function hoop(world, c, u, v, R, thick, deep, n = 40, from = 0, to = 6.2832) {
  const w = norm(cross(u, v)), at = a => add(add(c, u, Math.cos(a) * R), v, Math.sin(a) * R)
  for (let i = 0; i < n; i++) {
    const p = at(from + (to - from) * i / n), q = at(from + (to - from) * (i + 1) / n), y = sub(q, p)
    world.put('cube', mul(norm(cross(y, w)), thick), mul(y, 1.05), mul(w, deep), mix(p, q, 0.5))
  }
}

// wall with a hole
function pierced(f, W, H, D, cut, step = 4) {
  for (let v = 0; v < H - 0.01; v += step) {
    const h = Math.min(step, H - v), [c, hw] = cut(v + h / 2), lo = Math.max(0, c - hw), hi = Math.min(W, c + hw)
    if (hw <= 0) { f.box(0, v, -D, W, h, D); continue }
    if (lo > 0.1) f.box(0, v, -D, lo, h, D)
    if (W - hi > 0.1) f.box(hi, v, -D, W - hi, h, D)
  }
}

// walkway
function ledge(world, pts, dirs, wide) {
  const at = pts.map((p, i) => { const t = world.cast(p, dirs[i], 260); return t === Infinity ? null : add(p, dirs[i], t - wide / 2 + 0.4) })
  for (let i = 0; i + 1 < at.length; i++) {
    const p = at[i], q = at[i + 1]
    if (!p || !q || len(sub(p, q)) > 90) continue
    world.beam(p, q, wide, 1.2)
    world.beam(add(p, dirs[i], -wide * 0.4), add(add(p, dirs[i], wide * 0.6), [0, -wide * 0.8, 0]), 0.9)
    world.spots.push(add(mix(p, q, 0.3), [0, 0.6, 0]), add(mix(p, q, 0.7), [0, 0.6, 0]))
  }
}

// level deck
function deck(world, p, q, wide, r) {
  const L = len(sub(q, p)), t = Math.max(1.6, L / 26), side = norm(cross(sub(q, p), [0, 1, 0]))
  world.beam(add(p, [0, -t / 2, 0]), add(q, [0, -t / 2, 0]), wide, t)
  for (const s of [-1, 1]) world.beam(add(add(p, side, s * wide * 0.38), [0, -t * 1.5, 0]), add(add(q, side, s * wide * 0.38), [0, -t * 1.5, 0]), t * 0.6, t * 1.4)
  if (world.stone && L > 20) world.put('arch', sub(q, p), [0, L * 0.34, 0], mul(side, wide * 0.8), add(mix(p, q, 0.5), [0, -t * 2 - L * 0.17, 0]))
  for (const k of [0.2, 0.4, 0.6, 0.8]) world.spots.push(mix(p, q, k))
}

const done = (w, seed, o) => {
  w.flush()
  w.wires(new Rng(seed, 21), o.wires ?? 50, a => a.p.every((v, i) => v > o.core[0][i] - 40 && v < o.core[1][i] + 40))
  return { world: w, eye: [0, 5, 0], target: [0, 5, -50], fov: 70, light: [0.4, 0.7, 0.4], axes: [[0, 0, 1]], ...o }
}

const canyons = {
  // winding cleft
  winding(seed) {
    const w = new World(seed), r = new Rng(seed, 1)
    w.stone = World.stone ?? r.chance(0.5)
    const a1 = r.range(40, 110), a2 = r.range(10, 34), p1 = r.range(0, 6.28), p2 = r.range(0, 6.28), l1 = r.range(420, 800), l2 = r.range(150, 260)
    const mid = z => [a1 * Math.sin(z / l1 * 6.283 + p1) + a2 * Math.sin(z / l2 * 6.283 + p2), 0, z]
    const side = z => { const t = norm(sub(mid(z + 5), mid(z - 5))); return [t[2], 0, -t[0]] }
    const tight = r.range(9, 18), wide = r.range(34, 66), half = z => tight + (wide - tight) * (0.5 + 0.5 * Math.sin(z / l2 * 4.1 + p1)) ** 1.5
    const close = r.pick([0, 0.08, 0.16, -0.14])
    for (let i = -16; i <= 16; i++) for (const s of [-1, 1]) {
      const z = i * 46, d = mul(side(z), s), k = new Rng(seed, 11, i, s)
      for (let y = -320, set = 0; y < 340;) {
        const h = k.range(50, 170), off = half(z) + set - close * y
        block(w, add(add(mid(z), d, Math.max(5, off) + 45), [0, y, 0]), Math.atan2(-d[0], -d[2]) + k.range(-0.12, 0.12), 60, h, 90, k, { min: Math.abs(i) < 9 ? 6 : 11, pipes: Math.abs(i) < 7 ? 2 : 0, bias: k.pick([-0.12, 0, 0.12]) })
        y += h
        set = Math.max(-8, set + k.pick([0, 0, 7, 15, -9, -14]))
      }
    }
    for (const [y, s] of [[r.range(-40, -10), 1], [r.range(20, 60), -1]]) {
      const zs = Array.from({ length: 40 }, (_, i) => (i - 20) * 23)
      ledge(w, zs.map(z => add(mid(z), [0, y, 0])), zs.map(z => mul(side(z), s)), 7)
    }
    for (let i = 0, n = r.int(2, 5); i < n; i++) {
      const z = r.range(-420, 420), y = r.range(-90, 120), d = side(z), c = add(mid(z), [0, y, 0]), e = half(z) + 40
      bridge(w, add(c, d, -e), add(c, d, e), r)
    }
    w.marks.push(mid(-200), mid(200), mid(0))
    return done(w, seed, { fog: 270, core: [[-150, -140, -420], [150, 160, 420]], wires: 70 })
  },

  // terraced valley
  terraces(seed) {
    const w = new World(seed), r = new Rng(seed, 1), bed = r.range(16, 40)
    w.stone = World.stone ?? r.chance(0.5)
    for (const s of [-1, 1]) {
      const n = r.int(4, 8), sh = r.range(26, 74), sw = r.range(18, 46)
      for (let iz = -6; iz < 6; iz++) {
        const z = iz * 96 + 48, k = new Rng(seed, 12, s, iz), jog = k.pick([0, 0, 9, -7, 16])
        for (let l = 0, y = -120; l < n; l++, y += sh) {
          const x = bed + l * sw + jog, D = 420 - l * 30
          block(w, [s * (x + D / 2), y, z], -s * Math.PI / 2, 96, sh, D, k, { min: 6, deep: 22, bias: k.pick([0.05, -0.12, 0.18]), pipes: Math.abs(iz) < 4 ? 2 : 0 })
          w.spots.push([s * (x + 3), y + sh, z + k.range(-40, 40)], [s * (x + 7), y + sh, z + k.range(-40, 40)])
          if (k.chance(0.22)) block(w, [s * (x + sw * 0.62), y + sh, z + k.range(-30, 30)], -s * Math.PI / 2 + k.pick([0, 0, 0.4]), k.range(12, 26), k.range(40, 230), Math.min(sw * 0.6, 26), k, { sides: 'fblr', min: 5, bias: 0.12 })
          else if (l + 1 < n && k.chance(0.3)) {
            const X = x + sw - 7
            flight(w, [s * X, y + sh, z - sh * 0.8], [s * X, y + sh * 2, z + sh * 0.8], 7, { foot: y + sh })
            w.box(s * (X + 3), y + sh * 2 - 0.5, z + sh * 0.8 + 2.5, 11, 1, 5)
          }
        }
      }
    }
    w.box(0, -126, 0, 240, 12, 1160)
    for (let i = 0, n = r.int(1, 3); i < n; i++) { const z = r.range(-300, 300), y = -120 + r.range(30, 130); bridge(w, [-bed - 60, y, z], [bed + 60, y, z + r.range(-60, 60)], r) }
    w.marks.push([0, -60, -260], [0, 0, 260], [bed + 40, 60, 0], [-bed - 40, 60, -100])
    return done(w, seed, { fog: 420, core: [[-230, -116, -430], [230, 260, 430]] })
  },

  // towers, no walls
  stacks(seed) {
    const w = new World(seed), r = new Rng(seed, 1), P = r.range(96, 130), round = r.chance(0.35), roofs = []
    w.stone = World.stone ?? r.chance(0.5)
    for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
      const k = new Rng(seed, 13, i, j), x = (i + k.range(-0.17, 0.17)) * P, z = (j + k.range(-0.17, 0.17)) * P, W = k.range(0.42, 0.8) * P, D = k.range(0.42, 0.8) * P, near = Math.max(Math.abs(i), Math.abs(j)) < 4
      if (k.chance(0.1)) continue
      const top = k.pick([-60, -10, 30, 60, 140, 260, 420])
      if (round) silo(w, [x, -420, z], W / 2, 420 + top, k, { arc: Math.PI, min: near ? 6 : 12, bias: 0.05 })
      else {
        for (let y = -420, a = W, b = D; y < top;) {
          const h = Math.min(top - y, k.range(90, 240))
          block(w, [x, y, z], 0, a, h, b, k, { sides: 'fblr', deep: 200, min: near ? 7 : 13, bias: k.pick([-0.12, 0, 0.14]), pipes: near && y > -200 ? 1 : 0 })
          y += h; a *= k.pick([1, 0.9, 0.78, 1.08]); b *= k.pick([1, 0.9, 0.78])
        }
      }
      roofs.push([x, top, z, W, D])
      if (top < 200) w.spots.push([x + W * 0.2, top, z], [x, top, z - D * 0.2], [x - W * 0.2, top, z + D * 0.15])
      if (w.wear > 0.3 && k.chance(0.3)) ruin(w, x, top - 1, z, W * 0.6, D * 0.5, k)
    }
    for (let i = 0; i < 26; i++) {
      const a = r.pick(roofs), b = roofs.find(t => t !== a && Math.hypot(t[0] - a[0], t[2] - a[2]) < P * 1.25 && r.chance(0.4))
      if (!b) continue
      const y = Math.min(a[1], b[1], 160) - r.range(6, 90)
      bridge(w, [a[0], y, a[2]], [b[0], y, b[2]], r)
    }
    for (let i = 0; i < 6; i++) w.marks.push(r.pick(roofs).slice(0, 3))
    return done(w, seed, { fog: 330, core: [[-330, -150, -330], [330, 200, 330]], axes: [[0, 0, 1], [1, 0, 0]], wires: 70 })
  },

  // fallen towers
  fallen(seed) {
    const w = new World(seed), r = new Rng(seed, 1), W = r.range(56, 84)
    w.stone = World.stone ?? r.chance(0.6)
    w.wear = Math.max(w.wear, 0.6)
    for (let iz = -8; iz < 8; iz++) for (const s of [-1, 1]) {
      const k = new Rng(seed, 14, iz, s)
      for (let y = -260; y < 260;) { const h = k.range(70, 160); block(w, [s * (W + 45 + k.pick([0, 0, 10, 22])), y, iz * 58], -s * Math.PI / 2 + k.range(-0.08, 0.08), 70, h, 90, k, { bias: k.pick([-0.1, 0.05]), pipes: Math.abs(iz) < 6 ? 1 : 0 }); y += h }
    }
    for (let i = 0; i < 6; i++) {
      const s = r.pick([-1, 1]), z = -330 + i * 125 + r.range(-25, 25), t = r.range(0.5, 1.05), y = r.range(-170, -40), H = (W * 2 + 34) / Math.sin(t)
      const b = block(w, [-s * (W + 12), y, z], r.range(-0.18, 0.18), r.range(24, 42), H, r.range(20, 34), r, { roll: s * t, sides: 'fblr', deep: 60, min: 5, bias: 0.16 })
      for (let q = 0.1; q < 0.95; q += 0.09) w.beam(add(add([-s * (W + 12), y, z], b.v, H * q), b.n, -20), add(add([-s * (W + 12), y, z], b.v, H * q), b.n, 20), 1, 40)
      w.marks.push(add([-s * (W + 12), y, z], b.v, H * 0.5))
    }
    w.box(0, -206, 0, W * 2 + 60, 12, 960)
    for (let i = 0; i < 90; i++) { const a = r.range(3, 16); block(w, [r.range(-W, W), -202, r.range(-420, 420)], r.range(0, 6), a, a * r.range(0.4, 1.4), a * r.range(0.6, 1.6), r, { roll: r.range(-0.6, 0.6), sides: '' }) }
    for (const s of [-1, 1]) { const zs = Array.from({ length: 34 }, (_, i) => (i - 17) * 24), y = r.range(-120, 40); ledge(w, zs.map(z => [0, y, z]), zs.map(() => [s, 0, 0]), 8) }
    return done(w, seed, { fog: 330, core: [[-W, -190, -400], [W, 130, 400]], wires: 80 })
  },

  // pipe canyon
  mains(seed) {
    const w = new World(seed), r = new Rng(seed, 1), R = r.range(9, 20), n = r.int(3, 6), W = n * R * 1.25 + 14, rib = r.range(70, 120)
    w.stone = World.stone ?? false
    w.box(0, -R - 16, 0, W * 2 + 200, 12, 1300)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * R * 2.5, half = R * r.range(0.6, 1.05), y0 = -R - 9, y1 = y0 + half * r.range(1.1, 2.2), pr = r.pick([0.26, 0.36, 0.48]), gap = pr * 2.7, k = new Rng(seed, 16, i)
      w.box(x, (y0 + y1) / 2 - pr * 2, 0, (half - pr * 3) * 2, y1 - y0 - pr * 3, 1280)
      const lines = []
      for (let q = -half + pr; q <= half - pr; q += gap) lines.push([x + q, y1])
      for (let v = y1 - gap; v > y0 + pr; v -= gap) for (const s of [-1, 1]) lines.push([x + s * (half - pr), v])
      for (const [a, b] of lines) {
        if (k.chance(0.06)) continue
        w.tube([a, b, -640], [a, b, 640], pr)
        for (let q = 0; q < 5; q++) { const z = k.range(-420, 420); w.tube([a, b, z], [a, b, z + pr * 1.6], pr * 1.32) }
      }
      const every = r.pick([18, 24, 32])
      for (let z = -624; z < 630; z += every) {
        for (const s of [-1, 1]) w.box(x + s * (half + 0.45), (y0 + y1) / 2 - 0.4, z, 0.7, y1 - y0 + 2, 0.7)
        w.box(x, y1 + pr + 0.3, z, half * 2 + 1.6, 0.6, 0.6)
      }
      const top = y1 + pr + 0.8, X = x + k.range(-0.5, 0.5) * half
      w.box(X, top - 0.1, 0, 2, 0.2, 1280)
      for (const s of [-1, 1]) w.box(X + s, top, 0, 0.12, 0.25, 1280)
      for (let z = -400; z < 400; z += 37) w.spots.push([X, top, z])
    }
    for (let iz = -7; iz < 7; iz++) for (const s of [-1, 1]) {
      const k = new Rng(seed, 15, iz, s)
      for (let y = -R - 12, set = 0; y < 210;) { const h = k.range(40, 100); block(w, [s * (W + 45 + set), y, iz * 88 + 44], -s * Math.PI / 2, 88, h, 90, k, { bias: k.pick([0.1, 0.2, -0.05]), pipes: 2, min: 6 }); set += k.pick([0, 8, 14]); y += h }
    }
    for (let z = -560; z < 600; z += rib) {
      hoop(w, [0, 20, z], [1, 0, 0], [0, 1, 0], W + 8, 5, 7, 22, 0, Math.PI)
      if (r.chance(0.35)) bridge(w, [-W - 20, r.range(22, 60), z + rib / 2], [W + 20, r.range(22, 60), z + rib / 2], r)
    }
    w.marks.push([0, 10, -300], [0, 40, 300], [W * 0.6, 10, 0])
    return done(w, seed, { fog: 380, core: [[-W, -R, -430], [W, 100, 430]] })
  }
}

const gates = {
  // nested doorways
  portals(seed) {
    const w = new World(seed), r = new Rng(seed, 4), n = 13, gap = r.range(54, 84)
    w.stone = World.stone ?? r.chance(0.5)
    let ow = r.range(56, 96), oh = r.range(130, 230), x = 0, y = 0
    for (let i = 0; i < n; i++) {
      const z = 140 - i * gap, T = r.range(12, 26), k = new Rng(seed, 43, i), X = 190
      for (const s of [-1, 1]) block(w, [x + s * (ow / 2 + X / 2), y - 60, z - T / 2], 0, X, oh + 200, T, k, { sides: s < 0 ? 'frb' : 'flb', min: 6, bias: k.pick([0, 0.12, -0.12]), pipes: 2 })
      block(w, [x, y + oh, z - T / 2], 0, ow + 2, 140, T, k, { sides: 'fb', min: 6, bias: 0.1 })
      for (const s of [-1, 1]) w.box(x + s * (ow / 2 - 1.5), y + oh / 2, z - T * 0.5, 3, oh, T + 6)
      w.box(x, y + oh - 1.5, z - T * 0.5, ow, 3, T + 6)
      w.box(x, y - 3, z - gap / 2, ow + 60, 6, gap + 2)
      for (const s of [-0.3, 0, 0.3]) w.spots.push([x + s * ow, y, z - gap * 0.5], [x + s * ow * 0.7, y, z + 3])
      for (const s of [-1, 1]) if (r.chance(0.6)) for (let q = 0; q < 9; q++) w.tube([x + s * (ow / 2 + 6 + q * 0.9), y + 12 + q * 0.9, z + 2], [x + s * (ow / 2 + 6 + q * 0.9), y + 12 + q * 0.9, z - gap], 0.33)
      const up = r.pick([0, 0, 7, 12]), nx = x + r.pick([0, 0, 9, -9, 16, -16])
      if (up && i < n - 1) flight(w, [x, y, z - gap + 4 + up * 1.7], [x, y + up, z - gap + 4], ow * 0.7, { broad: true })
      x = nx; y += up
      ow *= r.pick([0.86, 0.94, 1, 1.06]); oh *= r.pick([0.86, 0.94, 1])
    }
    w.marks.push([x, y + oh / 2, 140 - (n - 1) * gap], [0, 60, 60])
    return done(w, seed, { fog: 460, core: [[-60, -2, -300], [60, 160, 260]], along: true, kinds: ['on foot', 'down the axis', 'looking up', 'from above', 'tilted'] })
  },

  // round rolling door
  drum(seed) {
    const w = new World(seed), r = new Rng(seed, 4), R = r.range(58, 92), Z = -120, s = r.pick([-1, 1]), open = R * r.range(0.7, 1.7), cy = R + 14
    w.stone = World.stone ?? r.chance(0.4)
    pierced(new Face(w, [-420, -40, Z], [1, 0, 0], [0, 0, 1]), 840, 420, 44, v => { const q = (R * 0.93) ** 2 - (v - 40 - cy) ** 2; return [420, q > 0 ? Math.sqrt(q) : 0] })
    for (let i = -5; i <= 5; i++) for (let j = 0; j < 5; j++) {
      const X = i * 76, Y = -40 + j * 84
      if (Math.hypot(Math.max(0, Math.abs(X) - 38), Math.max(0, Math.abs(Y + 42 - cy) - 42)) < R * 1.06) continue
      facade(new Face(w, [X - 38, Y, Z], [1, 0, 0], [0, 0, 1]), 76, 84, new Rng(seed, 44, i, j), { min: 6, bias: r.pick([-0.1, 0.05, 0.16]), pipes: 2, lift: 5 })
    }
    for (const [k, t, d] of [[1.03, 9, 9], [0.95, 5, 16], [0.86, 5, 60]]) hoop(w, [0, cy, Z], [1, 0, 0], [0, 1, 0], R * k, t, d, 56)
    const c = [s * open, cy, Z + 26]
    w.tube(add(c, [0, 0, -9]), add(c, [0, 0, 9]), R)
    w.tube(add(c, [0, 0, 9]), add(c, [0, 0, 13]), R * 0.3)
    w.tube(add(c, [0, 0, 13]), add(c, [0, 0, 18]), R * 0.13)
    for (const k of [0.95, 0.62]) hoop(w, add(c, [0, 0, 10]), [1, 0, 0], [0, 1, 0], R * k, 5, 5, 48)
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, d = [Math.cos(a), Math.sin(a), 0]; w.beam(add(add(c, d, R * 0.28), [0, 0, 11]), add(add(c, d, R * 0.94), [0, 0, 11]), 4, 4); w.tube(add(add(c, d, R * 0.8), [0, 0, 9]), add(add(c, d, R * 0.8), [0, 0, 14]), 3) }
    w.box(0, 5, Z + 26, 840, 10, 34)
    for (const q of [-1, 1]) w.box(0, 14, Z + 26 + q * 14, 840, 12, 4)
    for (const q of [0.5, 1.1]) ram(w, [s * (open + R * 2.4), cy * q, Z + 30], [s * (open + R * 0.9), cy * q, Z + 30], 5)
    block(w, [s * (open + R * 2.4 + 20), 0, Z + 30], 0, 40, cy * 1.6, 40, r, { min: 5, bias: 0.15 })
    w.box(0, -3, 110, 90, 6, 420)
    for (const q of [-1, 1]) { w.box(q * 49, 0, 110, 8, 12, 420); for (let z = -60; z < 300; z += 40) block(w, [q * 66, -160, z], 0, 26, 160 + r.range(4, 46), 24, new Rng(seed, 45, q, z), { sides: 'fblr', min: 4, bias: 0.1 }) }
    flight(w, [0, 0, Z + 62], [0, 10, Z + 44], 50, { broad: true })
    for (let i = 1; i < 7; i++) hoop(w, [0, cy, Z - i * 60], [1, 0, 0], [0, 1, 0], R * 0.95, 8, 8, 40)
    w.box(0, 9, Z - 220, R * 1.4, 4, 420)
    for (let i = 0; i < 16; i++) w.spots.push([r.range(-34, 34), 0, r.range(-40, 270)], [r.range(-R * 0.5, R * 0.5), 11, Z - r.range(10, 80)])
    w.marks.push([0, cy, Z], c, [0, cy, Z])
    const lip = [add(c, [0, R * 0.4, 14]), add(c, [0, R * 0.4, 14])]
    return done(w, seed, { fog: 560, core: [[-160, -4, -100], [160, 170, 300]], must: lip })
  },

  // tower with a spiral stair
  spiral(seed) {
    const w = new World(seed), r = new Rng(seed, 4), R = r.range(44, 78), turn = r.pick([-1, 1]), n = 16, wide = r.range(4, 6), rise = (2 * (R + 3 + wide / 2) * Math.sin(Math.PI / n) - wide * 0.9) * r.range(0.4, 0.62)
    w.stone = World.stone ?? r.chance(0.6)
    stack(w, 0, 0, R, -420, 620, r, true, 6)
    const at = (i, e = R + 3 + wide / 2) => { const a = turn * i / n * 6.283; return [Math.sin(a) * e, -210 + i * rise, Math.cos(a) * e] }
    const last = Math.round(300 / rise)
    for (let i = 0; i < last; i++) {
      const p = at(i), q = at(i + 1), d = norm([q[0] - p[0], 0, q[2] - p[2]])
      flight(w, add(p, d, wide * 0.45), add(q, d, -wide * 0.45), wide, { under: 'none' })
      w.tube(add(q, [0, -1.6, 0]), q, wide * 0.72)
      const b = norm([q[0], 0, q[2]])
      w.beam(add(q, [0, -1.8, 0]), add(add(q, b, -wide - 3), [0, -wide - 6, 0]), 2.2)
      w.spots.push(q)
    }
    const e = at(last), b = norm([e[0], 0, e[2]]), a = Math.atan2(b[0], b[2])
    door(w, add(mul(b, R + 0.6), [0, e[1], 0]), [b[2], 0, -b[0]], b)
    w.put('cube', mul([b[2], 0, -b[0]], 5), [0, 0.8, 0], mul(b, wide + 5), add(mul(b, R + (wide + 3) / 2), [0, e[1] - 0.4, 0]))
    for (let i = 0; i < 9; i++) {
      const t = a + 0.5 + i / 9 * 5.6, d = i ? r.range(R * 3.6, 520) : R * 3.2, q = r.range(22, 52)
      stack(w, Math.sin(t) * d, Math.cos(t) * d, q, -420, r.pick([90, 260, 620, 620]), new Rng(seed, 46, i), true, 8)
      if (i < 3) bridge(w, [Math.sin(t) * R * 0.9, r.range(-140, 120), Math.cos(t) * R * 0.9], [Math.sin(t) * d, r.range(-140, 120), Math.cos(t) * d], r, 9)
    }
    w.marks.push([0, 0, 0], e, [0, 120, 0])
    return done(w, seed, { fog: 440, core: [[-R - 130, -200, -R - 130], [R + 130, 160, R + 130]], axes: [[0, 0, 1], [1, 0, 0]], wires: 40 })
  },

  // dam
  dam(seed) {
    const w = new World(seed), r = new Rng(seed, 4), R = r.range(300, 460), H = r.range(190, 300), bay = r.range(38, 54), n = Math.round(R * 2.5 / bay)
    w.stone = World.stone ?? r.chance(0.7)
    const shut = r.range(0.35, 0.6) * H
    for (let i = 0; i <= n; i++) {
      const a = -1.25 + 2.5 * i / n, k = new Rng(seed, 47, i), d = lay2(a), n_ = mul(d, -1), u = [n_[2], 0, -n_[0]], p = mul(d, R)
      block(w, add(p, d, 30), a + Math.PI, bay * 1.12, H, 60, k, { sides: 'f', min: 6, bias: k.pick([-0.12, 0, 0.1]) })
      w.put('cube', mul(u, bay * 0.52), [0, shut, 0], mul(n_, 3), add(add(p, n_, 1.5), [0, shut / 2, 0]))
      for (let y = 8; y < shut; y += 13) w.put('cube', mul(u, bay * 0.52), [0, 2, 0], mul(n_, 5), add(add(p, n_, 2), [0, y, 0]))
      for (const s of [-1, 1]) w.tube(add(add(add(p, u, s * bay * 0.14), n_, 5), [0, shut, 0]), add(add(add(p, u, s * bay * 0.14), n_, 5), [0, H + 6, 0]), 0.9)
      const b = mul(lay2(a + 1.25 / n), R), bn = mul(norm(b), -1), bu = [bn[2], 0, -bn[0]]
      w.put('wedge', mul(bu, bay * 0.2), [0, H * 0.94, 0], mul(bn, H * 0.42), add(add(b, bn, H * 0.21), [0, H * 0.47, 0]))
      w.put('cube', mul(bu, bay * 0.3), [0, 9, 0], mul(bn, H * 0.46), add(add(b, bn, H * 0.22), [0, 4.5, 0]))
      w.put('cube', mul(u, bay * 1.16), [0, 5, 0], mul(d, 34), add(add(p, d, 10), [0, H + 2.5, 0]))
      if (k.chance(0.8)) block(w, add(add(p, d, 14), [0, H + 5, 0]), a + Math.PI, bay * 0.5, k.range(10, 26), 16, k, { sides: 'fblr', min: 4, bias: 0.2 })
      w.spots.push(add(add(p, d, -4), [0, H + 5, 0]), add(add(p, n_, H * 0.5 + 14), [0, 0, 0]), add(add(p, n_, H * 0.5 + 40), [0, 0, 0]))
      if (i % 9 === 4) {
        flight(w, add(p, n_, H * 0.62), add(add(p, n_, 14), [0, H * 0.4, 0]), 9, { foot: 0 })
        w.put('cube', mul(u, 7), [0, 1.2, 0], mul(n_, 15), add(add(p, n_, 7), [0, H * 0.4 - 0.6, 0]))
        door(w, add(add(p, n_, 4.6), [0, H * 0.4, 0]), u, n_)
      }
    }
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) w.box(i * 90, -10 - (new Rng(seed, 48, i, j)).pick([0, 0, 0.6, 1.4]), j * 90, 88, 20, 88)
    for (let i = 0; i < 60; i++) { const a = r.range(-1.1, 1.1), d = lay2(a, R - H * 0.5 - r.range(30, 150)); block(w, d, a, r.range(7, 14), r.range(6, 13), r.range(9, 18), r, { sides: '' }) }
    w.marks.push([0, H * 0.6, R], lay2(0.7, R), lay2(-0.7, R))
    return done(w, seed, { fog: 700, core: [[-R * 0.8, -2, -60], [R * 0.8, H + 60, R]], axes: [[0, 0, 1], [1, 0, 0]] })
  },

  // terraced pit
  pit(seed) {
    const w = new World(seed), r = new Rng(seed, 4), n = r.int(6, 9), sh = r.range(24, 40), sw = r.range(20, 36), core = r.range(30, 46)
    w.stone = World.stone ?? r.chance(0.6)
    for (let l = 0; l < n; l++) {
      const h = core + l * sw, y = -(n - l) * sh, k = new Rng(seed, 49, l), pick = k.pick([-0.12, 0.04, 0.16])
      for (let q = 0; q < 4; q++) {
        const d = lay2(q * Math.PI / 2), u = [d[2], 0, -d[0]], m = Math.max(1, Math.round(h * 2 / 60)), D = l === n - 1 ? 500 : sw + 8
        for (let i = 0; i < m; i++) block(w, add(add(mul(d, h + D / 2), u, (i + 0.5) / m * 2 * h - h), [0, y, 0]), q * Math.PI / 2 + Math.PI, 2 * h / m, sh, D, new Rng(seed, 50, l, q, i), { sides: 'f', min: 5, bias: pick, pipes: 1, lift: 2.4 })
        w.put('cube', mul(u, D), [0, sh, 0], mul(d, D), add(add(mul(d, h + D / 2), u, h + D / 2), [0, y + sh / 2, 0]))
        for (const t of [-0.7, -0.3, 0.3, 0.7]) w.spots.push(add(add(mul(d, h + 4), u, t * h), [0, y + sh, 0]))
        const at = k.range(-0.6, 0.6) * h * 0.8, w2 = r.range(7, 11), off = h - 6.5
        if (q % 2 === l % 2 || r.chance(0.4)) {
          flight(w, add(add(mul(d, off), u, at - sh * 0.8), [0, y, 0]), add(add(mul(d, off), u, at + sh * 0.8), [0, y + sh, 0]), w2, { foot: y })
          w.put('cube', mul(u, 5), [0, 1, 0], mul(d, 10), add(add(mul(d, off + 3), u, at + sh * 0.8 + 2.5), [0, y + sh - 0.5, 0]))
        }
      }
    }
    const b = -n * sh
    w.box(0, b - 3, 0, core * 2 + 20, 6, core * 2 + 20)
    w.box(0, b + 0.2, 0, 13, 0.4, 13, BLACK)
    for (let q = 0; q < 4; q++) { const d = lay2(q * Math.PI / 2), u = [d[2], 0, -d[0]]; w.put('cube', mul(u, 20), [0, 3, 0], mul(d, 3), add(mul(d, 8.5), [0, b + 1.5, 0])) }
    for (let i = 0; i < 4; i++) w.cable([r.range(-5, 5), 260, r.range(-5, 5)], [r.range(-5, 5), b, r.range(-5, 5)], 0, 0.3, { n: 4, hang: true })
    w.marks.push([0, b, 0], [0, b, 0], [core, b + sh * 2, 0])
    const e = core + n * sw
    return done(w, seed, { fog: 520, core: [[-e, b, -e], [e, 90, e]], axes: [[0, 0, 1], [1, 0, 0]], wires: 40, kinds: ['looking down', 'from above', 'down the axis', 'tilted'] })
  }
}

const halls = {
  // low ceiling, lit floor
  lit(seed) {
    const w = new World(seed), r = new Rng(seed, 3), H = r.range(46, 90), pw = r.range(15, 24), pd = r.range(12, 20), across = r.int(2, 3), trench = r.range(24, 46), P = across * pw + trench
    w.stone = false
    for (let i = -8; i <= 8; i++) {
      const x = i * P, k = new Rng(seed, 34, i), S = across * pw
      for (let a = 0; a <= across; a++) w.box(x - S / 2 + a * pw, -1, 0, 2.2, 4, 1500)
      for (let z = -740; z <= 740; z += pd) {
        w.box(x, -1, z, S, 4, 1.8)
        for (let a = 0; a < across; a++) k.chance(0.05 + w.wear * 0.12) ? w.box(x - S / 2 + (a + 0.5) * pw, -3, z + pd / 2, pw, 1, pd) : w.box(x - S / 2 + (a + 0.5) * pw, -0.6, z + pd / 2, pw - 2.2, 1, pd - 1.8, SPOT)
        if (Math.abs(z) < 420 && Math.abs(i) < 4) w.spots.push([x + k.pick([-S / 2, S / 2]), 1, z + 4])
      }
      const tx = x + P / 2, half = trench / 2
      w.box(tx, -26, 0, trench + 4, 4, 1500)
      for (const s of [-1, 1]) w.box(tx + s * half, -13, 0, 2, 26, 1500)
      for (let z = -700; z < 700; z += 100) if (Math.abs(i) < 5 && Math.abs(z) < 520) {
        facade(new Face(w, [tx - half, -24, z + 100], [1, 0, 0], [0, 1, 0], [0, 0, -1]), trench, 100, k, { min: 5, bias: 0.2, lift: 7, pipes: 2 })
        for (const s of [-1, 1]) facade(new Face(w, [tx + s * (half - 1), -24, z + (s < 0 ? 100 : 0)], [0, 0, s < 0 ? -1 : 1], [-s, 0, 0]), 100, 22, k, { min: 5, bias: 0.15, lift: 1.5, pipes: 1 })
      }
      bank(w, [tx - half * 0.35, -11, -740], [tx - half * 0.35, -11, 740], 10, 0.36, [1, 0, 0])
      if (k.chance(0.8)) for (let q = 0; q < 3; q++) w.box(tx, 0, k.range(-400, 400), trench, 2, 5)
    }
    w.box(0, H + 30, 0, 1900, 60, 1500)
    for (let i = -8; i <= 8; i++) w.box((i + 0.5) * P, H - 7, 0, trench * 0.45, 14, 1500)
    for (let z = -700; z <= 700; z += 100) w.box(0, H - 3.5, z, 1900, 7, 8)
    for (let i = -4; i <= 4; i++) for (let j = -4; j < 4; j++) facade(new Face(w, [i * P - P * 0.35, H, j * 100 + 6], [1, 0, 0], [0, -1, 0], [0, 0, 1]), P * 0.7, 88, new Rng(seed, 35, i, j), { min: 7, bias: 0.08, lift: 5, pipes: 2 })
    for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) if ((i + j) & 1) block(w, [(i + 0.5) * P, -24, j * 200 + 50], 0, trench * 0.5, H + 24, 22, new Rng(seed, 36, i, j), { sides: 'fblr', min: 5, bias: 0.1 })
    if (w.wear > 0.3) for (let i = 0; i < 9; i++) w.defer(() => rupture(new Face(w, [r.int(-3, 3) * P, H, r.range(-300, 300)], [1, 0, 0], [0, 0, 1]), 0, 0, r.range(8, 20), r))
    w.marks.push([0, 0, -300], [P, 4, 200], [-P, 4, -200])
    return done(w, seed, { fog: 620, core: [[-P * 3, 0, -420], [P * 3, H - 16, 420]], dim: 0.16, along: true, kinds: ['on foot', 'down the axis', 'from above', 'tilted'] })
  },

  // nave
  nave(seed) {
    const w = new World(seed), r = new Rng(seed, 3), W = r.range(38, 62), bay = r.range(44, 62), n = r.int(3, 5), sh = r.range(52, 78), H = n * sh, L = 9
    w.stone = World.stone ?? r.chance(0.75)
    const seats = Array.from({ length: n }, () => r.pick([0.62, 0.72, 0.8]))
    for (let i = -L; i <= L; i++) for (const s of [-1, 1]) {
      const z = i * bay, k = new Rng(seed, 37, i, s), f = new Face(w, [s * W, 0, z + s * bay / 2], [0, 0, -s], [-s, 0, 0])
      for (let l = 0; l < n; l++) {
        const g = f.shift(0, l * sh, 0), pw = bay * 0.13
        for (const a of [0, bay - pw]) g.box(a, 0, -26, pw, sh, 26)
        if (w.stone) g.shape('arch', pw, sh * 0.4, -20, bay - 2 * pw, sh * 0.6, 16)
        else { g.box(pw, sh * 0.8, -24, bay - 2 * pw, sh * 0.2, 22); for (const q of [0.33, 0.66]) g.box(pw + (bay - 2 * pw) * q - 1.2, 2, -10, 2.4, sh * 0.8, 3) }
        g.box(0, -2.5, -60, bay, 5, 60 + (l ? 5 : 0))
        const back = new Face(w, w.stone ? g.at(0, 2, -58) : g.at(0, 2, -58), f.u, f.n)
        w.put('cube', mul(f.u, bay), [0, sh, 0], mul(f.n, 4), g.at(bay / 2, sh / 2, -60))
        facade(back, bay, sh - 4, k, { min: 6, bias: seats[l] - 0.62, lift: 4, pipes: 1 })
        if (l) w.spots.push(g.at(bay * 0.5, 2.5, 2), g.at(bay * 0.3, 2.5, 1))
        if (w.wear > 0.3 && k.chance(0.22 * w.wear)) for (let q = 0; q < 6; q++) g.box(pw + k.range(0, bay * 0.6), 2.5, -k.range(2, 20), k.range(3, 9), k.range(2, 8), k.range(3, 9))
      }
      w.tube([s * (W - 2), 0, z + bay / 2], [s * (W - 2), H + 4, z + bay / 2], 5)
      for (const [dx, a] of [[1.5, 0], [1.5, 1]]) w.tube([s * (W - 6), 0, z + bay / 2 + (a ? 5 : -5)], [s * (W - 6), H, z + bay / 2 + (a ? 5 : -5)], dx)
      w.box(s * (W - 3), 5, z + bay / 2, 16, 10, 18)
      w.box(s * (W - 3), H + 3, z + bay / 2, 15, 7, 15)
    }
    for (let i = -L; i <= L + 1; i++) { hoop(w, [0, H + 6, (i - 0.5) * bay], [1, 0, 0], [0, 1, 0], W - 1, 7, 8, 20, 0, Math.PI); if (i <= L) for (const s of [-0.5, 0, 0.5]) w.box(Math.sin(s * 1.6) * W, H + 6 + Math.cos(s * 1.6) * W, i * bay, 4, 4, bay) }
    hoop(w, [0, H + 6, 0], [1, 0, 0], [0, 1, 0], W + 14, 22, bay * (2 * L + 2), 20, 0, Math.PI)
    const ch = W * r.range(0.25, 0.45)
    for (const s of [-1, 1]) w.box(s * (W + ch) / 2, -4, 0, W - ch, 8, bay * (2 * L + 1))
    w.box(0, -44, 0, ch * 2 + 8, 6, bay * (2 * L + 1), BLACK)
    for (const s of [-1, 1]) for (let i = -L; i < L; i++) facade(new Face(w, [s * ch, -41, i * bay + (s > 0 ? 0 : bay)], [0, 0, s > 0 ? 1 : -1], [-s, 0, 0]), bay, 33, new Rng(seed, 38, i, s), { min: 5, bias: 0.12, lift: 1.5 })
    for (let i = -6; i <= 6; i++) { if (r.chance(0.6)) deck(w, [-ch - 2, 0.6, i * bay], [ch + 2, 0.6, i * bay], 7, r); w.spots.push([ch + 4, 0, i * bay + 9], [-ch - 4, 0, i * bay - 9]) }
    for (let i = 0, m = r.int(1, 4); i < m; i++) { const l = r.int(1, n - 1), z = r.int(-5, 5) * bay; deck(w, [-W - 2, l * sh + 2.5, z], [W + 2, l * sh + 2.5, z], 9, r) }
    if (r.chance(0.5)) { const z = r.int(-4, 4) * bay, y = sh * r.range(0.8, 1.6); w.tube([0, y + 30, z], [0, H + W, z], 0.4, WIRE + 0.4); w.shape('cone', 0, y + 20, z, 16, 22, 16); w.tube([0, y - 6, z], [0, y + 9, z], 11); w.shape('cone', 0, y - 14, z, 22, -18, 22); w.marks.push([0, y, z]) }
    w.marks.push([0, H * 0.4, -bay * 6], [0, H * 0.4, bay * 6])
    return done(w, seed, { fog: 420, core: [[-W, 0, -bay * 6], [W, H, bay * 6]] })
  },

  // piers, decks, stairs
  galleries(seed) {
    const w = new World(seed), r = new Rng(seed, 3), P = r.range(92, 130), T = r.range(24, 40), sh = r.range(44, 66), N = 3, lo = -4, hi = 5
    w.stone = World.stone ?? r.chance(0.7)
    const round = r.chance(0.3), e = T / 2
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
      const k = new Rng(seed, 39, i, j), x = i * P, z = j * P
      if (round) silo(w, [x, lo * sh - 60, z], e, (hi - lo) * sh + 120, k, { arc: Math.PI, min: 6, bias: 0.04 })
      else for (let l = lo - 1; l <= hi; l++) block(w, [x, l * sh, z], 0, T + (l % 3 === 0 ? 3 : 0), sh, T + (l % 3 === 0 ? 3 : 0), k, { sides: 'fblr', deep: 99, min: 6, bias: k.pick([-0.1, 0.02, 0.15]) })
      w.marks.push([x, k.int(-1, 2) * sh, z])
    }
    const levels = {}
    for (let l = lo; l <= hi; l++) for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (const [a, b] of [[1, 0], [0, 1]]) {
      if (i + a > N || j + b > N) continue
      const k = new Rng(seed, 40, l + 9, i, j, a), y = l * sh, p = [i * P + a * (e - 2), y, j * P + b * (e - 2)], q = [(i + a) * P - a * (e - 2), y, (j + b) * P - b * (e - 2)], off = k.pick([0, 0, T * 0.25, -T * 0.25])
      const shift = v => add(v, [b * off, 0, a * off])
      const roll = k.next()
      if (roll < 0.27) { deck(w, shift(p), shift(q), k.range(8, T * 0.7), k); levels[[l, i, j, a]] = 1 }
      else if (roll < 0.4 && l < hi) flight(w, shift(p), shift(add(q, [0, sh, 0])), k.range(7, 12), { under: 'none' })
      else if (roll < 0.46 && w.stone) w.put('arch', [a * (P - T + 4), 0, b * (P - T + 4)], [0, sh * 0.8, 0], [b * T * 0.5, 0, a * T * 0.5], [(i + a / 2) * P, y + sh * 0.4, (j + b / 2) * P])
    }
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let l = lo; l <= hi; l++) if (new Rng(seed, 41, i, j, l + 9).chance(0.7)) {
      round ? w.tube([i * P, l * sh - 2, j * P], [i * P, l * sh, j * P], e + 8) : w.box(i * P, l * sh - 1, j * P, T + 16, 2, T + 16)
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { w.beam([i * P + a * e * 0.7, l * sh - 9, j * P + b * e * 0.7], [i * P + a * (e + 5), l * sh - 2, j * P + b * (e + 5)], 1.6); w.spots.push([i * P + a * (e + 4), l * sh, j * P + b * (e + 4)]) }
    }
    return done(w, seed, { fog: 340, core: [[-P * 2, -sh * 2, -P * 2], [P * 2, sh * 3, P * 2]], axes: [[0, 0, 1], [1, 0, 0]], wires: 80 })
  },

  // turbine hall
  turbines(seed) {
    const w = new World(seed), r = new Rng(seed, 3), R = r.range(24, 40), P = R * r.range(3, 3.8), rows = r.pick([1, 2, 2]), L = R * r.range(3, 4.4), W = rows === 2 ? L + 34 : L * 0.5 + 40, H = R * r.range(5, 7)
    w.stone = false
    for (let i = -6; i <= 6; i++) for (const s of rows === 2 ? [-1, 1] : [0]) {
      const x = s * (L / 2 + 17), z = i * P, k = new Rng(seed, 51, i, s), y = R * 0.25
      const steps = [[-0.5, -0.36, 0.5], [-0.36, -0.12, 0.86], [-0.12, 0.2, 1], [0.2, 0.38, 0.8], [0.38, 0.5, 0.42]]
      const gone = w.wear > 0.3 && k.chance(0.3 * w.wear)
      for (const [a, b, m] of steps) {
        if (gone && m === 1) { for (let q = 0; q < 9; q++) w.tube([x + L * (a + (b - a) * q / 9), y, z], [x + L * (a + (b - a) * q / 9) + 1.6, y, z], R * (0.55 + 0.3 * (q % 2))); continue }
        w.tube([x + L * a, y, z], [x + L * b, y, z], R * m)
        for (const e of [a, b]) w.tube([x + L * e - 1.4, y, z], [x + L * e + 1.4, y, z], R * m * 1.07)
        for (const q of [-1, 1]) { w.box(x + L * (a + b) / 2, y, z + q * R * m, L * (b - a) - 2, 2.4, 4); for (let t = 1.6; t < L * (b - a) - 1; t += 1.3) w.tube([x + L * a + t, y - 1.5, z + q * (R * m + 1.4)], [x + L * a + t, y + 1.6, z + q * (R * m + 1.4)], 0.16) }
      }
      for (const a of [-0.42, -0.1, 0.18, 0.42]) block(w, [x + L * a, -R * 1.2, z], 0, 9, R * 1.25, R * 1.9, k, { sides: 'lrfb', min: 4, bias: 0.05 })
      for (const a of [-0.28, 0.04, 0.29]) { const q = R * 0.17, zz = z + k.pick([-1, 1]) * R * 0.3; for (let c = -3; c <= 3; c++) w.run([[x + L * a + c * 1.2, y, zz], [x + L * a + c * 1.2, H * 0.62, zz], [x + L * a + c * 1.2, H * 0.62, zz + P * 0.36], [x + L * a + c * 1.2, H + 6, zz + P * 0.36]], 0.42); w.box(x + L * a, y + R * 0.95, zz, q * 2.2, R * 0.5, q * 1.4) }
      w.box(x, 1, z + P / 2, L * 1.06, 2, P - R * 2.3)
      for (const t of [-0.4, -0.1, 0.25, 0.45]) w.spots.push([x + L * t, 2, z + P / 2])
      w.marks.push([x, R * 0.6, z])
    }
    w.box(0, -R * 1.25, 0, W * 2 + 60, 6, P * 14)
    if (rows === 2) { w.box(0, 1, 0, 26, 2, P * 13); for (let z = -P * 5; z < P * 5; z += 31) w.spots.push([r.range(-9, 9), 2, z]) }
    for (let i = -7; i < 7; i++) for (const s of [-1, 1]) {
      block(w, [s * (W + 30), -R * 1.25, (i + 0.5) * P], -s * Math.PI / 2, P, H + R * 1.25, 60, new Rng(seed, 52, i, s), { min: 6, bias: 0.06, lift: 5, pipes: 2, deep: 4 })
      w.box(s * (W - 3), H / 2, i * P, 10, H, 9)
      w.box(s * (W - 6), H * 0.55, (i + 0.5) * P, 14, 2, P)
      w.spots.push([s * (W - 9), H * 0.55 + 1, (i + 0.4) * P])
    }
    w.box(0, H + 40, 0, W * 2 + 60, 20, P * 14)
    for (let i = -7; i <= 7; i++) {
      const z = i * P, n = 10, a = k => -W + 2 * W * k / n
      w.beam([-W, H, z], [W, H, z], 2.4); w.beam([-W, H + 26, z], [W, H + 26, z], 2.4)
      for (let k = 0; k < n; k++) { w.beam([a(k), H + (k % 2 ? 26 : 0), z], [a(k + 1), H + (k % 2 ? 0 : 26), z], 1.5); w.beam([a(k), H, z], [a(k), H + 26, z], 1) }
    }
    const cz = r.range(-2.5, 2.5) * P
    for (const s of [-1, 1]) girder(w, [-W + 4, H * 0.8, cz + s * 12], [W - 4, H * 0.8, cz + s * 12], 6, 10)
    w.box(W * 0.2, H * 0.8 + 9, cz, 24, 8, 34)
    for (const s of [-1, 1]) w.tube([W * 0.2 + s * 4, H * 0.8, cz], [W * 0.2 + s * 4, H * 0.36, cz], 0.3, WIRE + 0.3)
    w.box(W * 0.2, H * 0.34, cz, 15, 10, 8)
    return done(w, seed, { fog: 520, core: [[-W + 8, 0, -P * 4], [W - 8, H * 0.7, P * 4]], axes: [[0, 0, 1]] })
  },

  // racks
  racks(seed) {
    const w = new World(seed), r = new Rng(seed, 3), cw = r.range(9, 15), ch = r.range(16, 30), aisle = r.range(34, 58), D = r.range(16, 26), rows = r.int(9, 14), P = aisle + D * 2, y0 = -Math.floor(rows / 2) * ch, m = Math.round(340 / cw), round = r.chance(0.5)
    w.stone = false
    for (let i = -2; i <= 2; i++) {
      const x = i * P
      w.box(x, y0 + rows * ch / 2, 0, 5, rows * ch, 700)
      for (let l = 0; l <= rows; l++) w.box(x, y0 + l * ch, 0, D * 2, 1.6, 700)
      for (let z = -m / 2; z <= m / 2; z += 4) for (const s of [-1, 1]) w.box(x + s * D, y0 + rows * ch / 2, z * cw * 2 + cw, 1.8, rows * ch, 1.8)
      for (const s of [-1, 1]) for (let l = 0; l < rows; l++) for (let q = -Math.floor(m / 2); q < m / 2; q++) {
        const k = new Rng(seed, 53, i, s, l, q), z = q * cw * 2 + cw, y = y0 + l * ch
        if (Math.abs(i) > 1 && s === Math.sign(i)) continue
        for (const h of [-0.5, 0.5]) {
          const zz = z + h * cw
          if (k.chance(0.03 + 0.12 * w.wear)) continue
          const out = k.chance(0.04 * w.wear * 2) ? 6 : 0, a = x + s * (3 + out), b = x + s * (D - 2 + out)
          if (round) { w.tube([a, y + ch * 0.45, zz], [b, y + ch * 0.45, zz], cw * 0.42); w.tube([b, y + ch * 0.45, zz], [b + s * 1.2, y + ch * 0.45, zz], cw * 0.24) }
          else { w.box((a + b) / 2, y + ch * 0.45, zz, Math.abs(b - a), ch * 0.8, cw * 0.84); w.box(b + s * 0.4, y + ch * 0.62, zz, 0.9, ch * 0.16, cw * 0.5, BLACK); w.box(b + s * 0.5, y + ch * 0.25, zz, 1.4, ch * 0.05, cw * 0.6) }
        }
      }
      for (let l = 1; l < rows; l += r.int(2, 3)) for (const s of [-1, 1]) {
        w.box(x + s * (D + 3), y0 + l * ch, 0, 6, 0.9, 690)
        for (let z = -320; z <= 320; z += 40) { w.beam([x + s * D, y0 + l * ch - 5, z], [x + s * (D + 5), y0 + l * ch - 0.4, z], 0.6); w.spots.push([x + s * (D + 4), y0 + l * ch + 0.45, z + 11]) }
        if (i < 2 && s > 0) for (let q = 0; q < 2; q++) { const z = r.range(-240, 240); deck(w, [x + D + 4, y0 + l * ch + 0.45, z], [x + P - D - 4, y0 + l * ch + 0.45, z], 4.5, r) }
      }
    }
    const ax = P / 2, az = r.range(-140, 140), ay = y0 + r.range(0.35, 0.7) * rows * ch
    for (const s of [-1, 1]) w.beam([ax, y0 - 60, az + s * 9], [ax, y0 + rows * ch + 40, az + s * 9], 3)
    w.box(ax, ay, az, aisle * 0.55, 3, 22); w.box(ax, ay + 9, az - 7, aisle * 0.4, 15, 6)
    w.spots.push([ax + 4, ay + 1.5, az + 3])
    w.marks.push([ax, ay, az], [ax, 0, -240], [-ax, 0, 240])
    return done(w, seed, { fog: 300, core: [[-P, y0 + ch, -270], [P, y0 + rows * ch, 270]], wires: 60 })
  }
}

const shafts = {
  well(seed) {
    const w = new World(seed), r = new Rng(seed, 2), R = r.range(52, 96), n = Math.round(R / 3.6), wide = r.range(8, 14), turn = r.pick([-1, 1]), drop = r.range(38, 70)
    w.stone = World.stone ?? r.chance(0.6)
    const fw = 2 * R * Math.tan(Math.PI / n)
    for (let i = 0; i < n; i++) for (let l = -8; l < 3; l++) {
      const a = i / n * 6.283, k = new Rng(seed, 54, i, l), out = k.pick([0, 0, 0, 5, -3])
      block(w, add(mul(lay2(a), R + out + 25), [0, l * 58, 0]), a + Math.PI, fw * 1.12, 58, 50, k, { sides: 'f', min: 5, bias: k.pick([-0.12, 0.02, 0.14]), pipes: l > -6 ? 1 : 0, lift: 2.5 })
    }
    const seg = 28, at = i => { const a = turn * i / seg * 6.283; return add(mul(lay2(a), R - wide / 2 - 1), [0, 60 - drop * i / seg, 0]) }
    for (let i = 0; i < seg * Math.floor(400 / drop); i++) {
      const p = at(i), q = at(i + 1), d = norm([p[0], 0, p[2]])
      if (w.wear > 0.3 && new Rng(seed, 55, i).chance(0.09 * w.wear)) continue
      w.beam(p, q, wide, 1.6)
      w.beam(add(p, d, -wide * 0.4), add(add(p, d, wide * 0.6), [0, -wide * 0.8, 0]), 1.5)
      w.spots.push(add(p, [0, 1, 0]))
    }
    if (r.chance(0.55)) {
      const q = R * r.range(0.16, 0.3)
      silo(w, [0, -470, 0], q, 640, r, { arc: Math.PI, min: 5, bias: 0.1 })
      for (let y = 30; y > -320; y -= r.range(40, 90)) { const d = lay2(r.range(0, 6.28)); deck(w, add(mul(d, q - 2), [0, y, 0]), add(mul(d, R + 2), [0, y, 0]), r.range(6, 10), r) }
    } else for (let k = 0; k < 7; k++) { const d = lay2(r.range(0, 6.28)), y = 30 - k * 48; bridge(w, add(mul(d, -R - 10), [0, y, 0]), add(mul(d, R + 10), [0, y, 0]), r) }
    for (let k = 0; k < 5; k++) { const d = lay2(r.range(0, 6.28), R * r.range(0.35, 0.6)); w.cable(add(d, [0, 150, 0]), add(d, [0, -460, 0]), 0, r.range(0.12, 0.35), { n: 4, hang: true }) }
    w.marks.push([0, -160, 0], [0, -60, 0], [R * 0.8, -100, 0])
    return done(w, seed, { fog: 300, core: [[-R, -230, -R], [R, 60, R]], axes: [[0, 1, 0], [0, 0, 1]], wires: 60 })
  }
}

// shuffled
function deal(seed, n, salt) {
  const r = new Rng(Math.floor(seed / n), salt), cards = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = r.int(0, i); [cards[i], cards[j]] = [cards[j], cards[i]] }
  return cards[((seed % n) + n) % n]
}

// null
const FORMS = { canyon: [canyons, 1], gate: [gates, 1], hall: [halls, 1], shaft: [shafts, 1] }
function formOf(kind, seed) {
  const [set, own] = FORMS[kind], names = Object.keys(set)
  if (World.form !== undefined && World.form !== null) return set[World.form] || null
  const i = deal(seed, names.length + own, 84)
  return set[names[i]] || null
}
