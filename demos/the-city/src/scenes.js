const chance = (r, p, fn) => { if (r.chance(p)) fn() }

function wallChunk(world, side, W, cell, iy, iz, seed, near) {
  const r = new Rng(seed, side, iy, iz), n = [-side, 0, 0]
  let kind = r.weighted([['slab', 6], ['silo', 1.3], ['vault', 1.6], ['batter', 1.1]])
  let set = r.weighted([[0, 4], [r.range(4, 10), 3], [r.range(12, 18), 1], [-r.range(5, 14), 2]])
  // keep the camera's spot clear
  if (iz < 1 && Math.abs(iy) < 3) {
    set = Math.min(set, 0)
    if (kind !== 'vault') kind = 'slab'
  }
  const x = side * (W - set), y = iy * cell, z = -iz * cell, deep = kind === 'vault' ? 16 : 0
  const opts = { min: near ? 6 : 10, pipes: near ? 4 : 0 }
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
  if (kind === 'silo') silo(world, [x, y - 1, z - cell / 2], 17, cell + 2, r, { facing: side > 0 ? -Math.PI / 2 : Math.PI / 2, pipes: near ? 1 : 0 })
  if (kind !== 'vault') facade(new Face(world, [x + (side > 0 ? 0 : -24), y, z], [1, 0, 0], [0, 0, 1]), 24, cell, r, { min: 9, lift: 1.5 })
}

const scenes = {
  canyon(seed) {
    const w = new World(seed), r = new Rng(seed, 1), W = 36, cell = 48
    for (let iz = -1; iz < 22; iz++)
      for (let iy = -4; iy < 6; iy++)
        for (const s of [-1, 1]) wallChunk(w, s, W, cell, iy, iz, seed, iz < 7)
    // the mains go in first and follow the wall, stepping out around whatever sticks out of it;
    // everything that crosses the canyon afterwards has to find a way past them
    for (const [x0, y, rad] of [[25, -13, 1.9], [25, -17.5, 1.9], [29, 58, 2.8]]) {
      const xs = []
      for (let z = 60; z >= -900; z -= 12) {
        let x = x0
        while (x > 2 && [-6, 0, 6].some(dz => w.inside([x, y, z + dz], rad + 0.8))) x -= 2
        xs.push([x, z])
      }
      const pts = [[xs[0][0], y, 60]]
      for (let i = 1; i < xs.length; i++) {
        const [a, za] = xs[i - 1], [b, zb] = xs[i]
        if (a !== b) pts.push([a, y, (za + zb) / 2 + 2], [b, y, (za + zb) / 2 - 2])
      }
      pts.push([xs[xs.length - 1][0], y, -900])
      w.run(pts, rad)
      for (let i = 4; i < xs.length && xs[i][1] > -500; i += 2) {
        const [x, z] = xs[i]
        if (xs[i - 1][0] !== x || xs[i + 1]?.[0] !== x) continue
        let wall = x
        while (wall < 60 && !w.inside([wall, y, z])) wall += 1
        w.tube([x, y, z], [x, y, z - 1.2], rad * 1.2)
        w.box((x + wall) / 2 + 0.5, y - rad - 0.6, z - 0.6, wall - x + 2, 1.2, 1.4)
      }
    }
    for (let i = 0; i < 12; i++) {
      const z = -85 - i * 66 - r.range(0, 30), y = r.range(-90, 110)
      bridge(w, [-W - 10, y, z], [W + 10, y + r.range(-2, 2), z - r.range(-12, 12)], r)
    }
    for (let i = 0; i < 3; i++) {
      const z = -130 - i * 190, y = r.range(-20, 60)
      // the great arches let the mains through their opening, or shift until they do
      for (const dy of [0, 8, -8, 16, -16, 24, -24]) {
        const hulls = [w.hull([0, y + dy, z], [W * 2 + 24, 0, 0], [0, 62, 0], [0, 0, 12], true), w.hull([0, y + dy + 33, z], [W * 2 + 24, 0, 0], [0, 4, 0], [0, 0, 16])]
        if (!w.fits(hulls)) continue
        w.claim(hulls)
        w.shape('arch', 0, y + dy, z, W * 2 + 24, 62, 12)
        w.box(0, y + dy + 33, z, W * 2 + 24, 4, 16)
        break
      }
    }
    bridge(w, [-W - 5, 0, -34], [W + 5, 0, -34], r, 5, true)
    for (let k = 0; k < 7; k++) {
      const z = -30 - r.range(0, 230), y = r.range(-10, 90), dz = r.range(-20, 20)
      for (let i = 0; i < r.int(2, 6); i++) w.string([-W, y + i * 0.7, z], [W, y + dz * 0.4 + i, z + dz], 7 + i * 1.7, r.range(0.08, 0.24))
    }
    w.wires(new Rng(seed, 21), 34, a => a.p[2] > -240 && a.p[2] < 0 && Math.abs(a.p[1] - 10) < 110)
    w.figure(-5, 0, -33, 0.7, Math.PI / 2, 0.35)
    return { world: w, eye: [9, 9, 14], target: [-3, 11, -100], fov: 62, contrast: 0.9, light: [0.3, 0.5, 0.8], fog: 270, shadow: [[0, 10, -150], 260] }
  },

  shaft(seed) {
    const w = new World(seed), r = new Rng(seed, 2), W = 40, cell = 40
    const walls = [[[-W, 0, W], [0, 0, -1], [1, 0, 0]], [[W, 0, W], [0, 0, -1], [-1, 0, 0]], [[-W, 0, -W], [1, 0, 0], [0, 0, 1]], [[-W, 0, W], [1, 0, 0], [0, 0, -1]]]
    walls.forEach(([o, u, n], k) => {
      for (let iy = -16; iy < (k === 3 ? -1 : 1); iy++) for (let iu = 0; iu < 2; iu++) {
        const c = new Rng(seed, k, iy, iu), near = iy > -6, vault = k < 3 && c.chance(0.3)
        const d = k === 3 ? 0 : vault ? 4 : c.pick([0, 0, 3, 6, 10])
        const f = new Face(w, add(add(o, u, iu * cell), [0, iy * cell, 0]), u, n)
        f.box(0, 0, -30, cell, cell, vault ? 18 : 30 + d)
        const opts = { min: near ? 6 : 10, lift: k === 3 ? 0.6 : 3, pipes: near && k !== 3 ? 4 : 0 }
        if (vault) {
          f.shape('arch', 0, 0, -12, cell, cell, 12 + d)
          facade(f.shift(cell * 0.1, 0, -12), cell * 0.8, cell * 0.9, c, { ...opts, bias: 0.1 })
        } else facade(f.shift(0, 0, d), cell, cell, c, opts)
      }
    })
    for (const [x, z, a] of [[-1, -1, Math.PI / 4], [1, -1, -Math.PI / 4]])
      silo(w, [x * 38, -640, z * 38], 15, 680, new Rng(seed, 77, x + 2), { facing: a, arc: 0.8, min: 9 })
    ;[-108, -172, -262, -390].forEach((y, i) => {
      const gap = r.range(0.4, 1.3), from = r.range(0, 6), R = 31 + i * 0.5, o = { from, to: from + 2 * Math.PI - gap }
      w.ring([0, y, 0], R, 7, 1.6, o)
      w.ring([0, y - 2.4, 0], R + 1, 2, 3.4, o)
      w.ring([0, y + 2, 0], R - 3.3, 0.14, 0.14, o)
      for (let k = 0; k < 40; k++) {
        const a = from + (2 * Math.PI - gap) * k / 40, s = Math.sin(a), c = Math.cos(a)
        w.beam([s * (R - 3.3), y, c * (R - 3.3)], [s * (R - 3.3), y + 2, c * (R - 3.3)], 0.12)
        if (k % 4 === 0) w.beam([s * (R - 1), y - 3, c * (R - 1)], [s * (R + 13), y - 14, c * (R + 13)], 1.1)
      }
    })
    for (let i = 0; i < 9; i++) {
      const y = -135 - i * 52 - r.range(0, 20), t = r.range(-24, 24), v = r.range(-14, 14)
      r.chance(0.5) ? bridge(w, [-W, y, t], [W, y, t + v], r) : bridge(w, [t, y, -W], [t + v, y, W], r)
    }
    for (let k = 0; k < 4; k++) {
      const x = r.range(-28, 28), z = r.range(-30, 5)
      for (let i = 0; i < r.int(2, 5); i++) w.cable([x + i * 0.8, 20, z], [x + i * 0.8, -600, z], 0, r.range(0.1, 0.3), { n: 4, hang: true })
    }
    w.wires(new Rng(seed, 22), 30, a => a.p[1] > -190 && a.p[1] < 0)
    w.box(40, 30, 67, 80, 2, 30)
    w.box(6, -15, 26, 5, 1, 28)
    w.figure(6, -14.5, 13.5, 0.6, Math.PI, 0.35)
    return { world: w, eye: [15, 6, 28], target: [-3, -70, -14], fov: 80, light: [0.5, 0.7, 0.5], fog: 150, shadow: [[0, -90, 0], 190] }
  },

  hall(seed) {
    const w = new World(seed), gap = 74
    for (let ix = -5; ix <= 5; ix++) for (let iz = 0; iz < 13; iz++) {
      const r = new Rng(seed, 3, ix, iz), x = (ix + 0.5) * gap, z = -60 - iz * gap, rad = r.range(9, 14)
      w.shape('arch', x + gap / 2, 172, z, gap, 66, 9)
      w.shape('arch', x, 172, z - gap / 2, 9, 66, gap)
      w.put('arch', [0, 0, gap], [0, 66, 0], [9, 0, 0], [x, 172, z - gap / 2])
      if (iz > 0 && r.chance(0.12)) {
        // a column that failed: a stump on the floor, and the rest still hanging from the vault
        const h = r.range(22, 64)
        silo(w, [x, -2, z], rad, h, r, { facing: Math.atan2(-x, 14 - z), arc: 1.2, bias: -0.2, min: 8, quiet: 0.05 })
        ruin(w, x, h - 3, z, rad * 1.7, rad * 1.7, r)
        w.tube([x, h + r.range(40, 70), z], [x, 150, z], rad)
        w.shape('cone', x, 142, z, rad * 3.6, -26, rad * 3.6)
        w.shape('cone', x, 5, z, rad * 3.2, 12, rad * 3.2)
      } else if (r.chance(0.6)) {
        const away = Math.atan2(-x, 14 - z)
        silo(w, [x, -2, z], rad, 131, r, { facing: away, arc: 1.2, bias: -0.2, min: 8, quiet: 0.05, fine: 0.5, pipes: iz < 3 ? 1 : 0 })
        for (let i = 0; i < 3; i++) {
          const a = away + r.range(-1, 1), s = Math.sin(a) * (rad + 0.8), c = Math.cos(a) * (rad + 0.8)
          for (let k = 0; k < r.int(1, 3); k++) w.tube([x + s + k * 1.3 * Math.cos(a), 0, z + c - k * 1.3 * Math.sin(a)], [x + s + k * 1.3 * Math.cos(a), 148, z + c - k * 1.3 * Math.sin(a)], 0.5)
        }
        w.shape('cone', x, 142, z, rad * 3.6, -26, rad * 3.6)
        w.shape('cone', x, 5, z, rad * 3.2, 12, rad * 3.2)
      } else {
        const s = rad * 0.9
        w.box(x, 72, z, s * 2, 150, s * 2)
        facade(new Face(w, [x - s, 0, z + s], [1, 0, 0], [0, 0, 1]), s * 2, 129, r, { min: 8, lift: 2, bias: -0.2, quiet: 0.05, fine: 0.5, pipes: iz < 3 ? 3 : 0 })
        facade(new Face(w, [x - Math.sign(x) * s, 0, z + s], [0, 0, -1], [-Math.sign(x), 0, 0]), s * 2, 129, r, { min: 8, lift: 2, bias: -0.2, quiet: 0.05, fine: 0.5, pipes: iz < 3 ? 3 : 0 })
        w.shape('taper', x, 142, z, rad * 3.4, -24, rad * 3.4)
        w.shape('taper', x, 5, z, rad * 3.2, 14, rad * 3.2)
      }
      w.defer(() => {
        chance(r, 0.3, () => { for (let i = 0; i < 4; i++) w.string([x, 100 + i, z], [x + gap, 90 + i * 2, z], 10 + i * 3, 0.2) })
        chance(r, 0.16, () => bridge(w, [x, 62, z], [x + gap, 62, z], r, 5))
      })
    }
    w.box(-370, 214, -400, 500, 20, 1300)
    w.box(270, 214, -400, 660, 20, 1300)
    w.box(-90, 214, 94, 60, 20, 312)
    w.box(0, -3, -400, 1200, 6, 1300)
    w.flush()
    w.wires(new Rng(seed, 23), 26, a => a.p[2] > -260 && Math.abs(a.p[0]) < 150)
    w.figure(4, 0, -46, 0.7, 0.3, 0.35)
    return { world: w, eye: [0, 2.2, 14], target: [2, 34, -100], fov: 84, light: [-0.35, 0.8, -0.2], fog: 330, shadow: [[0, 60, -190], 330] }
  },

  // a stair with no rail climbs out of nothing to one door in a wall too large to see the end of.
  // The wall is plates the size of city blocks; what detail there is lives in the seams between
  // them, and in the places where plates have come away and the inside shows
  gate(seed) {
    const w = new World(seed), r = new Rng(seed, 4), Z = -200, cw = 72, ch = 60, cols = 9, rows = 15, g = 5
    const x0 = -cols * cw / 2, y0 = 31 - 4 * ch, plate = { min: 14, lift: 2, bias: -0.24, quiet: 0.22 }, seam = { min: 2.5, lift: 1, bias: 0.5, pipes: 2 }
    for (let i = 0; i < 130; i++) w.box(0, i * 0.55 - 40, -i * 1.1 - 10, 30 - i * 0.08, 1.75, 1.12)
    w.box(0, 30.6, -177, 19.6, 1.75, 48)
    for (const z of [-40, -100, -160]) {
      const top = (-z - 10) / 1.1 * 0.55 - 41
      w.box(0, (top - 640) / 2, z, 7, top + 640, 7)
    }
    // where the wall has failed: a patch of plates, grown outward from one
    const gone = new Set(), key = (c, j) => c * 100 + j
    let c = r.chance(0.5) ? r.int(1, 2) : r.int(6, 7), j = r.int(5, 7)
    for (let k = 0; k < 9; k++) {
      gone.add(key(c, j))
      const [dc, dj] = r.pick([[1, 0], [-1, 0], [0, 1], [0, 1], [0, -1]])
      if (c + dc !== 4 && c + dc > 0 && c + dc < cols - 1) c += dc
      j = Math.min(8, Math.max(5, j + dj))
    }
    for (let c = 0; c < cols; c++) for (let j = 0; j < rows; j++) {
      const X = x0 + c * cw, Y = y0 + j * ch, seen = Math.abs(X + cw / 2) < 230 && Y > -160 && Y < 400, door = c === 4 && j === 4
      if (gone.has(key(c, j))) {
        w.box(X + cw / 2, Y + ch / 2, Z - 52, cw, ch, 1, BLACK)
        // floor after floor sheared off at different depths, and the columns that held them
        for (let y = Y + r.range(1, 4); y < Y + ch - 1; y += r.range(3.2, 6.5)) {
          for (let x = X; x < X + cw - 2;) {
            const L = Math.min(X + cw - x, r.range(5, 26)), back = r.range(6, 40)
            if (r.chance(0.8)) w.box(x + L / 2, y, Z - 8 - back - (44 - back) / 2, L, 0.6, 44 - back)
            if (r.chance(0.5)) w.box(x + r.range(0, L), y - 2.5, Z - 8 - back - r.range(1, 4), 0.5, 5, 0.5)
            if (r.chance(0.04)) w.box(x + L / 2, y + 1.2, Z - 49, 1.4, 0.5, 0.3, SPOT)
            x += L + (r.chance(0.3) ? r.range(2, 12) : 0)
          }
        }
        // the plate did not come away clean: shards of it still hang on along the sound edges
        for (const [dc, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (gone.has(key(c + dc, j + dj))) continue
          const n = dc ? 9 : 11, along = dc ? ch : cw
          for (let i = 0; i < n; i++) {
            const t = r.range(1.5, 20) * (r.chance(0.25) ? 1.8 : 1), a = i * along / n, sz = along / n * r.range(0.8, 1.1)
            if (dc) w.box(dc > 0 ? X + cw - t / 2 : X + t / 2, Y + a + sz / 2, Z - 4, t, sz, 8)
            else w.box(X + a + sz / 2, dj > 0 ? Y + ch - t / 2 : Y + t / 2, Z - 4, sz, t, 8)
          }
        }
        continue
      }
      const set = door || (c === 4 && j === 3) ? 0 : r.pick([0, 0, 0, 2, 4, -3])
      w.box(X + cw / 2, Y + ch / 2, Z - 28, cw, ch, 40)
      w.box(X + cw / 2, Y + ch / 2, Z - 4 + set / 2, cw - g, ch - g, 8 + set)
      if (!door) facade(new Face(w, [X + g / 2, Y + g / 2, Z + set], [1, 0, 0], [0, 0, 1]), cw - g, ch - g, r, plate)
      if (!seen) continue
      facade(new Face(w, [X - g / 2, Y, Z - 8], [1, 0, 0], [0, 0, 1]), g, ch, r, seam)
      facade(new Face(w, [X + g / 2, Y - g / 2, Z - 8], [1, 0, 0], [0, 0, 1]), cw - g, g, r, seam)
    }
    // the door, and the only light
    w.box(0, 46, Z + 0.1, 9, 30, 0.2, BLACK)
    for (const s of [-1, 1]) w.box(s * 6.2, 47, Z + 1.5, 3.4, 32, 3)
    w.box(0, 63, Z + 2, 15.8, 4, 4)
    w.box(0, 43, Z + 0.4, 0.9, 22, 0.3, SPOT)
    // buttresses either side run up out of sight and give the eye something to fall along
    for (const s of [-1, 1]) {
      w.box(s * 158, 150, Z + 45, 36, 1200, 90)
      for (let y = -200; y < 420; y += 124) {
        facade(new Face(w, [s * 140, y, Z + 90], [0, 0, -1], [-s, 0, 0]), 90, 124, r, plate)
        facade(new Face(w, [s * 158 - 18, y, Z + 90], [1, 0, 0], [0, 0, 1]), 36, 124, r, plate)
      }
    }
    // masts: service lines strung the whole height of the void
    for (let k = 0; k < 5; k++) {
      const x = r.pick([-1, 1]) * r.range(34, 120), z = r.range(-185, -70), rad = r.range(0.6, 1.5)
      w.tube([x, -640, z], [x, 800, z], rad)
      for (let y = r.range(-60, 0); y < 300; y += r.range(30, 90)) for (let i = 0; i < r.int(1, 4); i++) w.tube([x, y + i * 2.2, z], [x, y + i * 2.2 + 0.9, z], rad * 1.9)
    }
    w.wires(new Rng(seed, 24), 30, a => a.p[2] > -215 && a.p[1] < 220 && a.p[1] > -60)
    w.figure(1, -40 + 13 * 0.55 + 1.15, -24, 0.7, 0.2, 0.35)
    return { world: w, eye: [6, -28, 26], target: [0, 44, -100], fov: 74, light: [-0.55, 0.6, 0.55], fog: 520, shadow: [[0, 80, -120], 330] }
  },

  scroll(seed, at = 0) {
    const w = new World(seed)
    const layers = [[0, 1], [-90, 1.3], [-210, 1.7], [-380, 2.2], [-600, 3]]
    const plan = (l, k, ix) => {
      const r = new Rng(seed, 5, l, ix)
      if (r.chance(l < 2 ? 0.42 : 0.25)) return null
      // most of these do not end anywhere the eye can follow: they run up out of the frame. A few have broken off
      const cut = r.chance(0.3)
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
    // decks the size of districts cross behind everything, level after level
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
    return { world: w, eye: [at, 48, 200], target: [at, 48, 0], ortho: 88, shear: [0.12, -0.16], light: [-0.75, 0.6, 0.4], fog: 330, fogStart: 190, mist: -30, shadow: [[at, 40, -100], 420] }
  }
}
