const modules = {
  ribs(f, w, h, r) {
    const step = r.range(0.8, 2.4), d = r.range(0.4, 1.6), curved = r.chance(0.4)
    for (let x = step / 2; x < w - 0.3; x += step) curved ? f.tube([x, 0, 0], [x, h, 0], step * 0.3) : f.box(x, 0, 0, step * 0.35, h, d)
  },

  louvers(f, w, h, r) {
    const d = r.range(0.8, 2), t = 0.5, step = r.range(0.6, 1.1)
    f.box(0, 0, 0, w, h, 0.05, BLACK)
    frame(f, w, h, t, d)
    for (let y = t + step / 2; y < h - t; y += step) f.shape('wedge', t, y, d * 0.2, w - 2 * t, step * 0.5, d * 0.6)
  },

  windows(f, w, h, r) {
    const sx = r.range(1.2, 3), sy = r.range(1.6, 3.4), ww = sx * r.range(0.3, 0.7), wh = sy * r.range(0.2, 0.6)
    const lit = r.chance(0.25) ? 0.12 : 0
    for (let y = sy * 0.4; y + wh < h; y += sy)
      for (let x = sx * 0.3; x + ww < w; x += sx)
        if (r.chance(0.86)) f.box(x, y, 0, ww, wh, 0.06, r.chance(lit) ? SPOT : BLACK)
  },

  pipes(f, w, h, r) {
    const rad = r.pick([0.25, 0.4, 0.6]) * f.world.man * 0.75, out = rad + 0.5
    for (let x = rad * 2; x < w - rad * 1.5; x += rad * r.pick([2.6, 2.6, 2.6, 4, 9])) {
      const lo = r.range(0.02, 0.2) * h + rad, hi = r.range(0.8, 0.98) * h - rad
      f.mark(x - rad, lo, rad * 2, hi - lo, out + rad)
      f.world.run([[x, lo, -0.2], [x, lo, out], [x, hi, out], [x, hi, -0.2]].map(p => f.at(...p)), rad)
      f.tube([x, lo, 0], [x, lo, 0.3], rad * 1.5)
      f.tube([x, hi, 0], [x, hi, 0.3], rad * 1.5)
    }
    for (let y = 0.3; y < 0.8; y += 0.22) f.box(rad, h * y, 0, w - 2 * rad, 0.35, out)
  },

  ledge(f, w, h, r) {
    const d = r.range(1.6, 4), n = Math.max(1, Math.floor(h / r.range(4, 7)))
    const railed = d < 2.6 && r.chance(0.3)
    for (let i = 0; i < n; i++) {
      const y = (i + 0.1) * h / n
      f.box(0, y, 0, w, 0.45, d)
      if (railed) rail(f, [0, y + 0.45, d - 0.1], [w, y + 0.45, d - 0.1], 1.6 * f.world.man)
      for (let x = 0.4; x < w - 0.4; x += 3.2) f.shape('wedge', x, y - d * 0.7, 0, 0.35, d * 0.7, d * 0.85, CONCRETE, -1)
      f.box(w * r.range(0.1, 0.7), y + 0.45, 0, 1.1 * f.world.man, 2.2 * f.world.man, 0.08, BLACK)
    }
  },

  tank(f, w, h, r) {
    const rad = Math.min(w * 0.42, h * 0.3, 5), x = w / 2, z = rad * 0.7, lo = h * 0.08 + rad, hi = h * 0.92 - rad
    f.tube([x, lo, z], [x, hi, z], rad)
    for (const y of [lo, hi]) f.shape('ball', x - rad, y - rad * 0.8, z - rad, rad * 2, rad * 1.6, rad * 2)
    for (let i = 0; i <= 3; i++) f.tube([x, lo + (hi - lo) * i / 3, z], [x, lo + (hi - lo) * i / 3 + 0.4, z], rad * 1.06)
    f.port(x - rad - 1.5, lo)
    f.port(x + rad + 1.5, hi)
  },

  opening(f, w, h, r) {
    const d = r.range(1, 3), t = Math.min(w, h) * r.range(0.08, 0.2)
    f.box(0, 0, 0, w, h, 0.05, BLACK)
    if (r.chance(0.55) && f.world.stone) f.shape('arch', 0, 0, 0, w, h, d)
    else {
      frame(f, w, h, t, d)
      if (r.chance(0.6)) for (let x = t; x < w - t; x += 1.6) f.tube([x, t, d * 0.4], [x, h - t, d * 0.4], 0.1)
    }
    if (r.chance(0.35)) f.box(w * 0.35, h * 0.1, 0.1, w * 0.3, 0.3, 0.3, SPOT)
    f.port(w / 2, -1)
  },

  porthole(f, w, h, r) {
    const rad = Math.min(w, h) * 0.4, x = w / 2, y = h / 2, d = r.range(0.6, 1.8)
    f.tube([x, y, -0.2], [x, y, d], rad)
    f.tube([x, y, 0], [x, y, d + 0.05], rad * 0.78, BLACK)
    for (let i = -2; i <= 2; i++) f.box(x + i * rad * 0.3 - 0.1, y - rad * 0.7, d, 0.2, rad * 1.4, 0.2)
    f.port(x, y - rad - 1)
  },

  manifold(f, w, h, r) {
    const rad = Math.min(0.5 * f.world.man, h * 0.08, w * 0.08), out = rad + 0.5, y0 = h * r.range(0.15, 0.4), step = rad * r.pick([5, 7, 10])
    f.tube([rad, y0, out], [w - rad, y0, out], rad)
    for (let x = step / 2; x < w - rad; x += step) {
      const top = h * r.range(0.6, 0.95)
      f.tube([x, y0, out], [x, top, out], rad * 0.6)
      f.tube([x, top, out], [x, top, -0.1], rad * 0.6)
      f.box(x - rad, y0 - rad * 1.2, 0, rad * 2, rad * 2.4, out + rad * 0.2)
    }
    f.port(-1, y0)
    f.port(w + 1, y0)
  },

  bay(f, w, h, r) {
    const t = Math.min(w, h) * 0.1, d = r.range(0.8, 1.8), n = Math.max(1, Math.round((w - 2 * t) / r.range(1.2, 2.4))), s = (w - 2 * t) / n
    f.box(0, 0, 0, w, h, 0.05, BLACK)
    frame(f, w, h, t, d)
    for (let i = 0; i < n; i++) f.tube([t + (i + 0.5) * s, t, d * 0.45], [t + (i + 0.5) * s, h - t, d * 0.45], s * 0.36)
    f.box(t, h * 0.5 - 0.2, 0, w - 2 * t, 0.4, d * 0.9)
    f.port(w / 2, -1)
  },

  stairs(f, w, h, r) {
    const M = f.world.man, run = Math.min(w - 1.6 * M, r.range(5, 9) * M), d = 1.4 * M, tread = 0.27 * M, rise = 0.19 * M, k = rise / tread
    if (run < 2) return
    let y = 0, dir = 1
    const railed = r.chance(0.5)
    while (y + run * k < h) {
      const n = Math.floor(run / tread), a = dir > 0 ? 0.8 * M : 0.8 * M + run
      for (let i = 0; i < n; i++) f.box(a + dir * i * tread - (dir < 0 ? tread : 0), y + i * rise, 0.2, tread * 1.05, rise * 0.5, d)
      if (railed) f.beam([a, y + M, d + 0.2], [a + dir * run, y + M + run * k, d + 0.2], 0.06)
      f.beam([a, y, d + 0.2], [a + dir * run, y + run * k, d + 0.2], 0.2 * M)
      y += run * k
      f.box(a + dir * run - 0.8 * M, y - 0.15, 0, 1.6 * M, 0.15, d + 0.4)
      f.box(a + dir * run - 0.5 * M, y, 0, M, 2.1 * M, 0.06, BLACK)
      dir = -dir
    }
  }
}

// glyphs: a few strokes on a grid
function glyph(f, x, y, s, r) {
  const w = s * 0.7, t = s * 0.1, put = (a, b, c, d) => f.world.put('cube', mul(f.u, c), mul(f.v, d), mul(f.n, 0.06), f.at(a + c / 2, b + d / 2, 0.03), BLACK)
  for (let i = 0, n = r.int(3, 6); i < n; i++) {
    const a = r.pick([0, 0, 0.5]), b = r.pick([0.5, 1, 1])
    if (r.chance(0.55)) put(x + a * (w - t), y + r.pick([0, 0.25, 0.5, 0.75, 1]) * (s - t), Math.max(t, (b - a) * w), t)
    else put(x + r.pick([0, 0.5, 1]) * (w - t), y + a * (s - t), t, Math.max(t, (b - a) * s))
  }
}

const quiet = {
  sign(f, w, h, r) {
    const tall = h > w * 1.4, n = r.int(2, 6), long = tall ? h : w, across = tall ? w : h
    const s = Math.min(across * 0.34, long * 0.7 / (n * (tall ? 1.2 : 0.9)), 9)
    if (s < 0.5) return
    const pw = tall ? s * 1.3 : n * s * 0.9 + s * 0.5, ph = tall ? n * s * 1.2 + s * 0.4 : s * 1.6
    const x = (w - pw) * r.range(0.15, 0.85), y = (h - ph) * r.range(0.3, 0.8), d = s * 0.25
    for (const k of [0.15, 0.85]) f.box(x + pw * k - s * 0.06, y + ph * 0.3, 0, s * 0.12, ph * 0.4, d)
    f.box(x, y, d, pw, ph, s * 0.08, PLAIN)
    const g = f.shift(x, y, d + s * 0.08)
    for (let i = 0; i < n; i++) tall ? glyph(g, s * 0.3, ph - s * 0.2 - (i + 1) * s * 1.2 + s * 0.2, s, r) : glyph(g, s * 0.3 + i * s * 0.9, s * 0.3, s, r)
  },
  slit: (f, w, h, r) => f.box(w * r.range(0.2, 0.8), h * 0.15, 0, 0.5, h * r.range(0.3, 0.7), 0.06, BLACK),
  door(f, w, h, r) {
    const x = w * r.range(0.2, 0.7), y = h * r.range(0.1, 0.7)
    const M = f.world.man
    f.box(x, y, 0, 1.2 * M, 2.3 * M, 0.06, BLACK)
    f.box(x - 0.8 * M, y - 0.3 * M, 0, 2.8 * M, 0.3 * M, 1.6 * M)
    if (r.chance(0.3)) rail(f, [x - 0.8 * M, y, 1.5 * M], [x + 2 * M, y, 1.5 * M], 0.9 * M)
  },
  lamp: (f, w, h, r) => f.box(w * r.range(0.2, 0.8), h * r.range(0.2, 0.8), 0, 0.5, 1.6, 0.3, SPOT),
  hole(f, w, h, r) {
    const x = w * r.range(0.25, 0.75), y = h * r.range(0.25, 0.75), rad = Math.min(w, h) * r.range(0.06, 0.16)
    f.tube([x, y, -0.2], [x, y, 0.5], rad * 1.25)
    f.tube([x, y, 0], [x, y, 0.55], rad, BLACK)
    f.port(x, y - rad * 1.25 - 1)
  },
  row(f, w, h, r) {
    const y = h * r.range(0.2, 0.8)
    for (let x = w * 0.1; x < w * 0.9; x += 1.6) f.box(x, y, 0, 0.8, 0.5, 0.06, BLACK)
  }
}

const table = [['ribs', 2], ['louvers', 1.6], ['windows', 1.2], ['pipes', 2.4], ['ledge', 1.4], ['tank', 1.6], ['opening', 1.6], ['porthole', 0.8], ['manifold', 2.4], ['bay', 2], ['stairs', 0.6]]

function frame(f, w, h, t, d) {
  f.box(0, 0, 0, w, t, d)
  f.box(0, h - t, 0, w, t, d)
  f.box(0, t, 0, t, h - 2 * t, d)
  f.box(w - t, t, 0, t, h - 2 * t, d)
}

function rail(f, a, b, gap = 1.6) {
  const n = Math.max(1, Math.round(len(sub(b, a)) / gap)), up = [0, 1.1 * f.world.man, 0]
  f.beam(add(a, up), add(b, up), 0.065)
  f.beam(add(a, up, 0.5), add(b, up, 0.5), 0.04)
  for (let i = 0; i <= n; i++) {
    const p = mix(a, b, i / n)
    f.beam(p, add(p, up), 0.05)
  }
}

function split(f, w, h, r, o) {
  const busy = f.world.density(f.at(w / 2, h / 2, 0)) + o.bias - (f.world.flat ? 0.22 : 0)
  const big = Math.max(w, h), size = o.min * (busy < 0.4 ? 3.4 : busy < 0.62 ? 1.6 : o.fine)
  if (big > size * 1.6 && (big > size * 4 || r.chance(0.86))) {
    const k = r.pick([0.2, 0.25, 0.38, 0.5, 0.62, 0.8])
    const kids = w > h * r.range(0.6, 1.3)
      ? [[0, 0, w * k, h], [w * k, 0, w * (1 - k), h]]
      : [[0, 0, w, h * k], [0, h * k, w, h * (1 - k)]]
    for (const [x, y, a, b] of kids) {
      const d = o.lift && r.chance(0.2 + busy * 0.35) ? r.range(0.3, o.lift) * Math.min(1, big / 30) : 0
      if (d) f.box(x, y, 0, a, b, d)
      split(f.shift(x, y, d), a, b, r, o)
    }
    return
  }
  const g = r.range(0, 0.5), inner = f.shift(g, g, 0), W = w - 2 * g, H = h - 2 * g
  if (W < 1.5 || H < 1.5) return
  if (busy > 0.62 || r.chance((busy - 0.35) * 1.5)) return modules[r.weighted(table)](inner, W, H, r)
  const wear = f.world.wear
  if (wear > 0.3 && !f.world.flat && W > 5 && H > 5 && r.chance(0.15 * wear * (f.world.stone ? 1 : 0.4))) return peel(inner, W, H, r)
  if (r.chance(o.quiet * (f.world.flat ? 0.3 : 1))) quiet[r.weighted([['sign', 5], ['door', 1], ['slit', 1], ['lamp', 0.6], ['hole', 1], ['row', 0.8]])](inner, W, H, r)
}

// fine: smallest pieces. quiet: odds a blank panel gets a door, lamp or slit
function facade(f, w, h, r, { min = 7, lift = 3.5, bias = 0, pipes = 0, fine = 0.75, quiet = 0.3 } = {}) {
  f.relief = new Relief(w, h)
  split(f, w, h, r, { min, lift, bias, fine, quiet })
  if (pipes) plumb(f, w, h, r, pipes)
}

function silo(world, [x, y, z], R, h, r, { facing = 0, arc = 1.4, bias = -0.08, min = 5, pipes = 0, fine, quiet } = {}) {
  world.tube([x, y, z], [x, y + h, z], R)
  for (let b = r.range(2, 8); b < h - 2; b += r.range(5, 26)) {
    const t = r.pick([0.5, 0.8, 2.2])
    world.tube([x, y + b, z], [x, y + b + t, z], R + r.range(0.3, 1.1))
  }
  const n = Math.round(arc * 2 * R / Math.max(6, R * 0.6)), step = arc * 2 / n, w = 2 * R * Math.sin(step / 2)
  for (let i = 0; i < n; i++) {
    const a = facing - arc + (i + 0.5) * step, out = [Math.sin(a), 0, Math.cos(a)], u = [out[2], 0, -out[0]]
    const o = add(add([x, y, z], out, R * 0.985), u, -w / 2)
    facade(new Face(world, o, u, out), w, h, r, { min, lift: 0, bias, pipes, fine, quiet })
  }
}

function dome(world, x, y, z, R, k = 1) {
  world.shape('ball', x, y, z, R * 2, R * 2 * k, R * 2)
  world.tube([x, y, z], [x, y + R * 0.08, z], R * 1.04)
  world.tube([x, y + R * k * 0.9, z], [x, y + R * k * 1.15, z], R * 0.2)
  world.tube([x, y + R * k, z], [x, y + R * k * 1.9, z], R * 0.03)
}

function ruin(world, x, y, z, w, d, r) {
  const n = r.int(5, 9)
  for (let i = 0; i < n; i++) {
    const s = w / n, h = r.range(1, 14) * (r.chance(0.3) ? 1.8 : 1), px = x - w / 2 + (i + 0.5) * s
    world.box(px, y + h / 2, z + r.range(-0.2, 0.2) * d, s * r.range(0.9, 1.15), h, d * r.range(0.4, 0.9))
    if (r.chance(0.5)) world.shape('wedge', px, y + h + 1.5, z, s, 3, d * 0.5, CONCRETE)
    for (let k = 0; k < 3; k++) {
      const a = [px + r.range(-0.4, 0.4) * s, y + h - 1, z + r.range(-0.2, 0.3) * d], b = add(a, [r.range(-1, 1), r.range(3, 6), r.range(-1, 1)])
      world.tube(a, b, 0.09, WIRE)
      world.tube(b, add(b, [r.range(-2.4, 2.4), r.range(-1, 2), r.range(-1, 1)]), 0.09, WIRE)
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = [x + r.range(-0.5, 0.3) * w, y + r.range(-2, 5), z + d * 0.4]
    world.beam(a, add(a, [r.range(3, 9), r.range(-6, 7), r.range(0, 3)]), r.range(2, 4), 0.5)
  }
}

// peeling stone
function peel(f, w, h, r) {
  const s = Math.min(w, h) * r.range(0.25, 0.55), x = w * r.range(0.3, 0.7), y = h * r.range(0.35, 0.7), world = f.world
  for (let i = 0; i < 6; i++) {
    const a = s * r.range(0.3, 0.8), b = s * r.range(0.2, 0.6)
    f.box(x + r.range(-0.4, 0.4) * s - a / 2, y + r.range(-0.3, 0.3) * s - b / 2, 0, a, b, 0.05, BLACK)
  }
  for (let i = 0, k = r.int(2, 5); i < k; i++) {
    const a = s * r.range(0.15, 0.4), b = s * r.range(0.2, 0.6), t = r.range(0.25, 0.9)
    const down = add(mul(f.v, -Math.cos(t)), f.n, Math.sin(t)), hinge = f.at(x + r.range(-0.5, 0.5) * s, y + r.range(-0.3, 0.5) * s, 0.06)
    world.put('cube', mul(f.u, a), mul(down, b), mul(cross(f.u, down), 0.1), add(hinge, down, b / 2))
  }
  world.defer(() => {
    for (let i = 0, k = r.int(2, 4); i < k; i++) {
      const pa = [x + r.range(-0.4, 0.4) * s, y + r.range(-0.2, 0.3) * s], pb = [pa[0] + r.range(-0.5, 0.5) * s, pa[1] + r.range(-0.2, 0.2) * s]
      const p = f.at(...pa, 0.06), q = f.at(...pb, 0.06), d = len(sub(q, p))
      if (d < 0.6) continue
      world.cable(p, q, d * r.range(0.5, 1.4), r.range(0.06, 0.14), { fit: false, strays: 0, via: [f.at(...pa, 0.6), f.at(...pb, 0.6)] })
    }
  })
}

// torn underside. f: v up, origin on the underside
function rupture(f, x, z, s, r) {
  const world = f.world
  for (let i = 0; i < 4; i++) {
    const w = s * r.range(0.35, 1), d = s * r.range(0.25, 0.7)
    f.box(x + r.range(-0.3, 0.3) * s - w / 2, -0.07, z + r.range(-0.25, 0.25) * s - d / 2, w, 0.07, d, BLACK)
  }
  for (let i = 0, n = r.int(4, 9); i < n; i++) {
    const a = f.at(x + r.range(-0.45, 0.45) * s, -0.1, z + r.range(-0.3, 0.3) * s), via = add(a, [0, -0.5, 0])
    const L = r.range(4, 14) * (r.chance(0.3) ? 4 : 1), straight = r.chance(0.6)
    const end = world.reach(via, add(a, straight ? [0, -L, 0] : [r.range(-0.12, 0.12) * L, -L, r.range(-0.12, 0.12) * L]), { hang: true, bed: -0.3 })
    if (!end) continue
    world.cable(a, end[1], 0, r.range(0.06, 0.16), straight ? { fit: false, strays: 0, hang: true, n: 3 } : { fit: false, strays: 0, free: true, via: [via] })
  }
}

function bridge(world, p, q, r, w = r.range(3, 8), keep = false) {
  const t = r.range(0.8, 2.5), picked = r.pick(['truss', 'pipe', 'arch', 'arch', 'plain']), want = world.stone ? (picked === 'plain' ? 'plain' : 'arch') : picked === 'arch' ? 'truss' : picked, h = want === 'truss' ? r.range(4, 8) : 0
  // if blocked: drop the underside, move up or down, or skip
  const plan = (a, b, kind) => {
    const dir = norm(sub(b, a)), L = len(sub(b, a)), f = new Face(world, a, dir, norm(cross(dir, [0, 1, 0])))
    const hulls = [f.hull(0, -t, -w / 2 - 0.3, L, t + 2.4, w + 0.6)]
    if (kind === 'truss') hulls.push(f.hull(0, -t - h - 0.4, -w / 2 - 0.4, L, h + 0.4, w + 0.8))
    if (kind === 'pipe') hulls.push(f.hull(0, -t - 2, -w * 0.3 - 1, L, 2, w * 0.6 + 2))
    if (kind === 'arch') hulls.push(f.hull(0, -t - L * 0.3, -w * 0.4, L, L * 0.3, w * 0.8, true))
    return { f, L, kind, hulls }
  }
  let made = null
  for (const dy of keep ? [0] : [0, 5, -5, 10, -10, 16, -16]) {
    const span = world.reach(add(p, [0, dy, 0]), add(q, [0, dy, 0]), { bed: 1 })
    if (span) made = [want, 'plain'].map(kind => plan(...span, kind)).find(b => world.fits(b.hulls, { inset: 6 }))
    if (made) break
  }
  if (!made && !keep) return
  made ||= plan(...(world.reach(p, q, { bed: 1 }) || [p, q]), 'plain')
  const { f, L, kind } = made
  world.claim(made.hulls)
  f.box(0, -t, -w / 2, L, t, w)
  for (const k of [0.3, 0.45, 0.6, 0.72]) world.spots.push(f.at(L * k, 0, 0))
  for (let x = 2; x < L - 1; x += 7) for (const s of [-1, 1]) world.anchor(f.at(x, -t, s * w / 2), mul(f.n, s), 'edge', f.at(x, -t - 0.3, s * (w / 2 + 0.4)))
  // own rng, leaves the rest of the scene alone
  const rr = new Rng(world.seed, 91, Math.round(p[1] * 7), Math.round(p[2] * 7))
  if ((kind === 'plain' || kind === 'truss') && L > 16 && rr.chance(0.75 * world.wear) && world.wear > 0.3) world.defer(() => rupture(f.shift(0, -t, 0), L * rr.range(0.2, 0.8), rr.range(-0.2, 0.2) * w, Math.min(w * 0.7, 4), rr))
  if (kind === 'truss') {
    const n = Math.round(L / h)
    for (const z of [-w / 2, w / 2]) {
      f.beam([0, -t - h, z], [L, -t - h, z], 0.6)
      for (let i = 0; i < n; i++) {
        const a = i * L / n, b = (i + 1) * L / n
        f.beam([a, -t, z], [a, -t - h, z], 0.4)
        f.beam([a, i % 2 ? -t : -t - h, z], [b, i % 2 ? -t - h : -t, z], 0.35)
      }
    }
  }
  if (kind === 'pipe') for (let q = 0, m = Math.max(3, Math.floor(w * 0.8)); q < m; q++) { const z = ((q + 0.5) / m - 0.5) * w * 0.8; f.tube([0, -t - 0.45, z], [L, -t - 0.45, z], 0.32) }
  if (kind === 'arch') f.shape('arch', 0, -t - L * 0.3, -w * 0.4, L, L * 0.3, w * 0.8)
}

function viaduct(world, x0, x1, y, z, r, foot = -200) {
  const n = Math.max(1, Math.round((x1 - x0) / r.range(15, 22))), s = (x1 - x0) / n, d = 7
  const f = new Face(world, [x0, y, z], [1, 0, 0], [0, 0, 1])
  if (!world.stone) return false
  const deck = [f.hull(0, -1.5 - s * 0.7, -1, x1 - x0, 3.9 + s * 0.7, d + 2)], piers = [f.hull(0, foot - y, 0.4, x1 - x0, y - foot, d - 0.8)]
  if (!world.fits(deck, { inset: 6 }) || !world.fits(piers)) return false
  world.claim([...deck, ...piers])
  f.box(0, -1.5, -1, x1 - x0, 1.5, d + 2)
  for (let i = 0; i < n; i++) f.shape('arch', i * s, -1.5 - s * 0.7, 0, s, s * 0.7, d)
  for (let i = 0; i <= n; i++) f.box(i * s - s * 0.1, foot - y, 0.4, s * 0.2, y - foot - 1.5 - s * 0.7, d - 0.8)
  return true
}
