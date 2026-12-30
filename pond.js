window.Pond = (() => {
  const PAPER = '#f4efe4';
  const HEX = {
    aqua: '#9fd0cd', deep: '#7db3cb', violet: '#a99ddb', shadow: '#8f95bd',
    pad: '#7ab568', padDark: '#48946a', padLime: '#b5cf6c', padShade: '#2e7360', padRim: '#dde8a4',
    white: '#ffffff', blush: '#f9cfd5', pink: '#ee8ea8', crimson: '#d8436a', yellow: '#f5d24a', stamen: '#f0a628', cream: '#efd596', blue: '#84a9de',
    hi: '#e8472a', shiro: '#fffdf8', rim: '#93a1bd', sumi: '#22242b', gold: '#efb02d', goldHi: '#f7d66f', goldLo: '#c8861c',
    asagi: '#5f80aa', asagiHi: '#a9c0db', head: '#b4c6dc', tad: '#76809f', tadTail: '#a0a8c2',
  };
  const SCHOOL = [ // kind, place across and down, heading in degrees, length in px, depth
    ['kohaku', -0.12, 0.57, -28, 196, 0], ['showa', 0.28, -0.44, 168, 176, 0], ['ogon', 0.44, 0.51, -112, 150, 0],
    ['tancho', -0.46, -0.06, 62, 140, 0.1], ['asagi', 0.18, 0.29, -150, 150, 0.3], ['kohaku', 0.76, -0.48, 100, 112, 0.55],
  ];
  const SWIM = [30, 55], FRIGHT = 260; // px /sec cruising
  const RAFT = 13, LIGHT = [-0.6, -0.8];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const mix = (a, b, t) => a + (b - a) * t;
  const N = 64;
  let table; // rolled when first shown
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
    const a = xi & 63, b = (xi + 1) & 63, c = (yi & 63) * N, d = ((yi + 1) & 63) * N;
    return mix(mix(table[c + a], table[c + b], fx), mix(table[d + a], table[d + b], fx), fy);
  };
  const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2 + 17.3, y * 2 + 31.7) * 0.3 + noise(x * 4 + 47.1, y * 4 + 11.9) * 0.2;

  /* ---- Inks ---- */
  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
  const blend = (a, b, t) => '#' + rgb(a).map((v, k) => Math.round(mix(v, rgb(b)[k], t)).toString(16).padStart(2, '0')).join('');
  const inks = Object.values(HEX), I = Object.fromEntries(Object.keys(HEX).map((k, i) => [k, i]));
  const add = hex => inks.push(hex) - 1;
  I.padLit = add(blend(HEX.pad, HEX.padRim, 0.5));
  I.finGold = add(blend(HEX.goldHi, PAPER, 0.35));
  I.finHead = add(blend(HEX.head, PAPER, 0.35));
  const dark = blend(HEX.padShade, '#22201c', 0.6), pale = blend(HEX.padRim, HEX.white, 0.6);
  const print = [0, 1, 2, 3, 4].map(i => add(blend(dark, HEX.padShade, i / 4))).concat([0, 1, 2, 3, 4].map(i => add(blend(HEX.padLime, pale, i / 4)))); // section pictures, dark to pale
  const leaf = [0.15, 0.45, 0.75].map(t => add(blend(HEX.padDark, HEX.padShade, t)));
  const tone = t => print[t < 0.45 ? Math.round(t / 0.45 * 4) : 5 + Math.round((t - 0.45) / 0.55 * 4)];
  const BLOOM = { // rim, petals, heart
    white: [I.blush, I.white, I.yellow], pink: [I.pink, I.blush, I.yellow], crimson: [I.crimson, I.pink, I.stamen],
    yellow: [I.yellow, I.cream, I.stamen], blue: [I.blue, I.white, I.yellow], violet: [I.violet, I.blush, I.yellow],
  };
  const NODES = ['pink', 'blue', 'violet', 'yellow', 'crimson'], LOOSE = ['white', 'pink', 'white', 'crimson', 'pink'];

  /* ---- Dots ---- */
  let P, cols, rows, S, C; // spacing, grid, sizes, inks
  const put = (k, ink, s, ins, soft = P, halo = 0) => { // layers
    const a = clamp(0.5 + ins / soft, 0, 1), ah = clamp(0.5 + (ins + halo) / soft, 0, 1);
    if (ah <= 0 && a <= 0) return;
    const top = s * smooth(0.12, 0.72, a), below = S[k] * (1 - smooth(0, 0.6, ah));
    if (top >= below) { C[k] = ink; S[k] = top; } else S[k] = below;
  };
  const each = (x, y, r, fn) => {
    const i0 = Math.max(0, (x - r) / P | 0), i1 = Math.min(cols, (x + r) / P + 1 | 0), j0 = Math.max(0, (y - r) / P | 0), j1 = Math.min(rows, (y + r) / P + 1 | 0);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) fn(j * cols + i, (i + 0.5) * P, (j + 0.5) * P, i, j);
  };
  const shade = (k, m) => { if (m > 0) { C[k] = I.shadow; S[k] = mix(S[k], 0.5, m); } };

  /* ---- Pads and blossoms ---- */
  const drawPad = p => each(p.x, p.y, p.R + P * 2.5, (k, px, py) => {
    const dx = px - p.x, dy = py - p.y, r = Math.hypot(dx, dy);
    const cx = Math.cos(p.notch), cy = Math.sin(p.notch), far = clamp(dx * cx + dy * cy, p.R * 0.08, p.R * 1.3);
    const slit = Math.hypot(dx - cx * far, dy - cy * far) - Math.min(P * 0.85, p.R * 0.2) * (0.45 + 0.9 * far / p.R);
    const e = r / p.R, lit = (dx * LIGHT[0] + dy * LIGHT[1]) / (r + 0.01) * smooth(0.5, 1, e);
    put(k, lit > 0.5 ? I.padLit : lit < -0.5 ? I.padDark : p.ink, 0.62 * (0.86 + 0.14 * smooth(0.2, 0.9, e)), Math.min(p.R - r, slit), P, P * 0.5);
  });
  const drawBloom = b => each(b.x, b.y, b.R + P * 2, (k, px, py) => {
    const dx = px - b.x, dy = py - b.y, e = Math.hypot(dx, dy) / b.R;
    const star = Math.abs(Math.cos((Math.atan2(dy, dx) + b.turn) * (b.R < P * 2.6 ? 3 : 4)));
    const gap = e > 0.45 ? 0.55 + 0.45 * smooth(0.1, 0.5, star) : 1; // paper between petals
    put(k, b.inks[e < 0.26 ? 2 : e < 0.6 ? 1 : 0], 0.72 * gap * (e < 0.26 ? 0.85 : 1), b.R * (0.6 + 0.4 * star ** 0.8 - e), P * 0.8, P * 0.35);
  });

  /* ---- Koi ---- */
  const SEG = 16, WIDE = 0.125, NET = -1; // spine pieces
  const BODY = [[0, 0.46], [0.04, 0.70], [0.10, 0.90], [0.18, 0.99], [0.26, 1], [0.42, 0.88], [0.56, 0.64], [0.68, 0.41], [0.78, 0.25], [0.84, 0.18], [1, 0.08]];
  const TAIL = [[0.74, 0.16], [0.83, 0.52], [0.92, 0.98], [1, 1.2]];
  const along = (tab, s) => {
    let i = 1;
    while (i < tab.length - 1 && s > tab[i][0]) i++;
    return mix(tab[i - 1][1], tab[i][1], clamp((s - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]), 0, 1));
  };
  const KIND = { // ink along and across back
    kohaku(s, v, k) {
      const n = noise(s * 6 + k.sa, v * 1.4 + k.sb) - 0.5;
      let m = -1;
      for (const [c, w] of [[0.125, 0.075], [0.36, 0.1], [0.61, 0.075]]) m = Math.max(m, 1 - Math.abs(s - c + n * 0.05) / w);
      return m > 0 && Math.abs(v) < 0.86 + n * 0.5 && s > 0.05 && s < 0.74 ? I.hi : I.shiro;
    },
    tancho: (s, v) => Math.hypot((s - 0.125) / 0.064, v / 0.66) < 1 ? I.hi : I.shiro,
    showa(s, v, k) {
      const n = noise(s * 5 + k.sa, v * 1.2 + k.sb) - 0.5;
      if (Math.sin((s * 3 + v * 0.4 * k.hand + n * 0.5 + k.sa * 0.13) * Math.PI * 2) > 0.36) return I.sumi;
      return noise(s * 4.2 + k.sb + 9, v * 0.9 + 3) > 0.46 ? I.hi : I.shiro;
    },
    ogon: (s, v) => Math.abs(v) < 0.34 ? I.goldHi : Math.abs(v) > 0.82 ? I.goldLo : I.gold,
    asagi: (s, v) => s < 0.2 ? (Math.abs(v) > 0.6 ? I.hi : I.head) : Math.abs(v) > 0.7 ? I.hi : NET,
  };
  const FINS = { ogon: I.finGold, asagi: I.finHead };

  const steer = (k, e, dt) => {
    const dx = (k.x - e.cx) / e.RX, dy = (k.y - e.cy) / e.RY, r = Math.hypot(dx, dy) + 0.001;
    const tx = dy * e.RX, ty = -dx * e.RY, tl = Math.hypot(tx, ty) + 0.001, ox = dx * e.RX, oy = dy * e.RY, ol = Math.hypot(ox, oy) + 0.001;
    const pull = (k.lane - r) * 2.5, [nameX, nameY, base] = e.shore; // in its lane
    const text = smooth(nameX + 80, nameX, k.x) * smooth(nameY + 80, nameY, k.y) * 2; // away from words and edges
    const ax = tx / tl + ox / ol * pull + text + smooth(70, 0, k.x) * 2 - smooth(e.W - 70, e.W, k.x) * 2;
    const ay = ty / tl + oy / ol * pull + text + smooth(50, 0, k.y) * 2 - smooth(base - 60, base + 10, k.y) * 2.5;
    for (const d of e.drops) { // startle
      const fx = k.x - d.x, fy = k.y - d.y, far = Math.hypot(fx, fy);
      if (d.t < 0.2 && far < 260) { k.fear = 1; k.fx = fx / (far + 1); k.fy = fy / (far + 1); }
    }
    const aim = Math.atan2(ay, ax) + (noise(e.time * 0.08 + k.seed, k.seed) - 0.5) * 1.6;
    const want = Math.atan2(mix(Math.sin(aim), k.fy, k.fear), mix(Math.cos(aim), k.fx, k.fear)) - k.th;
    const most = (k.v + 8) / (0.9 * k.L) * (1 + 3 * k.fear) * dt, turn = clamp(Math.atan2(Math.sin(want), Math.cos(want)), -most, most);
    const pace = k.cruise * (0.75 + 0.35 * Math.max(0, Math.sin(e.time * 1.6 + k.seed))) + k.fear * FRIGHT;
    k.th += turn;
    k.v += (pace - k.v) * (1 - Math.exp(-dt * (k.fear > 0.3 ? 6 : 1.5)));
    k.fear *= Math.exp(-dt * 1.1);
    k.x += Math.cos(k.th) * k.v * dt; k.y += Math.sin(k.th) * k.v * dt;
    k.beat += dt * Math.PI * 2 * k.v / (0.6 * k.L);
    k.bend += (clamp(turn / dt * -2.2, -0.9, 0.9) - k.bend) * (1 - Math.exp(-dt * 3));
    k.wag = 0.2 + 0.13 * Math.min(2, k.v / k.cruise);
  };
  const pose = (k, e) => {
    const Z = e.scale, L = k.len = k.L * Z, p = k.spine;
    let x = e.cx + (k.x - e.cx) * Z, y = e.cy + (k.y - e.cy) * Z;
    for (let i = 0; i <= SEG; i++) {
      const s = i / SEG, a = k.th + Math.PI + k.bend * s + k.wag * (0.25 + 1.75 * s * s) * Math.cos(2 * Math.PI * s / 0.95 - k.beat);
      const tx = Math.cos(a), ty = Math.sin(a);
      if (i) { x += tx * L / SEG; y += ty * L / SEG; }
      p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = tx; p[i * 4 + 3] = ty;
    }
    const m = (SEG >> 1) * 4, f = Math.round(0.18 * SEG) * 4, tx = p[f + 2], ty = p[f + 3], half = along(BODY, 0.18) * WIDE * L, long = 0.115 * L;
    k.mx = p[m]; k.my = p[m + 1]; k.reach = L * 0.66 + P * 2;
    k.fins = [-1, 1].map(side => {
      const fx = tx * Math.cos(0.62) - ty * side * Math.sin(0.62), fy = ty * Math.cos(0.62) + tx * side * Math.sin(0.62);
      return { x: p[f] - ty * side * half * 0.75 + fx * long * 0.85, y: p[f + 1] + tx * side * half * 0.75 + fy * long * 0.85, fx, fy, a: long, b: long * 0.42 };
    });
  };
  const hit = { ins: 0, ink: 0, round: 1, fin: false, lit: 0 };
  const sample = (k, px, py) => { // nearest part of a fih
    const p = k.spine, L = k.len;
    let best = 1e9, at = 0, side = 0, over = 0, lx = 0, ly = 0;
    for (let i = 0; i < SEG; i++) {
      const ax = p[i * 4], ay = p[i * 4 + 1], ex = p[i * 4 + 4] - ax, ey = p[i * 4 + 5] - ay, len = ex * ex + ey * ey;
      const raw = ((px - ax) * ex + (py - ay) * ey) / len, u = clamp(raw, 0, 1);
      const qx = ax + ex * u - px, qy = ay + ey * u - py, d = qx * qx + qy * qy;
      if (d < best) { best = d; lx = -qx; ly = -qy; at = (i + u) / SEG; side = ((px - ax) * ey - (py - ay) * ex) / Math.sqrt(len); over = i === SEG - 1 && raw > 1 ? (raw - 1) * Math.sqrt(len) : 0; }
    }
    const dist = Math.sqrt(best), half = along(BODY, at) * WIDE * L, v = clamp(side / half, -1, 1);
    let ins = at > 0.84 ? -1e9 : half - dist, fin = -1e9;
    if (at > 0.74) { // forked tail
      const wide = along(TAIL, at) * WIDE * L, fork = (at - 0.89) / 0.11;
      fin = Math.min(wide - Math.abs(side), over > 0 ? -over : 1e9);
      if (fork > 0 && Math.abs(side) / wide < fork * 0.55) fin = Math.min(fin, Math.abs(side) - fork * 0.55 * wide);
    }
    for (const f of k.fins) {
      const ux = px - f.x, uy = py - f.y;
      fin = Math.max(fin, (1 - Math.hypot((ux * f.fx + uy * f.fy) / f.a, (ux * f.fy - uy * f.fx) / f.b)) * f.b);
    }
    hit.lit = (lx * LIGHT[0] + ly * LIGHT[1]) / (dist + 0.01);
    if (fin > ins && fin > -P) { hit.ins = fin; hit.fin = true; hit.ink = FINS[k.kind] ?? I.shiro; hit.round = 0.62; return true; }
    if (ins <= -P * 1.5) return false;
    hit.ins = ins; hit.fin = false; hit.ink = KIND[k.kind](at, v, k); hit.round = 0.66 + 0.34 * Math.sqrt(1 - v * v * 0.9);
    return true;
  };
  const drawKoi = k => each(k.mx, k.my, k.reach, (c, px, py, i, j) => {
    if (!sample(k, px, py)) return;
    let ink = hit.ink, s = 0.8 * hit.round;
    if (ink === NET) { ink = (i + j) & 1 ? I.asagi : I.asagiHi; if (!((i + j) & 1)) s *= 0.82; } // scales
    else if (ink === I.shiro) {
      if ((1 - smooth(0, P * 1.3, hit.ins)) * smooth(-0.1, 0.7, -hit.lit) > 0.4) ink = I.rim; // white
      if (hit.fin) s = 0.44;
    }
    put(c, ink, s * (1 - 0.35 * k.z), hit.ins, P * (1 + k.z), P * 0.55);
  });

  /* ---- Tadpole ---- */
  const drawTad = (t, Z) => {
    const L = 54 * Z, spine = [[t.x, t.y]];
    for (let i = 1; i <= 10; i++) {
      const s = i / 10, a = t.th + Math.PI - t.bend * s + 0.55 * s * Math.sin(t.beat - s * 4.5), [x, y] = spine[i - 1];
      spine.push([x + Math.cos(a) * L / 10, y + Math.sin(a) * L / 10]);
    }
    const near = (px, py) => { // depth and where along body 
      let best = -1e9, at = 0;
      for (let i = 0; i < 10; i++) {
        const [ax, ay] = spine[i], ex = spine[i + 1][0] - ax, ey = spine[i + 1][1] - ay;
        const u = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1), s = (i + u) / 10;
        const half = mix(1.2, 7.5, (1 - s) ** 1.8 * smooth(-0.12, 0.12, s)) * Z, ins = half - Math.hypot(ax + ex * u - px, ay + ey * u - py);
        if (ins > best) { best = ins; at = s; }
      }
      return [best, at];
    };
    const [mx, my] = spine[5], off = [3 * Z, 5 * Z];
    each(mx + off[0], my + off[1], L * 0.7 + P, (k, px, py) => shade(k, 0.6 * smooth(-4, 5, near(px - off[0], py - off[1])[0])));
    each(mx, my, L * 0.7 + P, (k, px, py) => { const [ins, at] = near(px, py); put(k, at < 0.35 ? I.tad : I.tadTail, mix(0.62, 0.42, at), ins, P, P * 0.3); });
  };

  /* ---- Layout ---- */
  let made = '', seen = '', raft, koi, depth, unit;
  const layout = e => {
    unit = clamp(Math.min(e.W, e.H) / 900, 0.55, 1.2);
    raft = [];
    const add = (u, v, R) => raft.every(p => Math.hypot((p.u - u) * e.RX, (p.v - v) * e.RY) > (p.R + R) * 0.86)
      && raft.push({ u, v, R, notch: Math.random() * 7, ink: [I.pad, I.padDark, I.padLime, I.pad][Math.random() * 4 | 0] });
    for (let n = 0, m = 0; n < 400 && m < RAFT; n++) { // a clump in the middle
      const a = Math.random() * 7, r = Math.abs((Math.random() + Math.random() + Math.random()) / 1.5 - 1) * 0.3;
      if (add(0.03 + r * Math.cos(a) * 0.85, -0.03 + r * Math.sin(a) * 1.25, mix(17, 36, Math.random() ** 1.4) * unit)) m++;
    }
    for (const k of [0, 1]) for (let r = 0.3, m = 0; r < 0.66 && m < 5 - k * 2; r += 0.075, m++) { // trailing
      const a = 3.25 * Math.log(r + 0.1) + k * Math.PI + 0.35;
      add(r * Math.cos(a) + (Math.random() - 0.5) * 0.05, r * Math.sin(a) + (Math.random() - 0.5) * 0.08, mix(26, 13, (r - 0.3) / 0.36) * (k ? 0.8 : 1) * unit);
    }
    raft.slice(0, 5).forEach((p, n) => { p.bloom = { a: Math.random() * 7, R: mix(11, 17, Math.random()) * unit, inks: BLOOM[LOOSE[n]] }; });
    koi = SCHOOL.slice(0, e.W > 832 ? 6 : 3).map(([kind, u, v, deg, L, z], n) => ({
      kind, z, x: e.cx + u * e.RX, y: e.cy + v * e.RY, th: deg * Math.PI / 180, L: L * unit, lane: Math.hypot(u, v),
      cruise: mix(...SWIM, Math.random()), v: SWIM[0], beat: Math.random() * 7, bend: -0.4, wag: 0.33, fear: 0, fx: 0, fy: 0,
      sa: Math.random() * 50, sb: Math.random() * 50, hand: Math.random() < 0.5 ? -1 : 1, seed: n * 7.3, spine: new Float32Array((SEG + 1) * 4),
    })).sort((a, b) => b.z - a.z);
  };

  const paint = (sizes, colours, e) => {
    P = e.gap; cols = e.cols; rows = e.rows; S = sizes; C = colours;
    table ||= Float32Array.from({ length: N * N }, () => Math.random());
    if (made !== (made = e.W + ',' + e.H)) layout(e);
    const Z = e.scale, t = e.time * 0.25;
    const still = seen === (seen = cols + ',' + rows + ',' + Z);
    if (!still && depth?.length !== cols * rows) depth = new Float32Array(cols * rows);
    for (let j = 0, k = 0; j < rows; j++) { // water over sand
      const y = ((j + 0.5) * P - e.cy) / Z + e.cy;
      for (let i = 0; i < cols; i++, k++) {
        const x = ((i + 0.5) * P - e.cx) / Z + e.cx;
        if (!still) depth[k] = fbm(x / 320 + 2, y / 320 + 6);
        const a = noise(x / 58 + t * 0.3, y / 58 + 11 - t * 0.2), b = noise(x / 58 + 37 - t * 0.25, y / 58 + 5 + t * 0.15), deep = depth[k];
        C[k] = deep > 0.68 ? I.violet : deep > 0.54 ? I.deep : I.aqua;
        S[k] = (0.2 + 0.14 * smooth(0.4, 0.7, deep)) * (1 - smooth(0.8, 0.97, Math.max(1 - Math.abs(2 * a - 1), 1 - Math.abs(2 * b - 1))));
      }
    }

    const c = Math.cos(e.rot), s = Math.sin(e.rot), ct = Math.cos(e.tilt), st = Math.sin(e.tilt), pads = [], blooms = [];
    for (const p of raft) { // turns
      const ex = (p.u * c - p.v * s) * e.RX, ey = (p.u * s + p.v * c) * e.RY, x = e.cx + (ex * ct - ey * st) * Z, y = e.cy + (ex * st + ey * ct) * Z;
      pads.push({ x, y, R: p.R * Z, notch: p.notch + e.rot, ink: p.ink });
      if (p.bloom) blooms.push({ x: x + Math.cos(p.bloom.a + e.rot) * p.R * Z * 0.8, y: y + Math.sin(p.bloom.a + e.rot) * p.R * Z * 0.8, R: p.bloom.R * Z, turn: p.bloom.a, inks: p.bloom.inks });
    }
    e.nodes.forEach((n, i) => { // lilypads
      const R = n.r * (1.15 - 0.15 * n.heat) * n.fade;
      if (R < 3) return;
      pads.push({ x: n.x, y: n.y, R, notch: n.angle * 1.7 + 0.6 + e.rot, ink: I.pad });
      if (n.heat < 0.9) blooms.push({ x: n.x + R * 0.45, y: n.y - R * 0.36, R: 15 * unit * (1 - n.heat) * n.fade, turn: i, inks: BLOOM[NODES[i]] });
    });

    for (const k of koi) { if (e.dt) steer(k, e, e.dt); pose(k, e); }
    for (const p of pads) each(p.x + 10 * Z, p.y + 15 * Z, p.R + 12, (k, px, py) => shade(k, smooth(-9, 9, p.R - Math.hypot(px - p.x - 10 * Z, py - p.y - 15 * Z))));
    for (const k of koi) { // shadows on sand
      const far = (1.9 * (1 - k.z) + 0.4) * Z, ox = 7 * far, oy = 10 * far;
      each(k.mx + ox, k.my + oy, k.reach, (c, px, py) => { if (sample(k, px - ox, py - oy)) shade(c, smooth(-10, 8, hit.ins) * (0.55 + 0.45 * k.z)); });
    }
    if (e.tad) drawTad(e.tad, Z);
    koi.forEach(drawKoi);
    pads.forEach(drawPad);
    blooms.forEach(drawBloom);
  };

  return { inks, leaf, tone, paint };
})();
