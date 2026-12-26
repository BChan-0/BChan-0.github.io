/* ---- Things to tweak ---- */
const CELL = [4, 5];           // grid spacing in px
const SPIN = 0.045;            // radians per second
const REACH = 130;             // cursor glow radius in px
const STARS = 0.012;           // share of cells that are background stars
const RIPPLE = { speed: 260, length: 52, rings: 2.5, fade: 0.9, power: 1 }; // px per second, px between rings, rings per click, higher fades sooner, strength
const SUS = { cells: 3, speed: 45, turn: 0.4, wait: [4, 12], color: '#ff2b3a' }; // crewmate: size in cells, px per second, radians per second, seconds between visits
const RAMP = '··::+*oO%#@';   // dim to bright

const SECTIONS = {
  art: { chars: '*~%&', hue: [0, 0.55], draw(c) {
    c.beginPath(); c.ellipse(50, 50, 46, 38, -0.2, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of [[28, 42, 8], [46, 28, 8], [68, 31, 8], [66, 66, 12]]) {
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  } },
  projects: { chars: '{}<>/;=', hue: [0.55, 1], draw(c) {
    c.lineWidth = 11; c.beginPath();
    c.moveTo(30, 22); c.lineTo(7, 50); c.lineTo(30, 78);
    c.moveTo(70, 22); c.lineTo(93, 50); c.lineTo(70, 78);
    c.moveTo(59, 14); c.lineTo(41, 86); c.stroke();
  } },
  clubs: { chars: '[]#=', hue: [0.3, 0.85], draw(c) {
    c.lineWidth = 8; c.strokeRect(8, 16, 84, 68); c.fillRect(8, 16, 84, 17);
    c.fillRect(22, 45, 24, 26); c.fillRect(56, 45, 23, 8); c.fillRect(56, 62, 23, 8);
  } },
  work: { chars: '01+$', hue: [0.4, 1], draw(c) {
    c.lineWidth = 8; c.strokeRect(35, 14, 30, 20); c.fillRect(6, 30, 88, 56);
    c.clearRect(6, 53, 36, 6); c.clearRect(58, 53, 36, 6);
  } },
  about: { chars: '@hi!', hue: [0.1, 0.8], draw(c) {
    c.beginPath(); c.arc(50, 30, 20, 0, 7); c.fill();
    c.beginPath(); c.ellipse(50, 92, 42, 36, 0, Math.PI, 0); c.fill();
  } },
};
const ALIASES = { code: 'projects', novel: 'projects', education: 'about', contact: 'about' }; // old links

/* ---- Setup ---- */
const $ = s => document.querySelector(s);
const canvas = $('#sky'), ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;

const S = 64; // picture resolution
const nodes = Object.entries(SECTIONS).map(([id, s], i, all) => {
  const c = Object.assign(document.createElement('canvas'), { width: S, height: S })
    .getContext('2d', { willReadFrequently: true });
  c.scale(S / 100, S / 100);
  c.lineCap = c.lineJoin = 'round';
  s.draw(c);
  const px = c.getImageData(0, 0, S, S).data;
  return {
    id, ...s,
    mask: Float32Array.from({ length: S * S }, (_, k) => px[k * 4 + 3] / 255),
    angle: i / all.length * Math.PI * 2, orbit: i % 2 ? 0.8 : 0.72,
    link: $(`#orbit a[href="#${id}"]`), heat: 0, x: 0, y: 0, r: 0,
  };
});

// Every character in every color
const glyphs = [...new Set(RAMP + nodes.map(n => n.chars).join(''))];
const glyphAt = Object.fromEntries(glyphs.map((g, i) => [g, i]));
const ramp = [...RAMP].map(g => glyphAt[g]);
for (const n of nodes) n.set = [...n.chars].map(g => glyphAt[g]);
const HUES = 32, atlas = document.createElement('canvas');
const css = getComputedStyle(document.documentElement);
const stops = [1, 2, 3, 4].map(i => css.getPropertyValue('--g' + i).trim())
  .map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
const shade = t => {
  const p = clamp(t, 0, 1) * 3, i = Math.min(2, p | 0);
  return `rgb(${stops[i].map((v, k) => Math.round(mix(v, stops[i + 1][k], p - i)))})`;
};

// Smooth noise
const N = 64, table = Float32Array.from({ length: N * N }, () => Math.random());
const noise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const a = xi & 63, b = (xi + 1) & 63, c = (yi & 63) * N, d = ((yi + 1) & 63) * N;
  return mix(mix(table[c + a], table[c + b], fx), mix(table[d + a], table[d + b], fx), fy);
};

let W, H, dpr, cw, ch, cols, rows, trail, water, before, rippling, seeds, stars, cx, cy, RX, RY, tilt, big;
let nameX = 0, nameY = 0, nameW = 0, nameH = 0, baseH = 0, textW = 0;
const resize = () => {
  W = document.documentElement.clientWidth; H = innerHeight;
  dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const k = Math.max(1, Math.sqrt(W * H / (CELL[0] * CELL[1]) / 30000));
  cw = CELL[0] * k; ch = CELL[1] * k;
  cols = Math.ceil(W / cw) + 1; rows = Math.ceil(H / ch) + 1;
  trail = new Float32Array(cols * rows);
  water = new Float32Array(cols * rows); before = new Float32Array(cols * rows); rippling = false;
  // Background stars
  seeds = Float32Array.from({ length: cols * rows }, () => Math.random());
  stars = new Map();
  seeds.forEach((v, k) => {
    if (v < STARS) stars.set(k, {
      glow: 0.12 + 0.6 * Math.random() ** 2.5,
      a: 0.3 + Math.random() * 1.5, b: 0.2 + Math.random() * 0.9,
      p: Math.random() * 7, q: Math.random() * 7,
    });
  });
  const wide = W > H;
  cx = W / 2; cy = H * (wide ? 0.46 : 0.45);
  tilt = wide ? -0.2 : 0;
  RX = wide ? Math.min(W * 0.46, H * 0.95) : W * 0.43;
  RY = H * (wide ? 0.38 : 0.33);
  big = Math.min(150, W * 0.3, H * 0.2);
  const name = $('#home h1').getBoundingClientRect();
  nameX = name.x + name.width / 2; nameY = name.y + name.height / 2;
  nameW = name.width / 2 + 40; nameH = name.height / 2 + 30;
  baseH = $('.base').offsetHeight;
  textW = Math.min(W * 0.5, 650);
  atlas.width = Math.ceil(cw * 2 * dpr) * glyphs.length;
  atlas.height = Math.ceil(ch * 2 * dpr) * HUES;
  const a = atlas.getContext('2d'), gw = atlas.width / glyphs.length, gh = atlas.height / HUES;
  a.font = `600 ${ch * 1.15 * dpr}px ui-monospace, Menlo, Consolas, monospace`;
  a.textAlign = 'center'; a.textBaseline = 'middle';
  for (let h = 0; h < HUES; h++) {
    a.fillStyle = shade(h / (HUES - 1));
    glyphs.forEach((g, i) => a.fillText(g, (i + 0.5) * gw, (h + 0.5) * gh));
  }
};

/* ---- Input ---- */
const mouse = { x: -999, y: -999, on: false };
const drops = []; // clicks still stirring the water
let hot = null, open = null, shown = null, zoom = 0, paused = false, spin = SPIN, rot = 0.35;

addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
  if (hot && !hot.link.matches(':hover')) hot = null; // the mouse takes over from keyboard focus
});
addEventListener('pointerdown', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
  if (!calm.matches) drops.push({ x: e.clientX, y: e.clientY, t: 0 });
});
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mouse.on = false; });
addEventListener('pointercancel', () => { mouse.on = false; });
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; });

for (const n of nodes) {
  const heat = () => { hot = n; };
  const cool = () => { if (hot === n) hot = null; };
  n.link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') heat(); });
  n.link.addEventListener('pointerleave', cool);
  n.link.addEventListener('focus', () => { if (n.link.matches(':focus-visible')) heat(); });
  n.link.addEventListener('blur', cool);
}
$('#pause').addEventListener('click', e => {
  paused = !paused;
  e.target.textContent = paused ? 'Play' : 'Pause';
  e.target.setAttribute('aria-pressed', paused);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && open) location.hash = ''; });

const route = () => {
  const raw = location.hash.slice(1), id = ALIASES[raw] || raw, was = open;
  open = nodes.find(n => n.id === id) || null;
  if (open) shown = open;
  hot = null;
  document.body.classList.toggle('open', !!open);
  document.title = open ? `${open.link.textContent} | Bonnie Chan` : 'Bonnie Chan';
  for (const p of document.querySelectorAll('.panel')) p.classList.toggle('on', !!open && p.id === open.id);
  for (const a of document.querySelectorAll('#bar a')) {
    if (open && a.hash === '#' + open.id) {
      a.setAttribute('aria-current', 'page');
      const bar = $('#bar');
      bar.scrollLeft = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
    } else a.removeAttribute('aria-current');
  }
  if (open) {
    $('#' + open.id).scrollTop = 0;
    $(`#${open.id} h2`).focus({ preventScroll: true });
  } else if (was) was.link.focus({ preventScroll: true });
};

/* ---- Water ----
   One shared surface, moved by the wave equation. Ripples add up where crests meet,
   cancel where a crest meets a trough, and bounce off the edges of the page. */
let owed = 0; // time not yet simulated
const stir = dt => {
  if (!drops.length && !rippling) return;
  const { speed, length, rings, fade, power } = RIPPLE;
  // Always the same small step: an uneven one would pump energy into the waves
  const h = 0.7 / (speed * Math.hypot(1 / cw, 1 / ch));
  owed += dt;
  const steps = Math.floor(owed / h);
  owed -= steps * h;
  const kx = (speed * h / cw) ** 2, ky = (speed * h / ch) ** 2, keep = Math.exp(-fade * h);
  const beat = Math.PI * 2 * speed / length, lasts = rings * length / speed, size = length / 4;
  for (let n = 0; n < steps; n++) {
    let peak = 0;
    for (let j = 0, k = 0; j < rows; j++) {
      const up = j ? -cols : 0, down = j < rows - 1 ? cols : 0;
      for (let i = 0; i < cols; i++, k++) {
        const w = water[k];
        const v = w + (w - before[k]) * keep
          + kx * (water[i ? k - 1 : k] + water[i < cols - 1 ? k + 1 : k] - 2 * w)
          + ky * (water[k + up] + water[k + down] - 2 * w);
        before[k] = v; // becomes the new surface when the two swap below
        if (v > peak) peak = v; else if (-v > peak) peak = -v;
      }
    }
    [water, before] = [before, water];
    for (const d of drops) { // each click bobs up and down, sending out rings
      d.t += h;
      const push = Math.sin(d.t * beat) * Math.sin(Math.min(1, d.t / lasts) * Math.PI) * beat * beat * h * h * power * 3.4;
      const reach = size * 3;
      for (let j = Math.max(0, (d.y - reach) / ch | 0); j < Math.min(rows, (d.y + reach) / ch); j++) {
        for (let i = Math.max(0, (d.x - reach) / cw | 0); i < Math.min(cols, (d.x + reach) / cw); i++) {
          const x = (i + 0.5) * cw - d.x, y = (j + 0.5) * ch - d.y;
          const q = (x * x + y * y) / (size * size);
          water[j * cols + i] += push * (1 - q) * Math.exp(-q); // lifts as much water as it pushes down
        }
      }
    }
    for (let n = drops.length; n--;) if (drops[n].t >= lasts) drops.splice(n, 1);
    rippling = peak > 0.004 || drops.length > 0;
  }
  if (!rippling) { water.fill(0); before.fill(0); }
};

/* ---- Crewmate ----
   One at a time: drifts in from a random edge, crosses the page, leaves, waits, repeats. */
const SUS_FONT = '700 100px "Noto Sans Sinhala", "Sinhala Sangam MN", "Nirmala UI", sans-serif';
document.fonts?.load(SUS_FONT, 'ඞ').catch(() => {});
let sus = null, susWait = 2;
const drift = dt => {
  const edge = SUS.cells * Math.max(cw, ch); // far enough out to be fully hidden
  if (!sus) {
    if ((susWait -= dt) > 0) return;
    const turn = Math.random() < 0.5 ? -1 : 1, spot = () => 0.15 + Math.random() * 0.7;
    let from = [-edge, H * spot()], to = [W + edge, H * spot()];                              // side to side
    if (Math.random() < 0.35) { from = [W * spot(), -edge]; to = [W * spot(), H + edge]; }    // or top to bottom
    if (Math.random() < 0.5) [from, to] = [to, from];
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    sus = { x: from[0], y: from[1], vx: (to[0] - from[0]) / far * SUS.speed, vy: (to[1] - from[1]) / far * SUS.speed,
      left: far, angle: Math.random() * 7, turn: turn * SUS.turn };
  }
  sus.x += sus.vx * dt; sus.y += sus.vy * dt;
  sus.angle += sus.turn * dt;
  sus.left -= SUS.speed * dt;
  if (sus.left <= 0) { sus = null; susWait = mix(...SUS.wait, Math.random()); }
};
const drawSus = () => {
  ctx.font = SUS_FONT;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText('ඞ');
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const fit = Math.min(SUS.cells * cw / w, SUS.cells * ch / h) * dpr;
  ctx.globalAlpha = 1;
  ctx.fillStyle = SUS.color;
  ctx.translate(sus.x * dpr, sus.y * dpr);
  ctx.rotate(sus.angle);
  ctx.scale(fit, fit);
  ctx.fillText('ඞ', m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2); // centered, so it spins in place
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};

/* ---- Drawing ---- */
let last = 0, time = 0;
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  const still = calm.matches || paused;
  const ease = k => calm.matches ? 1 : 1 - Math.exp(-dt * k);
  if (!still) time += dt;
  spin += ((still || hot ? 0 : open ? SPIN * 0.4 : SPIN) - spin) * ease(hot ? 14 : 3);
  rot += spin * dt;
  zoom += ((open ? 1 : 0) - zoom) * ease(4.5);

  const ct = Math.cos(tilt), st = Math.sin(tilt), narrow = W <= 832;
  for (const n of nodes) {
    n.heat += ((n === hot || n === open ? 1 : 0) - n.heat) * ease(n === hot || n === open ? 9 : 6);
    const a = n.angle + rot, ex = Math.cos(a) * n.orbit * RX, ey = Math.sin(a) * n.orbit * RY;
    let x = cx + ex * ct - ey * st, y = cy + ex * st + ey * ct, r = mix(38, big, n.heat);
    x = mix(x, clamp(x, big + 12, W - big - 12), n.heat);
    y = mix(y, clamp(y, big + 12, H - big - 60), n.heat);
    if (n === shown && zoom > 0.002) { // open section: its picture becomes the illustration
      const z = open === n || !open ? zoom : 0;
      x = mix(x, narrow ? W / 2 : W * 0.75, z);
      y = mix(y, narrow ? H * 0.27 : H * 0.53, z);
      r = mix(r, narrow ? Math.min(W * 0.36, H * 0.17) : Math.min(W * 0.21, H * 0.36), z);
    }
    n.x = x; n.y = y; n.r = r;
    n.fade = n === shown ? 1 : 1 - zoom;
    n.link.style.transform = `translate(${x}px,${y}px)`;
    n.link.style.setProperty('--d', big * 1.6 + 'px');
    n.link.style.setProperty('--drop', mix(26, big * 0.8, n.heat) + 'px');
    n.link.style.setProperty('--grow', mix(1, 1.45, n.heat));
    n.link.classList.toggle('hot', n === hot);
  }
  stir(dt);
  if (!still) drift(dt);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gw = atlas.width / glyphs.length, gh = atlas.height / HUES;
  const cr = Math.cos(rot), sr = Math.sin(rot), decay = Math.exp(-dt * 2.6);
  const scale = 1 + zoom * 1.3, dim = 1 - zoom * 0.55;
  const live = nodes.filter(n => n.fade > 0.02);

  for (let j = 0, k = 0; j < rows; j++) {
    const py = (j + 0.5) * ch;
    for (let i = 0; i < cols; i++, k++) {
      const px = (i + 0.5) * cw;

      // Spiral
      const qx = (px - cx) / scale, qy = (py - cy) / scale;
      const u = (qx * ct + qy * st) / RX, v = (qy * ct - qx * st) / RY;
      const r = Math.hypot(u, v), gu = u * cr + v * sr, gv = v * cr - u * sr;
      const theta = Math.atan2(gv, gu);
      const arm = (0.5 + 0.5 * Math.cos(2 * theta - 6.5 * Math.log(r + 0.1))) ** 2.6;
      const n1 = noise(gu * 7 + 20, gv * 7 + 20), n2 = noise(gu * 28 + 80, gv * 28 + 80);
      let d = 1.45 * Math.exp(-r * 1.25) * (arm * (0.4 + n1 * 0.9) + 0.07) * (0.4 + n2 * 0.95) * (1 - smooth(0.8, 1.5, r));
      d += Math.exp(-r * r * 45) * 0.9 + Math.exp(-r * r * 9) * 0.3; // glowing core
      const seed = seeds[k];
      if (seed < STARS) {
        const o = stars.get(k);
        d += o.glow * (0.55 + 0.9 * Math.max(0, Math.sin(time * o.a + o.p) * Math.sin(time * o.b + o.q)));
      }
      d *= dim;
      // Quiet the field behind name
      const m = Math.max(Math.abs(px - nameX) / nameW, Math.abs(py - nameY) / nameH);
      d *= 1 - 0.8 * (1 - smooth(0.65, 1.15, m)) * (1 - zoom);
      // Quiet the field behind text
      if (zoom > 0.01 && !narrow) d *= 1 - 0.85 * zoom * (1 - smooth(textW, textW + 140, px));
      d *= 1 - 0.75 * (1 - zoom) * smooth(H - baseH - 30, H - baseH + 20, py);
      let hue = r * 0.8 + 0.12 * Math.sin(theta + rot + 0.6), glyph = -1, hush = 1;

      // Sections
      for (const n of live) {
        const dx = (px - n.x) / n.r, dy = (py - n.y) / n.r, q = dx * dx + dy * dy;
        if (q > 2.2) continue;
        const dist = Math.sqrt(q), h = n.heat;
        const blob = Math.exp(-q * 2.2) * (0.75 + 0.35 * n2) * (1 - h);
        const mx = (dx / 1.36 + 0.5) * S | 0, my = (dy / 1.36 + 0.5) * S | 0;
        const pic = mx >= 0 && my >= 0 && mx < S && my < S ? n.mask[my * S + mx] * h : 0;
        const ring = Math.max(0, 1 - Math.abs(dist - 1.04) * 14) * 0.5 * h;
        const e = Math.max(blob, pic, ring) * n.fade;
        const inside = 1 - smooth(0.95, 1.4, dist);
        d *= 1 - mix(0.8, 0.88, h) * n.fade * inside;
        hush = Math.min(hush, 1 - h * inside);
        if (e > d) {
          d = e;
          hue = mix(n.hue[0], n.hue[1], clamp(0.5 + (dx + dy) * 0.45, 0, 1));
          if (pic > 0.4) {
            glyph = n.set[(i + j * 3 + (time * 1.5 + seed * 8 | 0)) % n.set.length];
            d = 0.78 + 0.22 * Math.sin(time * 2 + dx * 3 - dy * 2);
          }
        }
      }

      // Cursor interaction
      let ox = 0, oy = 0, t = trail[k] * decay;
      if (mouse.on) {
        const dx = px - mouse.x, dy = py - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < REACH) {
          const g = (1 - dist / REACH) ** 1.5;
          if (g > t) t = g;
          if (glyph < 0) { const push = g * (1 - g) * 18 * hush; ox = dx / (dist + 1) * push; oy = dy / (dist + 1) * push; }
        }
      }
      trail[k] = t;
      if (rippling) { // crests glow, troughs go dark, slopes nudge the characters
        const w = water[k] * hush;
        if (w > 0) t = Math.max(t, Math.min(1, w * 2.2));
        else if (glyph < 0) d *= Math.max(0.1, 1 + w * 3);
        if (glyph < 0 && i && j && i < cols - 1 && j < rows - 1) {
          ox += clamp((water[k - 1] - water[k + 1]) * 9, -5, 5) * hush;
          oy += clamp((water[k - cols] - water[k + cols]) * 9, -5, 5) * hush;
        }
      }
      t *= hush;
      if (t > 0.01 && glyph < 0) {
        d += t * (0.3 + n1 * 0.45);
        hue = mix(hue, (px / W * 1.6 + py / H * 0.8 + time * 0.05) % 2, Math.min(1, t * 1.6));
        if (hue > 1) hue = 2 - hue;
      }

      if (sus && Math.abs(px - sus.x) < (SUS.cells + 1) / 2 * cw && Math.abs(py - sus.y) < (SUS.cells + 1) / 2 * ch) continue; // clear its cells
      d = clamp(d, 0, 1);
      if (d < 0.045) continue; // leave empty space black
      if (glyph < 0) glyph = ramp[Math.min(ramp.length - 1, d * ramp.length | 0)];
      ctx.globalAlpha = Math.min(1, 0.18 + d * 1.05);
      const size = 0.85 + d * 0.3, w = cw * 2 * size * dpr, hh = ch * 2 * size * dpr;
      ctx.drawImage(atlas, glyph * gw, (clamp(hue, 0, 1) * (HUES - 1) | 0) * gh, gw, gh,
        (px + ox) * dpr - w / 2, (py + oy) * dpr - hh / 2, w, hh);
    }
  }
  if (sus) drawSus();
};

resize();
addEventListener('resize', resize);
document.fonts?.ready.then(resize);
addEventListener('hashchange', route);
route();
requestAnimationFrame(frame);
