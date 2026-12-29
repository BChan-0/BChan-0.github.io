const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]

class Heap {
  constructor() { this.a = [] }
  push(k, v) {
    const a = this.a
    let i = a.push([k, v]) - 1
    while (i && a[(i - 1) >> 1][0] > a[i][0]) {
      const p = (i - 1) >> 1
      ;[a[p], a[i]] = [a[i], a[p]]
      i = p
    }
  }
  pop() {
    const a = this.a, top = a[0], end = a.pop()
    if (a.length) {
      a[0] = end
      for (let i = 0; ;) {
        let c = 2 * i + 1
        if (c >= a.length) break
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++
        if (a[c][0] >= a[i][0]) break
        ;[a[c], a[i]] = [a[i], a[c]]
        i = c
      }
    }
    return top
  }
}

function route(rel, from, to) {
  const { nx, ny, top, used } = rel
  const cost = new Float32Array(nx * ny * 4).fill(Infinity), back = new Int32Array(nx * ny * 4).fill(-1), heap = new Heap()
  const start = from[1] * nx + from[0], goal = to[1] * nx + to[0]
  if (start === goal || used[start] || used[goal]) return null
  for (let d = 0; d < 4; d++) heap.push(cost[start * 4 + d] = 0, start * 4 + d)
  while (heap.a.length) {
    const [k, s] = heap.pop(), c = s >> 2, d = s & 3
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
        heap.push(next, t * 4 + e)
      }
    }
  }
  return null
}

function lay(f, path, rad) {
  const { nx, s, top, used } = f.relief
  const pos = c => [(c % nx + 0.5) * s, (Math.floor(c / nx) + 0.5) * s]
  const high = path.map((_, i) => Math.max(...path.slice(Math.max(0, i - 1), i + 2).map(c => top[c])))
  const pts = []
  const push = p => {
    const n = pts.length, a = pts[n - 2], b = pts[n - 1]
    if (b && len(sub(p, b)) < 1e-3) return
    if (a && len(cross(sub(b, a), sub(p, b))) < 1e-3 && dot(sub(b, a), sub(p, b)) > 0) pts.pop()
    pts.push(p)
  }
  let z = high[0] + rad + 0.35
  push([...pos(path[0]), top[path[0]] - 0.2])
  path.forEach((c, i) => {
    const p = pos(c), want = high[i] + rad + 0.35
    push([...p, z])
    if (want > z + 0.05 || want < z - 1.4) push([...p, z = want])
    used[c] = 1
  })
  const end = path[path.length - 1]
  push([...pos(end), top[end] - 0.2])
  f.world.run(pts.map(p => f.at(...p)), rad)
  return { pts, a: [...pos(path[0]), top[path[0]]], b: [...pos(end), top[end]] }
}

function fitting(f, [a, b, c], rad, r) {
  const k = r.weighted([['flange', 3], ['box', 2], ['ball', 1.2]])
  if (k === 'flange') f.tube([a, b, c - 0.1], [a, b, c + 0.3], rad * 1.8)
  if (k === 'box') f.box(a - rad * 2, b - rad * 2.4, c, rad * 4, rad * 4.8, rad * 2 + 0.25)
  if (k === 'ball') f.shape('ball', a - rad * 2, b - rad * 2, c - rad * 1.4, rad * 4, rad * 4, rad * 4)
}

function brackets(f, pts, rad) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = len(sub(b, a))
    if (l < 5 || Math.abs(a[2] - b[2]) > 0.1) continue
    for (let d = 2.5; d < l - 1; d += 5.5) {
      const [x, y, z] = mix(a, b, d / l), w = rad * 2 + 0.3
      const flat = Math.abs(a[1] - b[1]) < 0.1
      f.world.put('cube', mul(f.u, flat ? 0.3 : w), mul(f.v, flat ? w : 0.3), mul(f.n, rad * 2 + 0.6), f.at(x, y, z - 0.15))
    }
  }
}

function plumb(f, w, h, r, tries) {
  const rel = f.relief, { nx, ny, s } = rel
  // pipes go from one fitting to another, in banks. With nothing to connect there is no pipe
  if (nx < 6 || ny < 6 || rel.ports.length < 2) return
  const cell = ([a, b]) => [Math.min(nx - 1, Math.max(0, Math.floor(a / s))), Math.min(ny - 1, Math.max(0, Math.floor(b / s)))]
  for (let i = 0; i < tries; i++) {
    const p = r.pick(rel.ports), q = r.pick(rel.ports)
    const a = cell(p), b = cell(q), n = r.weighted([[2, 3], [3, 2], [5, 1.4]])
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 6) continue
    const rad = Math.min(s * 0.42, r.pick([0.16, 0.24, 0.24, 0.42, 0.5]))
    for (let k = 0; k < n; k++) {
      const path = a[0] + k < nx && b[0] + k < nx && route(rel, [a[0] + k, a[1]], [b[0] + k, b[1]])
      if (!path) continue
      const line = lay(f, path, rad)
      brackets(f, line.pts, rad)
      fitting(f, line.a, rad, r)
      fitting(f, line.b, rad, r)
    }
  }
}
