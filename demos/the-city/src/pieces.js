// stair, a up to b
function flight(world, a, b, w, { under = 'piers', foot = -700, to, reach = 0, broad = false } = {}) {
  const d = sub(b, a), run = Math.hypot(d[0], d[2]), u = norm([d[0], 0, d[2]]), side = [u[2], 0, -u[0]], M = world.man
  if (!broad) w = Math.min(w, (4 + w * 0.09) * M)
  const n = Math.max(2, Math.round(d[1] / (0.19 * M))), h = d[1] / n, tread = run / n
  // one seed per flight
  const cubes = world.parts.cube, hand = hash(...a.map(v => v * 50)) % 97
  for (let i = 0; i < n; i++) {
    world.put('cube', mul(side, w), [0, h * 2, 0], mul(u, tread * 1.02), add(add(a, u, (i + 0.5) * tread), [0, i * h, 0]), STEP)
    cubes[cubes.length - 1] = hand
  }
  // slab
  const every = Math.max(30, Math.min(140, run / 5)), L = len(d), t = broad ? 0.8 : Math.max(0.7, Math.min(2.6, (under === 'none' ? L : every) / 28)), fall = t / 2 * L / run
  world.beam(add(a, [0, -fall, 0]), add(b, [0, -fall, 0]), w * 0.96, t)
  // footing
  const felt = world.solids[world.solids.length - 1]
  felt.o = add(felt.o, [0, h * 0.75, 0])
  const kerb = 0.32 * M
  for (const s of [-1, 1]) world.beam(add(add(a, side, s * (w / 2 + kerb / 2)), [0, h + 0.2 * M - fall, 0]), add(add(b, side, s * (w / 2 + kerb / 2)), [0, h + 0.2 * M - fall, 0]), kerb, t)
  for (let k = 1; k < 14; k++) {
    const i = Math.min(n - 1, Math.round(n * k / 14)), p = add(add(a, u, (i + 0.5) * tread), [0, (i + 1) * h, 0])
    p.way = Math.atan2(u[0], -u[2])
    p.slope = h / tread
    p.flight = [a, b]
    world.spots.push(p)
  }
  if (under !== 'none' && !broad) for (let x = every / 2; x < run; x += every) {
    const p = add(add(a, u, x), [0, d[1] * x / run - fall * 1.8, 0])
    if (under === 'piers') world.put('cube', mul(side, w * 0.8), [0, p[1] - foot, 0], mul(u, every * 0.1), [p[0], (p[1] + foot) / 2, p[2]])
    else {
      const L = reach + w / 2, c = add(p, to, (reach - w / 2) / 2)
      world.put('cube', mul(to, L), [0, 1.6, 0], mul(u, 1.4), add(c, [0, -0.8, 0]))
      world.beam(add(add(p, to, -w * 0.3), [0, -1.6, 0]), add(add(p, to, reach), [0, -1.6 - L * 0.7, 0]), 0.9)
    }
  }
  world.marks.push(mix(a, b, 0.5))
  return { u, side }
}

// door
function door(world, p, u, n) {
  const M = world.man, W = 1.2 * M, H = 2.25 * M, put = (a, b, c, w, h, d, mat) => world.put('cube', mul(u, w), [0, h, 0], mul(n, d), add(add(add(p, u, a), [0, b, 0]), n, c), mat)
  put(0, H / 2, 0.05, W, H, 0.1, BLACK)
  for (const s of [-1, 1]) put(s * (W + 0.3 * M) / 2, H / 2, 0.15, 0.3 * M, H, 0.3)
  put(0, H + 0.2 * M, 0.3, W + 1.2 * M, 0.4 * M, 0.6)
  put(0, H + 0.75 * M, 0.2, 0.8 * M, 0.3 * M, 0.2, SPOT)
}

// n pipes
function bank(world, a, b, n, rad, across, gap = rad * 2.7) {
  for (let i = 0; i < n; i++) { const o = mul(across, (i - (n - 1) / 2) * gap); world.tube(add(a, o), add(b, o), rad) }
}

// slab with rift
function riven(f, W, H, D, cut, r, pitch = 5) {
  const world = f.world
  for (let v = 0; v < H - 0.01; v += pitch) {
    const h = Math.min(pitch, H - v)
    let [c, hw] = cut(v + h / 2)
    if (hw <= 0.2 || c + hw < 0 || c - hw > W) { f.box(0, v, -D, W, h, D); continue }
    const lo = Math.max(0, c - hw * r.range(0.75, 1.25)), hi = Math.min(W, c + hw * r.range(0.75, 1.25))
    if (lo > 0.4) f.box(0, v, -D, lo, h, D)
    if (W - hi > 0.4) f.box(hi, v, -D, W - hi, h, D)
    for (const [from, way] of [[lo, 1], [hi, -1]]) {
      if (!r.chance(0.8)) continue
      const reach = (hi - lo) * r.range(0.1, 0.48), back = D * r.range(0.15, 0.6)
      f.box(way > 0 ? from : from - reach, v + h - 0.7, -D + 1, reach, 0.7, D - back)
      if (r.chance(0.6)) for (let k = 0, n = r.int(1, 3); k < n; k++) {
        const x = from + way * reach, z = -back - r.range(1, D * 0.3)
        world.tube(f.at(x, v + h - 0.4, z), f.at(x + way * r.range(0.2, 1.4), v + h - r.range(1.5, 4), z), 0.07, WIRE + r.range(0.01, 0.98))
      }
    }
    if (r.chance(0.3) && hi - lo > 3) f.box(lo + (hi - lo) * r.range(0.25, 0.75), v, -D + 1, 0.6, h, D * r.range(0.3, 0.6))
  }
}

// rift path
function rift(r, from, to, v0, v1, wide) {
  const knots = Array.from({ length: 14 }, (_, i) => r.range(-1, 1) * (i % 13 ? 1 : 0))
  return v => {
    const t = (v - v0) / (v1 - v0)
    if (t <= 0 || t >= 1) return [0, 0]
    const k = t * 13, i = Math.floor(k), wob = knots[i] + (knots[i + 1] - knots[i]) * (k - i)
    return [from + (to - from) * t + wob * wide * 2.2, wide * Math.sin(t * Math.PI) ** 0.6 * (0.6 + 0.5 * Math.abs(knots[(i + 5) % 14]))]
  }
}

// floors behind missing plate
function hollow(f, W, H, D, r, pitch = 5) {
  const world = f.world, bay = 12
  f.box(0, 0, -D - 1, W, H, 1, BLACK)
  for (let v = pitch, i = 1; v < H - 0.5; v += pitch, i++) {
    const deck = i % 12 === 0, t = deck ? 2.4 : 0.7
    for (let x = 0; x < W - 1;) {
      const L = Math.min(W - x, r.range(bay, bay * 4)), back = deck ? r.range(1, 5) : r.range(3, D * 0.7)
      f.box(x, v - t, -D, L, t, D - back)
      if (!deck) for (let c = x + bay / 2; c < x + L; c += bay) if (r.chance(0.7)) f.box(c - 0.4, v - pitch, -back - 2, 0.8, pitch - t, 0.8)
      if (r.chance(0.5)) world.tube(f.at(x + r.range(0, L), v - t, -back), f.at(x + r.range(0, L), v - t - r.range(1, 3.5), -back + r.range(0, 1.2)), 0.07, WIRE + r.range(0.01, 0.98))
      x += L + (r.chance(0.25) ? r.range(2, bay) : 0)
    }
  }
  for (let x = r.range(4, bay * 2); x < W - 2; x += bay * r.int(1, 3)) f.box(x, 0, -D, 0.8, H, D * r.range(0.35, 0.7))
}

/* ---- Machines ---- */

// box girder
function girder(world, a, b, wide, deep) {
  const L = len(sub(b, a)), d = norm(sub(b, a)), n = Math.max(2, Math.round(L / (Math.max(wide, deep) * 1.7)))
  world.beam(a, b, wide, deep)
  for (let i = 0; i <= n; i++) world.beam(add(a, d, L * i / n - deep * 0.035), add(a, d, L * i / n + deep * 0.035), wide * 1.06, deep * 1.06)
}

// hydraulic ram
function ram(world, a, b, rad) {
  const L = len(sub(b, a)), d = norm(sub(b, a))
  world.tube(a, add(a, d, L * 0.56), rad)
  world.tube(add(a, d, L * 0.56 - rad * 0.3), add(a, d, L * 0.56 + rad * 0.3), rad * 1.25)
  world.tube(add(a, d, L * 0.5), b, rad * 0.5)
  for (const p of [a, b]) world.beam(add(p, d, -rad * 1.1), add(p, d, rad * 1.1), rad * 2.4, rad * 1.5)
}

// ladder, platform, cab
function fittings(world, p, up, out, across, h, r) {
  const M = world.man, half = 0.3 * M, at = (a, b, c) => add(add(add(p, across, a), up, b), out, c)
  for (const s of [-half, half]) world.beam(at(s, 0, 0.3), at(s, h, 0.3), 0.07)
  for (let y = 0.3 * M; y < h; y += 0.3 * M) world.beam(at(-half, y, 0.3), at(half, y, 0.3), 0.045)
  world.put('cube', mul(across, 7 * M), mul(up, 0.2), mul(out, 2.4 * M), at(0, h, 1.2 * M))
  world.put('cube', mul(across, 3 * M), mul(up, 2.6 * M), mul(out, 1.9 * M), at(1.6 * M, h + 1.4 * M, M))
  world.put('cube', mul(across, 1.6 * M), mul(up, 0.9 * M), mul(out, 0.1), at(1.6 * M, h + 1.7 * M, 1.98 * M), SPOT)
}

// leg, pad
function footing(world, p, R, r, top) {
  const [x, y, z] = p
  world.box(x, y + R * 0.2, z, R * 4.4, R * 0.4, R * 4.4)
  world.box(x, y + R * 0.6, z, R * 3, R * 0.4, R * 3)
  for (const s of [-1, 1]) world.box(x + s * R * 1.15, y + R * 1.5, z, R * 0.3, R * 1.6, R * 1.5)
  world.tube([x - R * 1.5, y + R * 1.7, z], [x + R * 1.5, y + R * 1.7, z], R * 0.28)
  girder(world, [x, y + R * 1.2, z], [x, top, z], R * 2, R * 2)
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) ram(world, [x + sx * R * 1.75, y + R * 0.9, z + sz * R * 1.75], [x + sx * R * 1.05, y + R * 5.5, z + sz * R * 1.05], R * 0.2)
  fittings(world, [x, y + R * 0.8, z + R], [0, 1, 0], [0, 0, 1], [1, 0, 0], R * 4, r)
  world.defer(() => { for (let i = 0; i < 4; i++) world.cable([x + r.range(-0.6, 0.6) * R, y + R * r.range(5, 8), z - R], [x + r.range(-1.4, 1.4) * R, y + R * 0.85, z - R * r.range(1.3, 2)], R * 1.2, 0.18, { fit: false, strays: 0 }) })
  world.marks.push([x, y + R * 4, z])
}

// gantry
function gantry(world, p, q, R, r, { high = R * 11, top = 3000 } = {}) {
  footing(world, p, R, r, top)
  footing(world, q, R, r, top)
  const d = norm(sub(q, p)), a = add(add(p, d, -1500), [0, high, 0]), b = add(add(q, d, 1500), [0, high, 0])
  girder(world, a, b, R * 1.6, R * 2.6)
  const t = add(mix(p, q, r.range(0.3, 0.7)), [0, high - R * 1.3, 0]), side = [d[2], 0, -d[0]], drop = high - R * r.range(2.4, 5)
  world.put('cube', mul(d, R * 3), [0, R * 0.9, 0], mul(side, R * 2.4), add(t, [0, -R * 0.45, 0]))
  for (const i of [-1, 1]) for (const j of [-1, 1]) world.tube(add(add(t, d, i * R * 0.9), side, j * R * 0.7), add(add(add(t, d, i * R * 0.9), side, j * R * 0.7), [0, -drop + R * 1.5, 0]), 0.22, WIRE + r.range(0.01, 0.98))
  const hook = add(t, [0, -drop + R * 0.7, 0])
  world.put('cube', mul(d, R * 2.6), [0, R * 1.4, 0], mul(side, R * 2), hook)
  for (const i of [-1, 1]) world.tube(add(add(hook, d, i * R * 0.9), side, -R * 1.1), add(add(hook, d, i * R * 0.9), side, R * 1.1), R * 0.5)
  for (let k = -2; k <= 2; k++) world.put('cube', mul(d, 0.5), [0, 0.3, 0], mul(side, 0.1), add(add(add(hook, d, k * R * 0.4), [0, -R * 0.4, 0]), side, R * 1.01), SPOT)
  world.marks.push(hook)
  world.focus = hook
}

// going through a wall
function boom(f, W, H, D, R, r) {
  const world = f.world
  f.box(-W / 2, -H / 2, -D - 1, W, H, 1, BLACK)
  f.box(-W * 1.5, -H, -D, W * 3, H * 2, D * 0.35)
  for (let v = -H / 2 + R; v < H / 2; v += R * 2.2) f.box(-W * 1.5, v, -D * 0.65, W * 3, R * 0.3, R * 0.25)
  for (let x = -W / 2 + 2; x < W / 2 - 2; x += R * 0.9) {
    f.box(x, -H * 0.12, -D * 0.65, R * 0.4, R * 0.7, 0.2, BLACK)
    f.box(x + R * 0.1, -H * 0.12 + R * 0.45, -D * 0.65 + 0.2, R * 0.2, R * 0.12, 0.1, SPOT)
  }
  const base = [0, -H * 0.3, -D * 0.5]
  f.box(-W * 0.48, base[1] - R * 0.7, -D * 0.64, W * 0.96, R * 0.7, D * 0.5)
  for (const s of [-1, 1]) f.box(s * R * 0.75 - R * 0.14, base[1], base[2] - R * 0.9, R * 0.28, R * 2, R * 1.8)
  world.tube(f.at(-R * 1.1, base[1] + R * 1.2, base[2]), f.at(R * 1.1, base[1] + R * 1.2, base[2]), R * 0.25)
  const root = f.at(0, base[1] + R * 1.2, base[2]), L = R * r.range(10, 15), dip = r.range(0.28, 0.5), lean = r.range(-0.35, 0.35)
  const dir = norm(add(add(mul(f.n, Math.cos(dip)), f.v, -Math.sin(dip)), f.u, lean)), tip = add(root, dir, L)
  girder(world, root, tip, R, R * 1.25)
  for (const s of [-1, 1]) ram(world, f.at(s * R * 0.45, base[1] - R * 0.3, base[2] + R * 1.1), add(add(root, dir, L * 0.36), f.u, s * R * 0.3), R * 0.2)
  const across = norm(cross(dir, [0, 1, 0]))
  world.tube(add(tip, across, -R * 0.7), add(tip, across, R * 0.7), R * 0.55)
  for (let k = -2; k <= 2; k++) world.tube(add(add(tip, across, k * R * 0.26), [0, -R * 0.5, 0]), add(add(tip, across, k * R * 0.26), [0, -1400, 0]), 0.2, WIRE + r.range(0.01, 0.98))
  for (let t = 0.15; t < 0.95; t += 0.1) world.put('cube', mul(across, 0.9), [0, 0.3, 0], mul(dir, 0.3), add(add(root, dir, L * t), [0, -R * 0.7, 0]), SPOT)
  fittings(world, f.at(R * 0.9, base[1] - R * 0.7, base[2] + R * 0.9), f.v, f.n, f.u, R * 1.6, r)
  world.marks.push(mix(root, tip, 0.6))
  world.focus = mix(root, tip, 0.5)
}
