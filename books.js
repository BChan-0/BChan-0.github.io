/* Bookshelf */
(() => {
  const VIZ = 'VIZ Media', PLUS = n => ['MANGA Plus', `https://mangaplus.shueisha.co.jp/titles/${n}`];
  // size, spine, google preview
  const SHELVES = [
    [
      { id: 'hungry-tide', back: true, title: 'The Hungry Tide', author: 'Amitav Ghosh', year: 2004, size: [20.3, 13.3, 2.7], spine: ['#2b2422', '#d9c64a', 'serif'],
        google: '9780618711666', link: ['Mariner Books', 'https://www.harpercollins.com/products/the-hungry-tide-amitav-ghosh'],
        notes: [] },
      { id: 'small-place', back: true, title: 'A Small Place', author: 'Jamaica Kincaid', year: 1988, size: [20.9, 13.9, 1.5], spine: ['#eeedcb', '#7d1f1d', 'serif'],
        google: '9780374527075', link: ['Farrar, Straus and Giroux', 'https://us.macmillan.com/books/9780374527075/asmallplace'],
        notes: [] },
      { id: 'americanah', back: true, title: 'Americanah', author: 'Chimamanda Ngozi Adichie', year: 2013, size: [20.3, 13.2, 3.7], spine: ['#f1efe9', '#1d2b26', 'serif'],
        google: '9780307962126', link: ['Penguin Random House', 'https://www.penguinrandomhouse.com/books/isbn/9780307455925'],
        notes: [] },
      { id: 'blame', back: true, title: 'BLAME!', author: 'Tsutomu Nihei', year: 1997, size: [20.8, 14.8, 2.9], spine: ['#f4f4f2', '#0b0b0b', 'heavy'], art: [0.3, 0.2, 0.36], manga: true, lean: 9,
        link: ['Kodansha', 'https://www.penguinrandomhouse.com/books/isbn/9781942993773'],
        notes: [] },
    ],
    [
      { id: 'kagurabachi', back: true, title: 'Kagurabachi', author: 'Takeru Hokazono', year: 2023, spine: ['#0f0d0d', '#f2efe8', 'heavy'], art: [0.42, 0.3, 0.3], free: PLUS(100274), link: [VIZ, 'https://www.viz.com/kagurabachi'],
        notes: [] },
      { id: 'haunted-peak', back: true, title: 'Haunted Peak', author: 'Ryo Minenami', year: 2026, spine: ['#7c0f3c', '#f3e9d8', 'serif'], art: [0.4, 0.14, 0.36], free: PLUS(100728), link: ['Shueisha', 'https://mangaplus.shueisha.co.jp/titles/100728'],
        notes: [] },
      { id: 'ichi', back: true, title: 'Ichi the Witch', author: 'Osamu Nishi & Shiro Usazaki', year: 2024, spine: ['#b3161c', '#ffd23e', 'heavy'], art: [0.3, 0.38, 0.4], free: PLUS(100348), link: [VIZ, 'https://www.viz.com/ichi-the-witch'],
        notes: [] },
      { id: 'spy-family', back: true, title: 'Spy x Family', author: 'Tatsuya Endo', year: 2019, spine: ['#79a7a3', '#101414', 'heavy'], art: [0.44, 0.13, 0.32], free: PLUS(100056), link: [VIZ, 'https://www.viz.com/spy-x-family'],
        notes: [] },
      { id: 'graykeith', title: 'Graykeith: Translator Daemonica', author: 'Natsuki Hokami', year: 2026, spine: ['#1d2a55', '#e9c766', 'serif'], art: [0.28, 0.3, 0.4], free: PLUS(100822), link: [VIZ, 'https://www.viz.com/shonenjump/chapters/graykeith-translator-daemonica'],
        notes: [] },
      { id: 'ruri', back: true, title: 'RuriDragon', author: 'Masaoki Shindo', year: 2022, spine: ['#f6f5f7', '#e0207c', 'heavy'], art: [0.3, 0.14, 0.4], lean: 10, google: '9781974753130', free: PLUS(100196), link: [VIZ, 'https://www.viz.com/ruridragon'],
        notes: [] },
      { id: 'bug-ego', title: 'Bug Ego', author: 'ONE & Kiyoto Shitara', year: 2023, spine: ['#0c4a50', '#d8e05a', 'heavy'], art: [0.05, 0.27, 0.42], lean: 10, free: PLUS(100394), link: [VIZ, 'https://www.viz.com/bug-ego'],
        notes: [] },
    ].map(b => ({ size: [19, 12.7, 2.1], manga: true, ...b })),
    [ // stack, bottom to top
      { id: 'unordinary', title: 'unOrdinary', author: 'uru-chan', year: 2016, size: [22.9, 15.2, 2.7], turn: 3, shift: 0, spine: ['#e8742c', '#ffffff', 'heavy'], free: ['WEBTOON', 'https://www.webtoons.com/en/super-hero/unordinary/list?title_no=679'], link: ['HarperCollins', 'https://www.harpercollins.com/products/unordinary-volume-1-uru-chan'],
        notes: [] },
      { id: 'i-love-yoo', title: 'I Love Yoo', author: 'Quimchee', year: 2017, size: [22.9, 15.2, 2.5], turn: -7, shift: 1.9, spine: ['#f59a1c', '#2a0f12', 'heavy'], free: ['WEBTOON', 'https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986'], link: ['WEBTOON', 'https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986'],
        notes: [] },
      { id: 'watf', title: 'The World After the Fall', author: 'singNsong', year: 2022, size: [21, 14.6, 2.4], turn: 6, shift: -0.6, spine: ['#31456b', '#eef2f8', 'serif'], free: ['WEBTOON', 'https://www.webtoons.com/en/action/the-world-after-the-fall/list?title_no=4011'], link: ['Yen Press', 'https://yenpress.com/series/the-world-after-the-fall'],
        notes: [] },
      { id: 'orv', title: 'Omniscient Reader’s Viewpoint', author: 'singNsong', year: 2018, size: [20.6, 14.2, 2.3], turn: -11, shift: 1.6, spine: ['#101012', '#cfd0d6', 'serif'], google: '9798400903533', link: ['Yen Press', 'https://yenpress.com/series/omniscient-reader-s-viewpoint-novel'],
        notes: [] },
    ],
  ];
  const START = [0, 3, 1.5], FONTS = { serif: 'Georgia, "Times New Roman", serif', heavy: '"Arial Black", "Helvetica Neue", Arial, sans-serif' };

  const root = document.getElementById('books');
  if (!root) return;
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const BOOKS = SHELVES.flat();
  for (const b of BOOKS) {
    b.cover = Object.assign(new Image(), { alt: '' });
    b.file = `books/covers/${b.id}.jpg`;
  }

  const fetched = async (img, src) => { // retries
    for (let n = 0; n < 4; n++) {
      img.src = n ? `${src}?again=${n}` : src;
      try { return await img.decode(); } catch { await new Promise(done => setTimeout(done, 300 * (n + 1))); }
    }
  };

  /* ---- Jackets ---- */
  const DOTS = 30; // per cm
  const jacket = (b, dots = DOTS, whole) => {
    const [h, d, t] = b.size.map(v => Math.round(v * dots)), fine = dots / DOTS, [paint, ink, font] = b.spine;
    const canvas = make('canvas', { width: d * 2 + t, height: h }), g = canvas.getContext('2d');
    g.fillStyle = paint;
    g.fillRect(0, 0, canvas.width, h);
    const [front, behind] = whole && b.manga ? [0, d + t] : [d + t, 0];
    if (whole) {
      if (b.behind?.naturalWidth) g.drawImage(b.behind, behind, 0, d, h);
      else if (b.cover.naturalWidth) { // no picture of it: soft version of the front
        const tiny = make('canvas', { width: 5, height: 7 });
        tiny.getContext('2d').drawImage(b.cover, 0, 0, 5, 7);
        g.imageSmoothingQuality = 'high';
        g.drawImage(tiny, behind, 0, d, h);
      }
    }
    if (b.cover.naturalWidth) g.drawImage(b.cover, front, 0, d, h);
    g.save();
    g.translate(d, 0);
    g.beginPath(); g.rect(0, 0, t, h); g.clip();
    g.fillStyle = paint; g.fillRect(0, 0, t, h);
    let foot = h * 0.95;
    if (b.art && b.cover.naturalWidth) {
      const [x, y, w] = b.art, { naturalWidth: W, naturalHeight: H } = b.cover, tall = t * 1.45;
      foot = h * 0.94 - tall;
      g.drawImage(b.cover, x * W, y * H, w * W, w * W * 1.45, 0, foot, t, tall);
      foot -= h * 0.02;
    }
    g.fillStyle = ink;
    g.textBaseline = 'middle';
    g.translate(t / 2, 0);
    g.rotate(Math.PI / 2);
    const room = foot - h * 0.05, small = Math.min(t * 0.27, 20 * fine), who = b.author.split(' & ').map(n => n.split(' ').at(-1)).join(' & ');
    g.font = `600 ${small}px ${FONTS.serif}`;
    const tail = g.measureText(who).width;
    g.textAlign = 'right';
    g.fillText(who, foot, 0);
    g.textAlign = 'left';
    let size = t * 0.62;
    const face = () => { g.font = `${font === 'heavy' ? 900 : 700} ${size}px ${FONTS[font]}`; };
    face();
    size *= Math.min(1, (room - tail - h * 0.04) / g.measureText(b.title).width);
    face();
    g.fillText(b.title, h * 0.05, t * 0.02);
    g.restore();
    // crease and edges
    for (const x of [d, d + t]) {
      const fade = g.createLinearGradient(x - 14 * fine, 0, x + 14 * fine, 0);
      fade.addColorStop(0, '#0000'); fade.addColorStop(0.42, '#0004'); fade.addColorStop(0.5, '#fff4'); fade.addColorStop(0.58, '#0003'); fade.addColorStop(1, '#0000');
      g.fillStyle = fade; g.fillRect(x - 14 * fine, 0, 28 * fine, h);
    }
    return canvas;
  };

  /* ---- Shelf ---- */
  const shelf = make('div', { className: 'shelf' }), view = make('canvas'), keys = make('div', { className: 'keys' });
  shelf.append(view, keys);
  let play = () => {}, ready = null;
  const setup = async () => {
    const [T] = await Promise.all([import('./vendor/three.min.js?v=2'), ...BOOKS.map(b => fetched(b.cover, b.file))]);
    const renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 1, 900);
    const sun = new T.DirectionalLight('#fff1dd', 2.5), sky = new T.HemisphereLight('#eef1ff', '#6b5040', 1.35);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    sun.shadow.normalBias = 0.05;
    sun.shadow.bias = -0.0006;
    sun.shadow.radius = 5;
    scene.add(sun, sun.target, sky);

    const solid = (points, uv, faces, material) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(faces);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, material);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    };
    const texture = canvas => {
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return map;
    };
    // outline (x, z) from y0 to y1
    const wall = (line, y0, y1, material, repeat = 1) => {
      const far = [0];
      for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      const faces = [];
      for (let i = 0; i < line.length - 1; i++) { const a = i * 2; faces.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      return solid(line.flatMap(([x, z]) => [x, y0, z, x, y1, z]), far.flatMap(f => [f / far.at(-1) * repeat, 0, f / far.at(-1) * repeat, 1]), faces, material);
    };
    const box = (x0, x1, y0, y1, z0, z1, material, tile) => {
      const p = [], uv = [], f = [];
      const side = (a, b, c, d, u, v) => { const n = p.length / 3; p.push(...a, ...b, ...c, ...d); uv.push(0, 0, u, 0, u, v, 0, v); f.push(n, n + 1, n + 2, n, n + 2, n + 3); };
      const [w, h, d] = [x1 - x0, y1 - y0, z1 - z0].map(v => v / tile);
      side([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], w, h);
      side([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], w, h);
      side([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], w, d);
      side([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], w, d);
      side([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], d, h);
      side([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], d, h);
      return solid(p, uv, f, material);
    };

    /* Wood */
    const THICK = 2.4, DEEP = 21;
    let seed = 7;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const wood = make('canvas', { width: 1024, height: 512 }), g = wood.getContext('2d');
    g.fillStyle = '#6d4526'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 900; i++) { // grain
      const y = rand() * 512, wave = rand() * 7, dark = rand();
      g.strokeStyle = dark < 0.62 ? `rgba(38,20,8,${0.05 + rand() * 0.2})` : `rgba(206,150,96,${0.03 + rand() * 0.12})`;
      g.lineWidth = 0.4 + rand() * 1.8;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 1024 * Math.PI * 2 + i) * wave);
      g.stroke();
    }
    const woodMap = texture(wood);
    woodMap.wrapS = woodMap.wrapT = T.RepeatWrapping;
    const timber = new T.MeshLambertMaterial({ map: woodMap, side: T.DoubleSide });
    const rings = make('canvas', { width: 512, height: 64 }), e = rings.getContext('2d');
    e.fillStyle = '#8a5d38'; e.fillRect(0, 0, 512, 64);
    for (let r = 6; r < 560; r += 3 + rand() * 6) { // end grain
      e.strokeStyle = `rgba(52,28,12,${0.15 + rand() * 0.35})`; e.lineWidth = 0.6 + rand() * 1.6;
      e.beginPath(); e.ellipse(250, 120, r, r * 0.5, 0, 0, 7); e.stroke();
    }
    const cut = new T.MeshLambertMaterial({ map: texture(rings), side: T.DoubleSide });
    const plank = (x0, x1, y, z) => { // rounded edges, z is front
      const r = 0.5, ring = [];
      for (const [cz, cy, from] of [[z - r, y - r, 0], [z - DEEP + r, y - r, 1], [z - DEEP + r, y - THICK + r, 2], [z - r, y - THICK + r, 3]])
        for (let i = 0; i <= 6; i++) { const a = (from + i / 6) * Math.PI / 2; ring.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      ring.push(ring[0]);
      const p = [], uv = [], f = [];
      let far = 0;
      ring.forEach(([pz, py], i) => {
        if (i) far += Math.hypot(pz - ring[i - 1][0], py - ring[i - 1][1]);
        p.push(x0, py, pz, x1, py, pz);
        uv.push(x0 / 40, far / 22, x1 / 40, far / 22);
        if (i) f.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
      });
      const end = [x1, y - THICK / 2, z - DEEP / 2], cap = [], capUv = [0.5, 0.5], capF = [];
      cap.push(...end);
      ring.forEach(([pz, py], i) => { cap.push(x1, py, pz); capUv.push((z - pz) / DEEP, (py - y + THICK) / THICK); if (i) capF.push(0, i + 1, i); });
      return [solid(p, uv, f, timber), solid(cap, capUv, capF, cut)];
    };

    /* Page edges */
    const lines = make('canvas', { width: 64, height: 8 }), l = lines.getContext('2d');
    for (let i = 0; i < 64; i++) { const v = 205 + Math.floor(rand() * 40); l.fillStyle = `rgb(${v},${v - 6},${v - 20})`; l.fillRect(i, 0, 1, 8); }
    const paper = new T.MeshLambertMaterial({ map: texture(lines) });

    /* Books */
    const build = b => {
      const [h, d, t] = b.size, r = Math.min(0.28, t / 4), arc = [];
      for (let i = 0; i <= 5; i++) arc.push([r - r * Math.cos(i / 5 * Math.PI / 2), -r + r * Math.sin(i / 5 * Math.PI / 2)]);
      const line = [[0, -d], [0, -d / 2], ...arc, ...arc.map(([x, z]) => [t - x, z]).reverse(), [t, -d / 2], [t, -d]];
      const book = new T.Group();
      book.add(wall(line, 0, h, new T.MeshLambertMaterial({ map: texture(jacket(b)), side: T.DoubleSide })), box(0.06, t - 0.06, 0.12, h - 0.12, 0.14 - d, -0.12, paper, t));
      // thin edge of the cover, top and bottom
      const inner = line.map(([x, z]) => [clamp(x, 0.07, t - 0.07), Math.min(z, -0.07)]), rim = new T.MeshLambertMaterial({ color: '#e9e5dc', side: T.DoubleSide });
      for (const y of [0.001, h - 0.001]) {
        const faces = [];
        for (let i = 0; i < line.length - 1; i++) { const a = i * 2; faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        book.add(solid(line.flatMap(([x, z], i) => [x, y, z, inner[i][0], y, inner[i][1]]), Array(line.length * 4).fill(0), faces, rim));
      }
      const outer = new T.Group();
      outer.add(book);
      scene.add(outer);
      return { b, book, outer, out: 0, h, d, t };
    };
    const rows = SHELVES.map(books => books.map(build)), all = rows.flat();
    const planks = SHELVES.map(() => new T.Group());
    for (const p of planks) scene.add(p);

    /* ---- Places ---- */
    const FRONT = -1.4, rad = Math.PI / 180;
    const TURN = 24 * rad, DIP = 12 * rad, AWAY = 125; // camera
    let W = 1, H = 1, reach = 50, floors = [];
    const spot = new T.Vector3();
    const seen = (x, y, z, w, h) => { spot.set(x, y, z).project(camera); return [(spot.x + 1) / 2 * w, (1 - spot.y) / 2 * h]; };
    const settle = () => {
      const gutter = root.getBoundingClientRect().left - root.closest('.panel').getBoundingClientRect().left, room = root.clientWidth;
      const scale = clamp(room / 30, 9.5, 12.5), heads = [21.5, 21.5, 16];
      let y = heads.reduce((a, b) => a + b + THICK, 0);
      const middle = y / 2;
      floors = heads.map(v => (y -= v + THICK, y + THICK));
      const spare = Math.max(0, room / scale - 33);
      rows.forEach((row, n) => {
        let x = START[n] + spare * [0, 0.5, 0.25][n], up = 0, before = null;
        for (const s of row) {
          s.floor = floors[n];
          if (n === 2) { // lying down
            s.flat = true;
            s.x = x + (s.b.shift || 0);
            s.y = up;
            up += s.t + 0.02;
            continue;
          }
          const lean = (s.b.lean || 0) * rad;
          if (lean && !before?.lean) x += s.h * Math.cos(lean) <= before.h ? s.h * Math.sin(lean) : before.h * Math.tan(lean);
          s.lean = lean;
          s.x = x;
          s.y = 0;
          x += s.t / Math.cos(lean) + 0.05;
          before = s;
        }
      });
      // a big square view, cut down to the shelf
      const F = 4000, cx = room / scale / 2;
      camera.fov = 2 * Math.atan(F / 2 / (scale * AWAY)) / rad;
      camera.aspect = 1;
      camera.near = 20;
      camera.far = 320;
      camera.position.set(cx + Math.sin(TURN) * Math.cos(DIP) * AWAY, middle + Math.sin(DIP) * AWAY, Math.cos(TURN) * Math.cos(DIP) * AWAY - 8);
      camera.lookAt(cx, middle, -8);
      camera.clearViewOffset();
      camera.updateMatrixWorld(true);
      const from = Math.min(...floors.map((f, n) => seen(rows[n][0].x, f, FRONT, F, F)[0]));
      let far = 10;
      for (let k = 32; k > 0.02; k /= 2) if (Math.max(...floors.flatMap(f => [seen(far + k, f, 0, F, F)[0], seen(far + k, f, -DEEP, F, F)[0]])) < from + room - 6) far += k;
      const ys = [seen(0, floors[0] + 21.3, FRONT, F, F)[1], seen(far, floors[0] + 21.3, -DEEP, F, F)[1], seen(-40, floors[2] - THICK, 0, F, F)[1], seen(far, floors[2] - THICK, 0, F, F)[1]];
      const top = Math.min(...ys) - 8;
      W = room + gutter;
      H = Math.round(Math.max(...ys) - top + 14);
      camera.setViewOffset(F, F, from - gutter, top, W, H);
      camera.updateProjectionMatrix();
      reach = far;
      for (const [n, p] of planks.entries()) {
        for (const old of [...p.children]) { old.geometry.dispose(); p.remove(old); }
        p.add(...plank(-130, far, floors[n], 0));
      }
      Object.assign(shelf.style, { marginLeft: `${-gutter}px`, width: `${W}px`, height: `${H}px` });
      renderer.setSize(W, H, false);
      sun.target.position.set(cx, middle, -8);
      sun.position.set(cx + 22, middle + 46, 60);
      const wide = Math.max(far, middle * 2) * 0.62 + 8;
      Object.assign(sun.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide, near: 1, far: 170 });
      sun.shadow.camera.updateProjectionMatrix();
    };

    /* ---- Motion ---- */
    const OUT = 3.2; // how far a book slides forward
    const SLIDE = 0.55, ROW = 1.15, HIGH = 2.1, DROP = 0.16, HOPS = [[0.15, 0.55], [0.09, 0.15]]; // seconds, cm
    const ease = v => 1 - (1 - v) ** 4;
    let began = 0, over = true, hot = null, awake = false;
    const pose = now => {
      let moving = false;
      planks.forEach((p, n) => {
        const k = clamp((now - n * ROW) / SLIDE, 0, 1);
        p.position.x = -(1 - ease(k)) * (reach + 45);
        p.visible = k > 0;
        if (k < 1) moving = true;
      });
      rows.forEach((row, n) => row.forEach((s, i) => { // a whole shelf at once
        let k = now - n * ROW - SLIDE + 0.08, up = 0, tip = s.lean || 0, spin = 0;
        const grown = clamp(k / 0.1, 0, 1);
        s.outer.visible = k > 0;
        s.outer.scale.set(1, 0.4 + 0.6 * grown, 1);
        if (k < 1) moving = true;
        if (k < DROP) { up = HIGH * (1 - (Math.max(k, 0) / DROP) ** 2); spin = (1 - Math.max(k, 0) / DROP) * (i % 2 ? 0.05 : -0.05); }
        k -= DROP;
        for (const [time, high] of HOPS) { if (k > 0 && k < time) up = 4 * high * (k / time) * (1 - k / time); k -= time; }
        if (s.lean) { // stands for a moment, then tips over
          const v = clamp((k + 0.12) / 0.26, 0, 1), back = clamp((k - 0.14) / 0.18, 0, 1);
          tip = s.lean * (v * v - 0.12 * Math.sin(back * Math.PI));
        }
        s.outer.position.set(s.x, s.floor + s.y + up, FRONT);
        s.outer.rotation.set(0, 0, 0);
        s.book.position.set(0, 0, 0);
        if (s.flat) {
          s.outer.position.x += s.h / 2;
          s.outer.position.z -= s.d / 2;
          s.outer.rotation.y = (s.b.turn + spin * 50) * rad;
          s.book.rotation.z = Math.PI / 2;
          s.book.position.set(s.h / 2, 0, s.d / 2);
        } else s.outer.rotation.z = tip + spin;
        const to = s === hot ? 1 : 0;
        s.out += (to - s.out) * (calm.matches ? 1 : 0.2);
        if (Math.abs(to - s.out) > 0.004) moving = true; else s.out = to;
        s.book.position.z += s.out * OUT;
      }));
      return moving;
    };
    const corner = new T.Vector3();
    const outline = s => { // the spine on the page
      s.outer.updateWorldMatrix(true, true);
      return [[0, 0], [s.t, 0], [s.t, s.h], [0, s.h]].map(([x, y]) => {
        s.book.localToWorld(corner.set(x, y, 0)).project(camera);
        return [(corner.x + 1) / 2 * W, (1 - corner.y) / 2 * H];
      });
    };
    const pin = () => all.forEach(s => {
      const quad = outline(s), xs = quad.map(p => p[0]), ys = quad.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
      Object.assign(s.key.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(...xs) - x}px`, height: `${Math.max(...ys) - y}px` });
    });
    const draw = time => {
      const now = over ? 99 : (time - began) / 1000, moving = pose(now);
      if (!over && now > ROW * 2 + SLIDE + 1.1) over = true;
      renderer.render(scene, camera);
      if (moving || !over) requestAnimationFrame(draw);
      else { awake = false; pin(); }
    };
    const wake = () => { if (!awake) { awake = true; requestAnimationFrame(draw); } };
    const heat = s => { if (s !== hot) { hot = s; view.style.cursor = s ? 'pointer' : ''; view.title = s ? `${s.b.title}, ${s.b.author}` : ''; wake(); } };
    const eye = new T.Vector3(), aim = new T.Vector3();
    const under = e => { // the nearest book along the line of sight
      const r = view.getBoundingClientRect(), x = (e.clientX - r.x) / r.width * 2 - 1, y = 1 - (e.clientY - r.y) / r.height * 2;
      let found = null, near = Infinity;
      for (const s of all) {
        s.outer.updateWorldMatrix(true, true);
        s.book.worldToLocal(eye.copy(camera.position));
        s.book.worldToLocal(aim.set(x, y, 0.5).unproject(camera)).sub(eye).normalize();
        let a = 0, b = Infinity;
        for (const [axis, low, high] of [['x', 0, s.t], ['y', 0, s.h], ['z', -s.d - (s === hot ? s.out * OUT : 0), 0]]) { // where it came from counts too
          const one = (low - eye[axis]) / aim[axis], two = (high - eye[axis]) / aim[axis];
          a = Math.max(a, Math.min(one, two));
          b = Math.min(b, Math.max(one, two));
        }
        if (a < b && a < near) { near = a; found = s; }
      }
      return found;
    };
    view.addEventListener('pointermove', e => { if (over && e.pointerType === 'mouse') heat(under(e)); });
    view.addEventListener('pointerleave', () => heat(null));
    view.addEventListener('click', e => { const s = over && under(e); if (s) { heat(null); read(s.b, s.key); } });
    keys.replaceChildren(...all.map(s => {
      s.key = make('button', { type: 'button' });
      s.key.setAttribute('aria-label', `${s.b.title} by ${s.b.author}`);
      s.key.addEventListener('focus', () => { if (s.key.matches(':focus-visible')) heat(s); });
      s.key.addEventListener('blur', () => heat(null));
      s.key.addEventListener('click', () => read(s.b, s.key));
      return s.key;
    }));
    let size = 0;
    new ResizeObserver(() => { if (root.clientWidth && root.clientWidth !== size) { size = root.clientWidth; settle(); wake(); } }).observe(root);
    size = root.clientWidth;
    settle();
    play = () => { began = performance.now(); over = calm.matches; wake(); };
  };
  const plain = () => { // no 3D here
    shelf.classList.add('plain');
    keys.replaceChildren(...BOOKS.map(b => {
      const key = make('button', { type: 'button', textContent: b.title });
      key.addEventListener('click', () => read(b, key));
      return key;
    }));
  };

  /* ---- Open book ---- */
  const stage = make('div', { className: 'stage', tabIndex: -1 }), named = make('div', { className: 'named' }), free = make('p');
  const control = (textContent, label, run) => {
    const b = make('button', { type: 'button', textContent });
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', run);
    return b;
  };
  const other = by => { const i = (BOOKS.indexOf(book) + by + BOOKS.length) % BOOKS.length; read(BOOKS[i], keys.children[i]); };
  const room = make('dialog', { id: 'library' }, stage, make('div', { className: 'controls' }, named,
    make('div', {}, control('←', 'Previous book', () => other(-1)), control('→', 'Next book', () => other(1))),
    make('div', {}, free, control('Exit', '', () => room.close()))));
  document.body.append(room);
  const go = ([name, href], words = name) => make('a', { href, target: '_blank', rel: 'noopener', textContent: words });
  let book, from, web = null, model = null, way = 1, turned = 0, visit = 0;

  const read = async (b, key) => {
    const mine = ++visit;
    [book, from, turned] = [b, key, 0];
    way = b.manga ? -1 : 1; // right to left
    room.setAttribute('aria-label', `${b.title} by ${b.author}`);
    const title = go(b.link, b.title);
    title.title = `${b.title} at ${b.link[0]}`;
    named.replaceChildren(make('p', {}, title, ` (${b.year})`), make('p', { textContent: b.author }));
    free.replaceChildren(...(b.free ? [go(b.free, `Free chapters on ${b.free[0]}`)] : []));
    if (!room.open) room.showModal();
    stage.focus();
    if (b.back && !b.behind) await fetched(b.behind = new Image(), b.file.replace('.jpg', '-back.jpg'));
    model ||= await start();
    if (mine === visit && room.open) model.load();
  };

  // same model as the yearbook, in cm
  const start = async () => {
    const T = await import('./vendor/three.min.js?v=2');
    const canvas = make('canvas'), spread = make('div', { className: 'spread' });
    stage.replaceChildren(canvas, spread);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(10, 1, 1, 900), sun = new T.DirectionalLight('#fff', 0.47 * Math.PI);
    sun.position.set(-0.25, 0.35, 1);
    scene.add(new T.AmbientLight('#fff', 0.55 * Math.PI), sun);
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const CLOSED = Math.PI / 2, LEAVES = 240, TURN = 0.6, STEPS = 36, SLICES = 6, THICK = 0.12, ROOT = THICK + 0.03;
    const turnedBy = (x, y) => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), x).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y));
    const FLAT = new T.Quaternion(), REST = { left: turnedBy(0.28, CLOSED + 0.45), right: turnedBy(0.28, -CLOSED - 0.45) }; // which cover faces you
    const q = REST.left.clone(), qTo = q.clone();
    const meshes = [];
    let bound = null, PAGE, BOARD, SPINE, BLOCK, along, REACH, parts;
    let fold = CLOSED, foldTo = CLOSED, at = 0, turn = null, w = 1, h = 1, single = false, stale = true, awake = false, last = 0, end = false, scale = 1;

    /* Shapes */
    const surface = (points, faces, uv, material) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points * 3), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(faces);
      const mesh = new T.Mesh(g, material);
      mesh.frustumCulled = false;
      bound.add(mesh);
      meshes.push(mesh);
      return mesh;
    };
    const grid = (rows, cols, from = 0) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = from + r * (cols + 1) + c, b = a + cols + 1; out.push(a, b, a + 1, b, b + 1, a + 1); }
      return out;
    };
    const place = (mesh, points) => {
      const p = mesh.geometry.attributes.position;
      points.forEach(([x, y, z], i) => p.setXYZ(i, x, y, z));
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    };
    const curve = (under, tilt) => {
      const c = Math.cos(tilt), s = Math.sin(tilt), dip = Math.min(0.15, under * 0.4) * c;
      return along.map(l => {
        const out = mix(ROOT + l, (BLOCK - SPINE) / 2 - under + l * REACH / PAGE.w, c), high = THICK + 0.01 + under - dip * (1 - smooth(0, 0.8, l));
        return [SPINE / 2 + out * c - high * s, out * s + high * c];
      });
    };
    const lines = make('canvas', { width: 4, height: 512 }), ink = lines.getContext('2d');
    for (let i = 0; i < 128; i++) { const v = 250 - (i * 37 % 11) * 4; ink.fillStyle = `rgb(${v},${v - 5},${v - 18})`; ink.fillRect(0, i * 4, 4, 4); }
    const map = source => {
      const m = new T.CanvasTexture(source);
      m.colorSpace = T.SRGBColorSpace;
      m.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return m;
    };
    const edgeMap = map(lines), paint = (props, side = T.DoubleSide) => new T.MeshLambertMaterial({ side, ...props });

    const assemble = () => {
      if (bound) {
        for (const m of meshes.splice(0)) { m.geometry.dispose(); if (m.material.map && m.material.map !== edgeMap) m.material.map.dispose(); m.material.dispose(); }
        scene.remove(bound);
      }
      bound = new T.Group();
      scene.add(bound);
      const [tall, deep, thick] = book.size;
      PAGE = { w: deep - 0.25, h: tall - 0.3 };
      BOARD = { w: deep, h: tall };
      SPINE = thick;
      BLOCK = thick - THICK * 2 - 0.06;
      along = Array.from({ length: STEPS + 1 }, (_, j) => PAGE.w * (j / STEPS) ** 1.7);
      REACH = PAGE.w + (SPINE - BLOCK) / 2 + ROOT;

      const wrap = map(jacket(book, 60, true)), art = paint({ map: wrap }), card = paint({ color: '#e9e5dc' }), lining = paint({ color: '#f4f1ea' });
      const sheet = facing => {
        const mesh = surface((STEPS + 1) * 2, grid(STEPS, 1), Array((STEPS + 1) * 4).fill(0), paint({ color: '#fbf9f4', vertexColors: true }, facing));
        mesh.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(along.flatMap(l => Array(6).fill(mix(0.7, 1, smooth(-0.2, 1, l))))), 3));
        return mesh;
      };
      const drape = (mesh, line) => place(mesh, line.flatMap(([x, z]) => [[x, -PAGE.h / 2, z], [x, PAGE.h / 2, z]]));
      const half = sign => {
        const row = STEPS + 1, one = row * (SLICES + 1), side = 2 * (SLICES + 1), uv = [];
        for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) for (let j = 0; j <= STEPS; j++) uv.push(0, e / SLICES);
        for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) uv.push(0, e / SLICES, 1, e / SLICES);
        const edges = surface(one * 2 + side * 2, [...grid(SLICES, STEPS), ...grid(SLICES, STEPS, one), ...grid(SLICES, 1, one * 2), ...grid(SLICES, 1, one * 2 + side)], uv, paint({ map: edgeMap }));
        const page = sheet(T.DoubleSide);
        return leaves => {
          edges.visible = page.visible = leaves > 0;
          if (!leaves) return null;
          const slices = Array.from({ length: SLICES + 1 }, (_, e) => curve(BLOCK * leaves / LEAVES * e / SLICES, fold).map(([x, z]) => [x * sign, z])), points = [];
          for (const y of [PAGE.h / 2, -PAGE.h / 2]) for (const s of slices) for (const [x, z] of s) points.push([x, y, z]);
          for (const j of [STEPS, 0]) for (const s of slices) points.push([s[j][0], -PAGE.h / 2, s[j][1]], [s[j][0], PAGE.h / 2, s[j][1]]);
          place(edges, points);
          drape(page, slices[SLICES]);
          return slices[SLICES][0];
        };
      };
      const [cw, ct] = [deep / (deep * 2 + thick), thick / (deep * 2 + thick)]; // shares of the jacket
      const cover = sign => {
        const g = new T.Group(), H = BOARD.h / 2, k = THICK, held = bound;
        held.add(g);
        const put = (points, material, uv = Array(points.length * 2).fill(0)) => { const m = surface(points.length, grid(points.length / 2 - 1, 1), uv, material); place(m, points); g.add(m); };
        const ls = [0, 0.25, 0.4, 0.55, BOARD.w * 0.5, BOARD.w - 0.05, BOARD.w], dip = l => (l === 0.4 ? 0.04 : l === BOARD.w ? 0.03 : 0);
        put(ls.flatMap(l => [[l * sign, -H, dip(l)], [l * sign, H, dip(l)]]), art, ls.flatMap(l => { const u = sign > 0 ? cw * (1 - l / BOARD.w) : cw + ct + cw * l / BOARD.w; return [u, 0, u, 1]; }));
        put([[BOARD.w * sign, -H, 0.03], [BOARD.w * sign, H, 0.03], [BOARD.w * sign, -H, k], [BOARD.w * sign, H, k]], card);
        for (const y of [-H, H]) put(ls.flatMap(l => [[l * sign, y, dip(l)], [l * sign, y, k]]), card);
        put([[0, -H, k], [0, H, k], [BOARD.w * sign, -H, k], [BOARD.w * sign, H, k]], lining);
        g.position.x = sign * SPINE / 2;
        return () => { g.rotation.y = -sign * fold; };
      };
      const covers = [cover(-1), cover(1)], left = half(-1), right = half(1), s = SPINE / 2, H = BOARD.h / 2;
      const back = surface(4, grid(1, 1), [cw + ct, 0, cw + ct, 1, cw, 0, cw, 1], art), inner = surface(4, grid(1, 1), Array(8).fill(0), lining);
      place(back, [[-s, -H, 0], [-s, H, 0], [s, -H, 0], [s, H, 0]]);
      place(inner, [[-s, -H, THICK], [-s, H, THICK], [s, -H, THICK], [s, H, THICK]]);
      const recto = sheet(T.FrontSide), verso = sheet(T.BackSide);
      parts = () => {
        for (const c of covers) c();
        left(turn ? turn.lo : at);
        right(LEAVES - (turn ? turn.hi : at));
        recto.visible = verso.visible = !!turn;
        if (turn) {
          const ease = turn.p * turn.p * (3 - 2 * turn.p), lift = Math.sin(Math.PI * ease);
          const a = curve(BLOCK * (1 - turn.lo / LEAVES), fold), b = curve(BLOCK * turn.hi / LEAVES, fold), rx = mix(a[0][0], -b[0][0], ease), rz = mix(a[0][1], b[0][1], ease);
          const line = along.map((l, j) => {
            if (!j) return [rx, rz];
            const [ax, az] = [a[j][0] - a[0][0], a[j][1] - a[0][1]], [bx, bz] = [b[j][0] - b[0][0], b[j][1] - b[0][1]];
            const t = clamp(ease + lift * (turn.to ? 1 : -1) * 0.13 * (l / PAGE.w * 2 - 1), 0, 1), angle = mix(Math.atan2(az, ax), Math.PI - Math.atan2(bz, bx), t), r = mix(Math.hypot(ax, az), Math.hypot(bx, bz), t);
            return [rx + r * Math.cos(angle), rz + r * Math.sin(angle) + 0.01];
          });
          drape(recto, line);
          drape(verso, line);
        }
        bound.position.z = mix(-0.2, -BOARD.w / 2, Math.sin(fold));
      };
    };

    /* Drawing */
    const isOpen = () => foldTo === 0;
    const distance = () => {
      const open = 1 - fold / CLOSED, askew = open * smooth(0.12, 1, q.angleTo(FLAT));
      const fitW = mix((BOARD.w + SPINE) * 1.3, single ? PAGE.w + 1 : BOARD.w * 2 + SPINE + 1, open) + askew * 8, fitH = mix(BOARD.h * 1.22, BOARD.h + 0.8, open) + askew * 8;
      return Math.max(fitH, fitW / (w / h)) / (2 * Math.tan(camera.fov * Math.PI / 360));
    };
    const gutter = () => BLOCK * (at / LEAVES - 0.5), width = () => PAGE.w + (SPINE - BLOCK) / 2 + ROOT;
    const middle = () => (single ? gutter() + way * width() / 2 : 0) * (1 - fold / CLOSED);
    const settled = () => isOpen() && fold < 0.012 && !turn && q.angleTo(FLAT) < 0.012;
    const lay = () => { // page contents over the paper
      spread.classList.toggle('shown', settled());
      if (settled()) spread.style.transform = `translate(-50%, -50%) translateX(${(gutter() - middle() + (single ? way * width() / 2 : 0)) * scale}px)`;
    };
    const wake = () => { if (!awake) { awake = true; last = 0; requestAnimationFrame(draw); } };
    const draw = now => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const pull = rate => (calm.matches ? 1 : 1 - Math.exp(-rate * dt));
      let busy = false;
      if (fold !== foldTo) { fold = Math.abs(fold - foldTo) < 0.002 ? foldTo : mix(fold, foldTo, pull(7)); busy = stale = true; }
      if (q.angleTo(qTo) > 0.0015) { q.slerp(qTo, pull(7)); busy = true; } else q.copy(qTo);
      if (turn) {
        turn.p = clamp(turn.p + (turn.to ? 1 : -1) * (calm.matches ? 1 : dt / TURN), 0, 1);
        if (turn.p === turn.to) turn = null;
        busy = stale = true;
      }
      if (stale) { parts(); stale = false; }
      scene.quaternion.copy(q);
      const d = distance();
      camera.position.set(middle(), 0, d);
      camera.near = Math.max(1, d - 60);
      camera.far = d + 60;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      lay();
      if (busy) requestAnimationFrame(draw); else awake = false;
    };

    /* Moving through it */
    const jump = n => { if (n === at) return; turn = { lo: Math.min(at, n), hi: Math.max(at, n), p: n > at ? 0 : 1, to: n > at ? 1 : 0 }; at = n; };
    const openUp = () => { foldTo = 0; qTo.copy(FLAT); wake(); };
    const shut = to => { foldTo = CLOSED; end = to === 'end'; qTo.copy(REST[(way > 0) !== end ? 'left' : 'right']); lay(); wake(); };
    const step = right => {
      const to = right * way;
      if (!isOpen()) { if (end === (to < 0)) openUp(); return; }
      if (turn) turn = null;
      const flat = q.angleTo(FLAT) < 0.3;
      qTo.copy(FLAT);
      if (!flat) return wake();
      if (web && !web.contentWindow?.ready) return void (to < 0 && shut('start'));
      const moved = web ? web.contentWindow.flip(to) : turned + to >= 0 && turned + to < spread.children.length;
      if (!moved) return shut(to < 0 ? 'start' : 'end');
      turned += to;
      if (!web) spread.dataset.at = turned;
      jump(at + to * way);
      stale = true;
      spread.classList.remove('shown');
      wake();
    };
    const resize = () => {
      const s = stage.getBoundingClientRect();
      if (!s.width || !s.height || !book || !bound) return;
      const was = single;
      [w, h] = [s.width, s.height];
      single = w < 620;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const [f, r] = [fold, q.clone()];
      [fold] = [0]; q.copy(FLAT);
      scale = h / (2 * Math.tan(camera.fov * Math.PI / 360) * (distance() + 0.2 - THICK - BLOCK * 0.8));
      fold = f; q.copy(r);
      Object.assign(spread.style, { width: `${Math.round(width() * scale) * (single ? 1 : 2)}px`, height: `${Math.round(PAGE.h * scale)}px` });
      if (single !== was) fill();
      stale = true;
      wake();
    };
    const fill = () => {
      turned = 0;
      web = null;
      at = way > 0 ? 0 : LEAVES;
      turn = null;
      spread.className = `spread${way < 0 ? ' rtl' : ''}${single ? ' single' : ''}`;
      spread.dataset.at = 0;
      if (book.google) {
        web = make('iframe', { src: `books/preview.html?isbn=${book.google}${way < 0 ? '&rtl' : ''}${single ? '&single' : ''}`, title: `Preview of ${book.title} from Google Books` });
        spread.replaceChildren(web);
      } else {
        spread.replaceChildren(make('div', { className: 'page' }, make('h4', { textContent: book.title }), make('p', { textContent: book.author }), make('p', { textContent: book.link[0] })),
          make('div', { className: 'page' }, make('p', {}, go(book.free || book.link, book.free ? `Read free chapters on ${book.free[0]}` : `Find it at ${book.link[0]}`))));
      }
    };
    const load = () => {
      [fold, foldTo, end] = [CLOSED, CLOSED, false];
      qTo.copy(REST[way > 0 ? 'left' : 'right']);
      q.copy(qTo);
      assemble();
      single = stage.clientWidth < 620;
      fill();
      resize();
    };
    new ResizeObserver(resize).observe(stage);

    /* Mouse and touch */
    let press = null;
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('a, iframe')) return;
      stage.setPointerCapture(e.pointerId);
      press = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, far: false };
    });
    stage.addEventListener('pointermove', e => {
      if (!press) return;
      if (!press.far && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
      press.far = true;
      stage.classList.add('held');
      const rate = 2.8 / Math.min(w, h), dx = (e.clientX - press.px) * rate, dy = (e.clientY - press.py) * rate, by = Math.hypot(dx, dy);
      [press.px, press.py] = [e.clientX, e.clientY];
      if (!by) return;
      const r = new T.Quaternion().setFromAxisAngle(new T.Vector3(dy / by, dx / by, 0), by);
      qTo.premultiply(r).normalize();
      q.premultiply(r).normalize();
      wake();
    });
    const release = e => {
      if (!press) return;
      const { far } = press;
      press = null;
      stage.classList.remove('held');
      if (far) { if (isOpen() && q.angleTo(FLAT) < 0.3) qTo.copy(FLAT); return wake(); }
      if (e.type === 'pointercancel') return;
      const r = stage.getBoundingClientRect();
      if (!isOpen()) return openUp();
      step(e.clientX < r.x + r.width / 2 ? -1 : 1);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('keydown', e => { if (!isOpen() && e.target === stage && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openUp(); } });
    return { load, step };
  };

  addEventListener('message', e => { // from the Google pages
    if (e.origin !== location.origin || !web || e.source !== web.contentWindow) return;
    if (e.data === 'Escape') room.close();
    else model?.step(e.data === 'left' ? -1 : 1);
  });
  room.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples
  room.addEventListener('close', () => { if (room.open) return; visit++; web?.remove(); web = null; from?.focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if (!room.open) return;
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') model?.step(1);
    if (e.key === 'ArrowLeft') model?.step(-1);
  }, true);
  addEventListener('hashchange', () => { if (room.open) room.close(); });

  /* ---- Tabs ---- */
  const cards = document.getElementById('tab-pokemon'), panel = root.closest('.panel');
  const tabs = ['Pokémon', 'Reading'].map(textContent => make('button', { type: 'button', textContent }));
  let shown = null;
  const choose = books => {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', !!i === books));
    cards.hidden = books;
    root.hidden = !books;
    if (shown === books) return;
    shown = books;
    if (books) (ready ||= setup().catch(error => { console.error(error); plain(); })).then(() => { if (shown) play(); });
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    history.replaceState(null, '', i ? '#books' : '#fun');
    choose(!!i);
  }));
  const follow = () => { if (panel.classList.contains('on')) choose(location.hash === '#books'); else shown = null; };
  addEventListener('hashchange', follow);
  cards.before(make('div', { className: 'picks tabs' }, ...tabs));
  root.replaceChildren(shelf);
  root.hidden = true;
  choose(panel.classList.contains('on') && location.hash === '#books');
})();
