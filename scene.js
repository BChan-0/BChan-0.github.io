const GAP = [5, 4];            // dot spacing in px: wide, narrow screens
const DOTS = 60000;            // most dots on screen
const SIZE = [0.14, 0.74];     // dot width in spacings
const SPIN = 0.045;            // radians /sec
const REACH = 110;             // cursor glow radius in px
const GLOW = 0.6, SWELL = 0.75; // cursor
const HOME = { color: 0.35, size: 0.82 }, SECTION = { color: 0, size: 0.6 }; // background dots
const STARS = 0.012;           // share of cells for stars
const RIPPLE = { speed: 260, length: 52, rings: 2.5, fade: 0.9, power: 1 }; // px /sec, px between rings, rings /click, higher fades sooner, strength
const SUS = { size: 20, speed: 45, turn: 0.4, wait: [4, 12], color: '#ff2b3a' }; // crewmate size in px, px /sec, radians /sec, seconds between visits
const TAD = { speed: [20, 44], wander: 0.8 }; // tadpole px /sec, radians off course

const SECTIONS = {
  art: { hue: [0, 0.55], size: 2, photo: 'art/crane.png?v=4' },
  projects: { hue: [0.55, 1], size: 2, photo: 'art/clawd.png' },
  work: { hue: [0.4, 1], size: 1.8, draw(c) {
    c.translate(2, 0); c.lineWidth = 2.8; c.beginPath();
    c.moveTo(47, 11.5); c.bezierCurveTo(33, 11, 23, 21, 23, 35); c.bezierCurveTo(24, 55, 35, 60, 35, 74.5);
    c.lineTo(47, 74.5); c.lineTo(47, 32);
    c.moveTo(40, 44); c.lineTo(40, 61.5); c.lineTo(47, 61.5);
    c.moveTo(66, 74.5); c.lineTo(53.5, 74.5); c.lineTo(53.5, 11.5); c.lineTo(59, 11.5);
    c.bezierCurveTo(80, 11.5, 80, 42, 59, 42); c.lineTo(53.5, 42);
    c.moveTo(62, 80); c.lineTo(38, 80); c.lineTo(38, 85); c.lineTo(61, 85); c.lineTo(61, 90); c.lineTo(40, 90);
    c.lineTo(50, 98.5); c.lineTo(58, 93);
    for (const [x, y, r] of [[47, 28.5, 3], [40, 40.5, 3]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
    for (let k = 0; k < 9; k++) {
      const a = 2.6 + k * 0.26, x = Math.cos(a), y = Math.sin(a);
      c.moveTo(47 + x * 30, 34 + y * 28); c.lineTo(47 + x * 36, 34 + y * 33);
    }
    c.stroke();
  } },
  fun: { hue: [0.2, 0.9], size: 2, photo: 'art/snorlax.png?v=2' },
  me: { hue: [0.1, 0.8], size: 2, photo: 'art/me.png?v=3', edge: [0.6, 0.82] },
};
const ALIASES = { code: 'projects', novel: 'projects', education: 'me', contact: 'me', genshin: 'fun', books: 'fun', pokemon: 'fun' }; // old links and tabs

/* ---- Setup ---- */
const $ = s => document.querySelector(s);
const canvas = $('#sky'), ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;
let saved = new URLSearchParams(location.search).get('look');
try { saved ||= localStorage.look; } catch {}
let light = saved !== 'dots' && !!window.Pond, want = light;

for (const a of document.querySelectorAll('a[href^="http"]')) { a.target = '_blank'; a.rel = 'noopener'; } // new tab

const S = 160; // resolution

// Menu icons
for (const a of document.querySelectorAll('#bar a')) {
  const back = a.classList.contains('back'), words = a.textContent.replace('←', '').trim();
  const icon = back ? document.createElement('span') : Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  if (back) icon.textContent = '←';
  icon.className = 'icon';
  icon.setAttribute('aria-hidden', 'true');
  a.replaceChildren(icon, Object.assign(document.createElement('span'), { className: 'name', textContent: words }));
}
const HEAD = new Path2D('M0 0H160V100L124 104L120 116L112 129L99 140L88 145L77 145.5L70 143L63 138L57 131L52 124L45 114L40 106L36 100L0 92Z');
const OUTLINE = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #6b635a)`).join(' ');
function addIcon(id, from, tone) {
  const to = $(`#bar a[href="#${id}"] canvas`).getContext('2d'), p = from.getImageData(0, 0, S, S);
  const cutout = light && id === 'me'; // face on paper
  let l = S, r = 0, t = S, b = 0;
  for (let k = 0; k < S * S; k++) {
    const x = k % S, y = k / S | 0;
    if (id === 'me' && !to.isPointInPath(HEAD, x, y)) p.data[k * 4 + 3] = 0;
    if (p.data[k * 4 + 3] > 99) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    if (cutout) continue;
    if (tone) p.data[k * 4 + 3] *= smooth(0.1, 0.85, tone[k]);
    p.data[k * 4] = p.data[k * 4 + 1] = p.data[k * 4 + 2] = 255;
  }
  const sheet = Object.assign(document.createElement('canvas'), { width: S, height: S });
  sheet.getContext('2d').putImageData(p, 0, 0);
  const size = Math.max(r - l, b - t) + (cutout ? 12 : 6), x = (l + r - size) / 2, y = (t + b - size) / 2;
  to.imageSmoothingQuality = 'high';
  to.clearRect(0, 0, 64, 64);
  if (cutout) to.filter = OUTLINE;
  for (const [dx, dy] of tone ? [[0, 0]] : [[-1, 0], [1, 0], [0, -1], [0, 1]]) to.drawImage(sheet, x + dx, y + dy, size, size, 0, 0, 64, 64);
  to.filter = 'none';
}
const nodes = Object.entries(SECTIONS).map(([id, s], i, all) => {
  const c = Object.assign(document.createElement('canvas'), { width: S, height: S })
    .getContext('2d', { willReadFrequently: true });
  c.scale(S / 100, S / 100);
  c.lineCap = c.lineJoin = 'round';
  s.draw?.(c);
  if (s.draw) addIcon(id, c);
  const px = c.getImageData(0, 0, S, S).data;
  const node = {
    id, ...s,
    mask: Float32Array.from({ length: S * S }, (_, k) => px[k * 4 + 3] / 255),
    angle: i / all.length * Math.PI * 2, orbit: i % 2 ? 0.8 : 0.72,
    link: $(`#orbit a[href="#${id}"]`), heat: 0, x: 0, y: 0, r: 0,
  };
  if (s.photo) {
    const img = new Image();
    img.onload = () => {
      c.drawImage(img, 0, 0, 100, 100);
      const p = c.getImageData(0, 0, S, S).data;
      node.tone = Float32Array.from({ length: S * S }, (_, k) => p[k * 4] / 255);
      node.mask = Float32Array.from({ length: S * S }, (_, k) => p[k * 4 + 3] / 255);
      node.icon = () => addIcon(id, c, node.tone);
      node.icon();
    };
    img.src = s.photo;
  }
  return node;
});

// Change section's picture
const pictures = {};
const setPicture = async (id, source) => {
  const node = nodes.find(n => n.id === id);
  node.wants = source;
  let made = pictures[source];
  if (!made) {
    let from = source;
    if (typeof source === 'string') { from = new Image(); from.src = source; await from.decode(); }
    const c = Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d');
    c.drawImage(from, 0, 0, S, S);
    const p = c.getImageData(0, 0, S, S).data;
    made = { tone: Float32Array.from({ length: S * S }, (_, k) => p[k * 4] / 255), mask: Float32Array.from({ length: S * S }, (_, k) => p[k * 4 + 3] / 255) };
    if (typeof source === 'string') pictures[source] = made;
  }
  if (node.wants === source) node.next = made;
};
const toneAt = (n, mx, my) => {
  const s = Math.max(1, Math.round(gap / n.r * S / 4)); // half a dot
  let tone = 0, all = 0;
  for (const y of [my - s, my + s]) for (const x of [mx - s, mx + s]) { // only inside the picture
    const k = clamp(y, 0, S - 1) * S + clamp(x, 0, S - 1);
    tone += n.tone[k] * n.mask[k]; all += n.mask[k];
  }
  return all ? tone / all : 0;
};
const AROUND = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 4) * (i < 8 ? 1 : 2), Math.sin(i * Math.PI / 4) * (i < 8 ? 1 : 2)]);
const roundAt = (n, mx, my) => { // darker toward the outline
  const s = gap / n.r / n.size * S;
  let inside = 0;
  for (const [x, y] of AROUND) inside += n.mask[clamp(Math.round(my + y * s), 0, S - 1) * S + clamp(Math.round(mx + x * s), 0, S - 1)] / 16;
  return mix(0.25, 1, smooth(0.4, 0.98, inside));
};
const blend = (node, k) => {
  if (!node.next || !node.tone) return;
  let far = 0;
  for (const part of ['tone', 'mask']) {
    const now = node[part], to = node.next[part];
    for (let i = 0; i < now.length; i++) { const d = to[i] - now[i]; now[i] += d * k; if (d > far) far = d; else if (-d > far) far = -d; }
  }
  if (far < 0.01) node.next = null;
};

// Every color
const HUES = 32, VIVID = 12, FADES = 16;
const css = getComputedStyle(document.documentElement);
let stops, dyes, pen;
const dye = () => { 
  stops = [1, 2, 3, 4].map(i => css.getPropertyValue('--g' + i).trim())
    .map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
  dyes = Array.from({ length: HUES * (VIVID + 1) }, (_, c) => shade(c % HUES / (HUES - 1), (c / HUES | 0) / VIVID));
  pen = css.getPropertyValue('--ink').trim();
};
const shade = (t, color) => {
  const p = clamp(t, 0, 1) * 3, i = Math.min(2, p | 0);
  const rgb = stops[i].map((v, k) => mix(v, stops[i + 1][k], p - i)), gray = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
  return `rgb(${rgb.map(v => Math.round(mix(gray, v, color)))})`;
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

const used = [], first = new Int32Array(HUES * (VIVID + 1) * (FADES + 1)).fill(-1); // reused every frame
let W, H, dpr, gap, cols, rows, trail, water, before, rippling, seeds, stars, cx, cy, RX, RY, tilt, big, sizes, inks, field, fresh, dots, chain, turn = 0;
let nameX = 0, nameY = 0, nameW = 0, nameH = 0, baseH = 0, textW = 0;
const resize = () => {
  W = document.documentElement.clientWidth; H = innerHeight;
  dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  gap = GAP[W > 832 ? 0 : 1];
  gap *= Math.max(1, Math.sqrt(W * H / gap ** 2 / DOTS));
  cols = Math.ceil(W / gap) + 1; rows = Math.ceil(H / gap) + 1;
  trail = new Float32Array(cols * rows);
  water = new Float32Array(cols * rows); before = new Float32Array(cols * rows); rippling = false;
  sizes = new Float32Array(cols * rows); inks = new Uint8Array(cols * rows); // filled by the pond
  field = new Float32Array(cols * rows * 4); fresh = true;
  dots = new Float32Array(cols * rows * 3); chain = new Int32Array(cols * rows);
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
  dye();
};

/* ---- Input ---- */
const mouse = { x: -999, y: -999, on: false };
const drops = []; // clicks in the water
let hot = null, open = null, shown = null, zoom = 0, paused = false, spin = SPIN, rot = 0.35;
let veil = 1, down = false, held = 0; // look change, mouse button

addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
  if (hot && !hot.link.matches(':hover')) hot = null; // mouse takes over
});
addEventListener('pointerdown', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; down = true;
  if (!calm.matches && !paused) drops.push({ x: e.clientX, y: e.clientY, t: 0 });
});
addEventListener('pointerup', e => { down = false; if (e.pointerType !== 'mouse') mouse.on = false; });
addEventListener('pointercancel', () => { down = false; mouse.on = false; });
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; });

for (const n of nodes) {
  const heat = () => { hot = n; };
  const cool = () => { if (hot === n) hot = null; };
  n.link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') heat(); });
  n.link.addEventListener('pointerleave', cool);
  n.link.addEventListener('focus', () => { if (n.link.matches(':focus-visible')) heat(); });
  n.link.addEventListener('blur', cool);
}
$('.sign').append($('.tools').cloneNode(true)); // buttons beside the name on every page
const every = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
const caption = (b, words) => { b.title = words; b.setAttribute('aria-label', words); };
every('.pause', b => b.addEventListener('click', () => {
  paused = !paused;
  every('.pause', p => { caption(p, paused ? 'Play' : 'Pause'); p.classList.toggle('paused', paused); });
  if (paused) { drops.length = 0; rippling = false; water.fill(0); before.fill(0); } // still water haha those who know
}));
const theme = () => {
  const root = document.documentElement;
  if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
  $('meta[name="theme-color"]').content = css.getPropertyValue('--bg').trim();
};
theme();
const wear = () => { // change look
  light = want;
  try { localStorage.look = light ? 'pond' : 'dots'; } catch {}
  theme();
  dispatchEvent(new Event('theme'));
  if (sus) sus = light ? tadpole(sus.x, sus.y, Math.atan2(sus.vy, sus.vx)) : crewmate(sus.x, sus.y, sus.th);
  nodes.find(n => n.id === 'me').icon?.();
  resize();
};
const tell = () => every('.look', b => caption(b, want ? 'Dark mode' : 'Light mode'));
every('.look', b => b.addEventListener('click', () => { if (window.Pond) want = !want; tell(); }));
tell();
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

/* ---- Water ---- */
let owed = 0; // time not yet simulated
const stir = dt => {
  if (!drops.length && !rippling) return;
  const { speed, length, rings, fade, power } = RIPPLE;
  // same small step
  const h = 0.7 * gap / (speed * Math.SQRT2);
  owed += dt;
  const steps = Math.floor(owed / h);
  owed -= steps * h;
  const pull = (speed * h / gap) ** 2, keep = Math.exp(-fade * h);
  const beat = Math.PI * 2 * speed / length, lasts = rings * length / speed, size = length / 4;
  for (let n = 0; n < steps; n++) {
    let peak = 0;
    for (let j = 0, k = 0; j < rows; j++) {
      const up = j ? -cols : 0, down = j < rows - 1 ? cols : 0;
      for (let i = 0; i < cols; i++, k++) {
        const w = water[k];
        const v = w + (w - before[k]) * keep
          + pull * (water[i ? k - 1 : k] + water[i < cols - 1 ? k + 1 : k] + water[k + up] + water[k + down] - 4 * w);
        before[k] = v; 
        if (v > peak) peak = v; else if (-v > peak) peak = -v;
      }
    }
    [water, before] = [before, water];
    for (const d of drops) { // bobs up and down
      d.t += h;
      const push = Math.sin(d.t * beat) * Math.sin(Math.min(1, d.t / lasts) * Math.PI) * beat * beat * h * h * power * 3.4;
      const reach = size * 3;
      for (let j = Math.max(0, (d.y - reach) / gap | 0); j < Math.min(rows, (d.y + reach) / gap); j++) {
        for (let i = Math.max(0, (d.x - reach) / gap | 0); i < Math.min(cols, (d.x + reach) / gap); i++) {
          const x = (i + 0.5) * gap - d.x, y = (j + 0.5) * gap - d.y;
          const q = (x * x + y * y) / (size * size);
          water[j * cols + i] += push * (1 - q) * Math.exp(-q);
        }
      }
    }
    for (let n = drops.length; n--;) if (drops[n].t >= lasts) drops.splice(n, 1);
    rippling = peak > 0.004 || drops.length > 0;
  }
  if (!rippling) { water.fill(0); before.fill(0); }
};

/* ---- Crewmate ---- */
const SUS_FONT = '700 100px "Noto Sans Sinhala", "Sinhala Sangam MN", "Nirmala UI", sans-serif';
document.fonts?.load(SUS_FONT, 'ඞ').catch(() => {});
let sus = null, susWait = 2;
const drift = dt => {
  const edge = SUS.size; // far enough out to be fully hidden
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
// Tadpole
const crewmate = (x, y, aim) => {
  const c = Math.cos(aim), s = Math.sin(aim), edge = SUS.size;
  const left = Math.min(c > 0 ? (W + edge - x) / c : c < 0 ? (-edge - x) / c : 1e9, s > 0 ? (H + edge - y) / s : s < 0 ? (-edge - y) / s : 1e9);
  return { x, y, vx: c * SUS.speed, vy: s * SUS.speed, left, angle: Math.random() * 7, turn: (Math.random() < 0.5 ? -1 : 1) * SUS.turn };
};
const tadpole = (x, y, aim) => ({ x, y, aim, th: aim, v: SUS.speed, bend: 0, beat: 0, age: 0, p: Math.random() * 7, q: Math.random() * 7 });
const swim = dt => {
  if (!sus) {
    if ((susWait -= dt) > 0) return;
    const spot = () => 0.15 + Math.random() * 0.7;
    const from = [[-10, H * spot()], [W + 10, H * spot()], [W * spot(), -10], [W * spot(), H + 10]][Math.random() * 4 | 0];
    sus = tadpole(...from, Math.atan2(H * spot() - from[1], W * spot() - from[0]));
  }
  const t = sus, was = t.th, edge = 60 * (1 + zoom * 1.3);
  t.age += dt;
  t.th = t.aim + TAD.wander * smooth(0, 4, t.age) * (Math.sin(t.age * 0.45 + t.p) + 0.4 * Math.sin(t.age * 1.05 + t.q)); // meanders
  t.v += (mix(...TAD.speed, 0.5 + 0.5 * Math.sin(t.age * 0.8 + t.q)) - t.v) * (1 - Math.exp(-dt * 1.5));
  t.bend += ((t.th - was) / dt * 54 / t.v - t.bend) * (1 - Math.exp(-dt * 4)) || 0; // tail
  t.beat += dt * (2 + t.v * 0.11);
  t.x += Math.cos(t.th) * t.v * dt; t.y += Math.sin(t.th) * t.v * dt;
  if (t.x < -edge || t.x > W + edge || t.y < -edge || t.y > H + edge) { sus = null; susWait = mix(...SUS.wait, Math.random()); }
};
const drawSus = () => {
  ctx.font = SUS_FONT;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText('ඞ');
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const fit = SUS.size / Math.max(w, h) * dpr;
  ctx.globalAlpha = 1;
  ctx.fillStyle = SUS.color;
  ctx.translate(sus.x * dpr, sus.y * dpr);
  ctx.rotate(sus.angle);
  ctx.scale(fit, fit);
  ctx.fillText('ඞ', m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2); // centered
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
  held += ((down ? 1 : 0) - held) * ease(10);
  if (want !== light) { veil -= dt * 4; if (veil <= 0 || calm.matches) { wear(); veil = calm.matches ? 1 : 0; } }
  else veil = Math.min(1, veil + dt * 3);

  const ct = Math.cos(tilt), st = Math.sin(tilt), narrow = W <= 832;
  for (const n of nodes) {
    blend(n, ease(9));
    n.heat += ((n === hot || n === open ? 1 : 0) - n.heat) * ease(n === hot || n === open ? 9 : 6);
    const a = n.angle + rot, ex = Math.cos(a) * n.orbit * RX, ey = Math.sin(a) * n.orbit * RY;
    let x = cx + ex * ct - ey * st, y = cy + ex * st + ey * ct, r = mix(38, big, n.heat);
    x = mix(x, clamp(x, big + 12, W - big - 12), n.heat);
    y = mix(y, clamp(y, big + 12, H - big - 60), n.heat);
    if (n === shown && zoom > 0.002) { // open section
      const z = open === n || !open ? zoom : 0;
      x = mix(x, narrow ? W / 2 : W * 0.75, z);
      y = mix(y, narrow ? H * 0.27 : H * 0.53, z);
      r = mix(r, narrow ? Math.min(W * 0.36, H * 0.17) : Math.min(W * 0.21, H * 0.36), z);
    }
    n.x = x; n.y = y; n.r = r;
    n.fade = n === shown ? 1 : 1 - zoom;
    n.link.style.transform = `translate(${x}px,${y}px)`;
    n.link.style.setProperty('--d', big * 1.6 + 'px');
    n.link.style.setProperty('--drop', mix(26, big * (light ? 1.12 : 0.8), n.heat) + 'px'); // under the leaf
    n.link.style.setProperty('--grow', mix(1, 1.45, n.heat));
    n.link.classList.toggle('hot', n === hot);
  }
  stir(dt);
  if (!still) (light ? swim : drift)(dt);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cr = Math.cos(rot), sr = Math.sin(rot), decay = Math.exp(-dt * 2.6);
  const scale = 1 + zoom * 1.3, dim = 1 - zoom * 0.55;
  const live = nodes.filter(n => n.fade > 0.02);
  const all = fresh || Math.abs((open ? 1 : 0) - zoom) > 0.002; // or a third of rows per frame?
  fresh = false; turn++;
  let count = 0;
  used.length = 0;
  const plot = (key, x, y, r) => {
    if (first[key] < 0) used.push(key);
    dots[count * 3] = x; dots[count * 3 + 1] = y; dots[count * 3 + 2] = r;
    chain[count] = first[key]; first[key] = count++;
  };
  const unit = gap * dpr / 2, grow = SWELL * (1 + held / 2);
  const small = mix(HOME.size, SECTION.size, zoom), large = mix(HOME.size, 1, zoom), dull = mix(HOME.color, SECTION.color, zoom);
  if (light) Pond.paint(sizes, inks, { cols, rows, gap, W, H, cx, cy, RX, RY, tilt, rot, scale, time, dt: still ? 0 : dt, nodes, drops, tad: sus, shore: [nameX + nameW, nameY + nameH, H - baseH - 30] });

  for (let j = 0, k = 0; j < rows; j++) {
    const py = (j + 0.5) * gap;
    for (let i = 0; i < cols; i++, k++) {
      const px = (i + 0.5) * gap;

      const seed = seeds[k];
      let d, hue = 0, n1 = 0.5, n2 = 0.5, ink = 0;
      if (light) { d = sizes[k]; ink = inks[k]; }
      else if (!all && (j + turn) % 3) { d = field[k * 4]; hue = field[k * 4 + 1]; n1 = field[k * 4 + 2]; n2 = field[k * 4 + 3]; }
      else {
        d = 0;
        // Spiral
        const qx = (px - cx) / scale, qy = (py - cy) / scale;
        const u = (qx * ct + qy * st) / RX, v = (qy * ct - qx * st) / RY;
        const r = Math.hypot(u, v), gu = u * cr + v * sr, gv = v * cr - u * sr;
        hue = 1;
        if (r < 1.5) { // nothing further out
          const theta = Math.atan2(gv, gu);
          const arm = (0.5 + 0.5 * Math.cos(2 * theta - 6.5 * Math.log(r + 0.1))) ** 2.6;
          n1 = noise(gu * 7 + 20, gv * 7 + 20); n2 = noise(gu * 28 + 80, gv * 28 + 80);
          d = 1.45 * Math.exp(-r * 1.25) * (arm * (0.4 + n1 * 0.9) + 0.07) * (0.4 + n2 * 0.95) * (1 - smooth(0.8, 1.5, r));
          d += Math.exp(-r * r * 45) * 0.9 + Math.exp(-r * r * 9) * 0.3; // glowing core
          hue = r * 0.8 + 0.12 * Math.sin(theta + rot + 0.6);
        }
        if (seed < STARS) {
          const o = stars.get(k);
          d += o.glow * (0.55 + 0.9 * Math.max(0, Math.sin(time * o.a + o.p) * Math.sin(time * o.b + o.q)));
        }
        d = Math.min(1, d) ** 0.65; // more small dots
        field[k * 4] = d; field[k * 4 + 1] = hue; field[k * 4 + 2] = n1; field[k * 4 + 3] = n2;
      }
      d *= dim;
      // Quiet the field behind name
      const m = Math.max(Math.abs(px - nameX) / nameW, Math.abs(py - nameY) / nameH);
      d *= 1 - 0.8 * (1 - smooth(0.65, 1.15, m)) * (1 - zoom);
      // Quiet the field behind text
      if (zoom > 0.01 && !narrow) d *= 1 - 0.85 * zoom * (1 - smooth(textW, textW + 140, px));
      d *= 1 - 0.75 * (1 - zoom) * smooth(H - baseH - 30, H - baseH + 20, py);
      let fixed = false, hush = 1, tint = 0;

      // Sections
      for (const n of live) {
        const dx = (px - n.x) / n.r, dy = (py - n.y) / n.r, q = dx * dx + dy * dy;
        if (q > 2.2) continue;
        const dist = Math.sqrt(q), h = n.heat;
        const mx = (dx / n.size + 0.5) * S | 0, my = (dy / n.size + 0.5) * S | 0;
        if (light) { // print on the leaf
          const o = h * n.fade;
          if (o > 0.02 && dist < 1.05) {
            let c = Pond.leaf[dx + dy > 0.4 ? 2 : dx + dy < -0.4 ? 0 : 1], s = 0.6;
            if (dist < 0.98 && mx >= 0 && my >= 0 && mx < S && my < S && n.mask[my * S + mx] > 0.35) {
              const past = mx - Math.round(gap / n.r / n.size * S); 
              const rim = n.edge && my > n.edge[0] * S && my < n.edge[1] * S && !(n.mask[my * S + past] > 0.35);
              const tone = rim ? 0 : smooth(0.15, 0.92, n.tone ? toneAt(n, mx, my) : 1);
              c = Pond.tone(tone); s = mix(0.62, 0.82, Math.min(1, Math.abs(tone - 0.45) * 1.8));
            }
            s *= smooth(0.12, 0.72, clamp(0.5 + (1 - dist) * n.r / gap, 0, 1));
            if (o > 0.5) { d = s * (2 * o - 1); ink = c; } else d *= 1 - 2 * o;
          }
          hush = Math.min(hush, 1 - h * (1 - smooth(0.95, 1.4, dist)));
          continue;
        }
        const blob = Math.exp(-q * 2.2) * (0.75 + 0.35 * n2) * (1 - h);
        const pic = !(n.photo && dist > 0.98) && mx >= 0 && my >= 0 && mx < S && my < S ? n.mask[my * S + mx] * h : 0;
        const ring = Math.max(0, 1 - Math.abs(dist - 1.04) * 14) * 0.5 * h;
        const e = Math.max(blob, pic, ring) * n.fade;
        const inside = 1 - smooth(0.95, 1.4, dist);
        d *= 1 - mix(0.8, 0.88, h) * n.fade * inside;
        hush = Math.min(hush, 1 - h * inside);
        tint = Math.max(tint, smooth(0.5, 1.2, e / (d + 0.01)));
        if (n.tone && pic > 0.4) {
          d = mix(d, 0.05 + 0.95 * toneAt(n, mx, my) * (n.edge ? roundAt(n, mx, my) : 1), h * n.fade);
          hue = mix(n.hue[0], n.hue[1], clamp(0.5 + (dx + dy) * 0.45, 0, 1));
        } else if (e > d) {
          d = e;
          hue = mix(n.hue[0], n.hue[1], clamp(0.5 + (dx + dy) * 0.45, 0, 1));
          if (pic > 0.4 && !n.photo) {
            fixed = true;
            d = 0.78 + 0.22 * Math.sin(time * 2 + dx * 3 - dy * 2);
          }
        }
      }

      // Cursor interaction
      const own = tint; // part of picture
      let t = trail[k] * decay;
      if (mouse.on) {
        const dx = px - mouse.x, dy = py - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < REACH) {
          const g = (1 - dist / REACH) ** 1.5;
          if (g > t) t = g;
        }
      }
      trail[k] = t;
      if (rippling) { // glow
        const w = water[k] * hush;
        if (w > 0) t = Math.max(t, Math.min(1, w * 2.2));
        else if (!fixed) d *= Math.max(0.1, 1 + w * 3);
      }
      t *= hush;
      if (t > 0.01 && !fixed) {
        d += t * (0.3 + n1 * 0.45) * GLOW;
        tint = Math.max(tint, Math.min(1, t * 1.5));
      }

      if (sus && !light && Math.max(Math.abs(px - sus.x), Math.abs(py - sus.y)) < (SUS.size + gap) / 2) continue; // clear
      d = clamp(d * veil, 0, 1);
      const X = px * dpr, Y = py * dpr, swell = 1 + t * grow;
      let R = SIZE[0] * unit * small;
      if (light) {
        if (d < 0.04) plot(Pond.inks.length, X, Y, R);
        else plot(ink, X, Y, Math.min(0.96, d * swell) * unit);
        continue;
      }
      R = unit * mix(small, large, Math.max(own, t * 0.8)) * mix(...SIZE, d) * swell;
      const fade = Math.min(1, 0.1 + d * 0.93 + tint * 0.4) * FADES | 0;
      const color = (clamp(hue, 0, 1) * (HUES - 1) | 0) + HUES * Math.round(mix(dull, 1, tint) * VIVID);
      plot(color * (FADES + 1) + fade, X, Y, R);
    }
  }
  for (const key of used) {
    const resting = light && key === Pond.inks.length;
    ctx.globalAlpha = resting ? 0.1 : light ? 1 : key % (FADES + 1) / FADES;
    ctx.fillStyle = resting ? pen : light ? Pond.inks[key] : dyes[key / (FADES + 1) | 0];
    ctx.beginPath();
    for (let k = first[key]; k >= 0; k = chain[k]) {
      const x = dots[k * 3], y = dots[k * 3 + 1], r = dots[k * 3 + 2];
      if (r < 1) ctx.rect(x - r, y - r, r * 2, r * 2); // too small
      else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
    }
    ctx.fill();
    first[key] = -1;
  }
  ctx.beginPath();
  if (sus && !light) drawSus();
};

resize();
addEventListener('resize', resize);
document.fonts?.ready.then(resize);
addEventListener('hashchange', route);
route();
requestAnimationFrame(frame);
