// after pipes.js, replaces route()

// noise3()
function hash4(a, b, c, d) {
  let h = 2166136261
  h = Math.imul(h ^ a, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  h = Math.imul(h ^ b, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  h = Math.imul(h ^ c, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  h = Math.imul(h ^ d, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15
  return h >>> 0
}
if (World.fast.noise) noise3 = function (x, y, z, seed) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z)
  let tx = x - fx, ty = y - fy, tz = z - fz
  tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); tz = tz * tz * (3 - 2 * tz)
  let sum = 0
  for (let i = 0; i < 8; i++) {
    const cx = i & 1, cy = i >> 1 & 1, cz = i >> 2
    sum += hash4(seed, fx + cx, fy + cy, fz + cz) / 4294967296 * ((cx ? tx : 1 - tx) * (cy ? ty : 1 - ty) * (cz ? tz : 1 - tz))
  }
  return sum
}

// route() with typed heap
let _hk = new Float64Array(4096), _hv = new Int32Array(4096)
if (World.fast.route) route = function (rel, from, to) {
  const { nx, ny, top, used } = rel
  const start = from[1] * nx + from[0], goal = to[1] * nx + to[0]
  if (start === goal || used[start] || used[goal]) return null
  const cost = new Float32Array(nx * ny * 4).fill(Infinity), back = new Int32Array(nx * ny * 4).fill(-1)
  let hk = _hk, hv = _hv, hn = 0
  const push = (k, v) => {
    if (hn === hk.length) {
      const a = new Float64Array(hn * 2), b = new Int32Array(hn * 2)
      a.set(hk); b.set(hv)
      hk = _hk = a; hv = _hv = b
    }
    let i = hn++
    hk[i] = k; hv[i] = v
    while (i && hk[(i - 1) >> 1] > hk[i]) {
      const p = (i - 1) >> 1, tk = hk[p], tv = hv[p]
      hk[p] = hk[i]; hv[p] = hv[i]; hk[i] = tk; hv[i] = tv
      i = p
    }
  }
  for (let d = 0; d < 4; d++) push(cost[start * 4 + d] = 0, start * 4 + d)
  while (hn) {
    const k = hk[0], s = hv[0]
    hn--
    if (hn) {
      hk[0] = hk[hn]; hv[0] = hv[hn]
      for (let i = 0; ;) {
        let c = 2 * i + 1
        if (c >= hn) break
        if (c + 1 < hn && hk[c + 1] < hk[c]) c++
        if (hk[c] >= hk[i]) break
        const tk = hk[c], tv = hv[c]
        hk[c] = hk[i]; hv[c] = hv[i]; hk[i] = tk; hv[i] = tv
        i = c
      }
    }
    const c = s >> 2, d = s & 3
    if (k > cost[s]) continue
    if (c === goal) {
      const path = []
      for (let i = s; i >= 0; i = back[i]) path.push(i >> 2)
      return path.reverse()
    }
    const x = c % nx, y = (c - x) / nx
    for (let e = 0; e < 4; e++) {
      if ((e + 2) % 4 === d) continue
      const X = x + DIRS[e][0], Y = y + DIRS[e][1], t = Y * nx + X
      if (X < 0 || Y < 0 || X >= nx || Y >= ny || used[t]) continue
      const next = k + 1 + (e === d ? 0 : 7) + Math.abs(top[t] - top[c]) * 2.5 + top[t] * 0.25
      if (next < cost[t * 4 + e]) {
        cost[t * 4 + e] = next
        back[t * 4 + e] = s
        push(next, t * 4 + e)
      }
    }
  }
  return null
}
