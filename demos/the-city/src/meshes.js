const tri = (out, ps, ns) => ps.forEach((p, i) => out.push(...p, ...(ns[i] || ns[0])))
const quad = (out, a, b, c, d, ns) => {
  const n = ns.length === 4 ? ns : [ns[0], ns[0], ns[0], ns[0]]
  tri(out, [a, b, c], [n[0], n[1], n[2]])
  tri(out, [a, c, d], [n[0], n[2], n[3]])
}
const flat = (a, b, c) => norm(cross(sub(b, a), sub(c, a)))
const outward = (n, p) => dot(n, p) < 0 ? mul(n, -1) : n

// top face scaled by k
function frustum(k) {
  const out = [], a = 0.5, b = 0.5 * k
  const lo = [[-a, -a, -a], [a, -a, -a], [a, -a, a], [-a, -a, a]], hi = [[-b, a, -b], [b, a, -b], [b, a, b], [-b, a, b]]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(out, lo[i], lo[j], hi[j], hi[i], [outward(flat(lo[i], lo[j], hi[j]), lo[i].map((v, c) => c === 1 ? 0 : v + lo[j][c]))])
  }
  quad(out, ...lo, [[0, -1, 0]])
  quad(out, ...hi, [[0, 1, 0]])
  return out
}

function lathe(k, top = 1) {
  const out = [], tilt = (1 - top) / 2
  for (let i = 0; i < k; i++) {
    const c = j => [Math.cos(j / k * 2 * Math.PI), Math.sin(j / k * 2 * Math.PI)]
    const a = c(i), b = c(i + 1), at = ([x, z], y) => [x * (y > 0 ? top : 1) / 2, y, z * (y > 0 ? top : 1) / 2], n = ([x, z]) => norm([x, tilt, z])
    quad(out, at(a, -0.5), at(b, -0.5), at(b, 0.5), at(a, 0.5), [n(a), n(b), n(b), n(a)])
    for (const y of [-0.5, 0.5]) tri(out, [[0, y, 0], at(a, y), at(b, y)], [[0, y * 2, 0]])
  }
  return out
}

function ballMesh(k) {
  const out = [], at = (i, j) => {
    const a = i / k * 2 * Math.PI, b = (j / (k / 2) - 0.5) * Math.PI
    return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]
  }
  for (let i = 0; i < k; i++) for (let j = 0; j < k / 2; j++) {
    const ps = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
    quad(out, ...ps.map(p => mul(p, 0.5)), ps)
  }
  return out
}

function wedgeMesh() {
  const out = [], h = 0.5, p = (x, y, z) => [x, y, z]
  quad(out, p(-h, -h, h), p(h, -h, h), p(h, h, -h), p(-h, h, -h), [norm([0, 1, 1])])
  quad(out, p(-h, -h, -h), p(h, -h, -h), p(h, h, -h), p(-h, h, -h), [[0, 0, -1]])
  quad(out, p(-h, -h, -h), p(h, -h, -h), p(h, -h, h), p(-h, -h, h), [[0, -1, 0]])
  for (const s of [-1, 1]) tri(out, [p(s * h, -h, -h), p(s * h, -h, h), p(s * h, h, -h)], [[s, 0, 0]])
  return out
}

function archMesh(k) {
  const out = [], h = 0.5, a = 0.4, b = 0.86
  const at = i => [-a * Math.cos(i / k * Math.PI), -h + b * Math.sin(i / k * Math.PI)]
  const n = ([x, y]) => norm([-x / (a * a), -(y + h) / (b * b), 0])
  for (const z of [-h, h]) {
    const N = [[0, 0, z * 2]]
    for (const s of [-1, 1]) quad(out, [s * a, -h, z], [s * h, -h, z], [s * h, h, z], [s * a, h, z], N)
    for (let i = 0; i < k; i++) quad(out, [...at(i), z], [...at(i + 1), z], [at(i + 1)[0], h, z], [at(i)[0], h, z], N)
  }
  for (let i = 0; i < k; i++) {
    const p = at(i), q = at(i + 1)
    quad(out, [...p, -h], [...q, -h], [...q, h], [...p, h], [n(p), n(q), n(q), n(p)])
  }
  for (const s of [-1, 1]) {
    quad(out, [s * h, -h, -h], [s * h, h, -h], [s * h, h, h], [s * h, -h, h], [[s, 0, 0]])
    quad(out, [s * a, -h, -h], [s * h, -h, -h], [s * h, -h, h], [s * a, -h, h], [[0, -1, 0]])
  }
  quad(out, [-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h], [[0, 1, 0]])
  return out
}

const MESHES = {
  cube: () => frustum(1), tube: () => lathe(16), drum: () => lathe(72), ball: () => ballMesh(40),
  cone: () => lathe(28, 0.45), taper: () => frustum(0.55), wedge: wedgeMesh, arch: () => archMesh(28)
}
const ROUND = { tube: 1, drum: 1, ball: 1, cone: 1 }
