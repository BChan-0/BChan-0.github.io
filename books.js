/* Bookshelf */
(() => {
  const VIZ = 'VIZ Media', PLUS = n => ['MANGA Plus', `https://mangaplus.shueisha.co.jp/titles/${n}`];
  // size: height, depth, thickness in cm. spine: background, ink, font. art: piece of the cover on the spine (x, y, width). google: ISBN with a preview
  const SHELVES = [
    [
      { id: 'hungry-tide', title: 'The Hungry Tide', author: 'Amitav Ghosh', year: 2004, size: [20.3, 13.3, 2.7], spine: ['#2b2422', '#d9c64a', 'serif'],
        google: '9780618711666', link: ['Mariner Books', 'https://www.harpercollins.com/products/the-hungry-tide-amitav-ghosh'],
        notes: [] },
      { id: 'small-place', title: 'A Small Place', author: 'Jamaica Kincaid', year: 1988, size: [20.9, 13.9, 1.5], spine: ['#eeedcb', '#7d1f1d', 'serif'],
        google: '9780374527075', link: ['Farrar, Straus and Giroux', 'https://us.macmillan.com/books/9780374527075/asmallplace'],
        notes: [] },
      { id: 'americanah', title: 'Americanah', author: 'Chimamanda Ngozi Adichie', year: 2013, size: [20.3, 13.2, 3.7], spine: ['#f1efe9', '#1d2b26', 'serif'],
        google: '9780307962126', link: ['Penguin Random House', 'https://www.penguinrandomhouse.com/books/isbn/9780307455925'],
        notes: [] },
      { id: 'blame', title: 'BLAME!', author: 'Tsutomu Nihei', year: 1997, size: [24.6, 17.6, 3], spine: ['#f4f4f2', '#0b0b0b', 'heavy'], art: [0.3, 0.2, 0.36], manga: true, lean: 9,
        link: ['Kodansha', 'https://www.penguinrandomhouse.com/books/isbn/9781942993773'],
        notes: [] },
    ],
    [
      { id: 'kagurabachi', title: 'Kagurabachi', author: 'Takeru Hokazono', year: 2023, spine: ['#0f0d0d', '#f2efe8', 'heavy'], art: [0.42, 0.3, 0.3], free: PLUS(100274), link: [VIZ, 'https://www.viz.com/kagurabachi'],
        notes: [] },
      { id: 'haunted-peak', title: 'Haunted Peak', author: 'Ryo Minenami', year: 2026, spine: ['#7c0f3c', '#f3e9d8', 'serif'], art: [0.4, 0.14, 0.36], free: PLUS(100728), link: ['Shueisha', 'https://mangaplus.shueisha.co.jp/titles/100728'],
        notes: [] },
      { id: 'ichi', title: 'Ichi the Witch', author: 'Osamu Nishi & Shiro Usazaki', year: 2024, spine: ['#b3161c', '#ffd23e', 'heavy'], art: [0.3, 0.38, 0.4], free: PLUS(100348), link: [VIZ, 'https://www.viz.com/ichi-the-witch'],
        notes: [] },
      { id: 'spy-family', title: 'Spy x Family', author: 'Tatsuya Endo', year: 2019, spine: ['#79a7a3', '#101414', 'heavy'], art: [0.44, 0.13, 0.32], free: PLUS(100056), link: [VIZ, 'https://www.viz.com/spy-x-family'],
        notes: [] },
      { id: 'graykeith', title: 'Graykeith: Translator Daemonica', author: 'Natsuki Hokami', year: 2026, spine: ['#1d2a55', '#e9c766', 'serif'], art: [0.28, 0.3, 0.4], free: PLUS(100822), link: [VIZ, 'https://www.viz.com/shonenjump/chapters/graykeith-translator-daemonica'],
        notes: [] },
      { id: 'ruri', title: 'RuriDragon', author: 'Masaoki Shindo', year: 2022, spine: ['#f6f5f7', '#e0207c', 'heavy'], art: [0.3, 0.14, 0.4], lean: 10, google: '9781974753130', free: PLUS(100196), link: [VIZ, 'https://www.viz.com/ruridragon'],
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
  const START = [0.5, 5, 3], FONTS = { serif: 'Georgia, "Times New Roman", serif', heavy: '"Arial Black", "Helvetica Neue", Arial, sans-serif' };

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

  /* ---- Jackets: back, spine and front in one picture ---- */
  const DOTS = 30; // per cm
  const jacket = b => {
    const [h, d, t] = b.size.map(v => Math.round(v * DOTS)), [paint, ink, font] = b.spine;
    const canvas = make('canvas', { width: d * 2 + t, height: h }), g = canvas.getContext('2d');
    g.fillStyle = paint;
    g.fillRect(0, 0, canvas.width, h);
    if (b.cover.naturalWidth) g.drawImage(b.cover, b.manga ? 0 : d + t, 0, d, h);
    g.save();
    g.translate(d, 0);
    g.beginPath(); g.rect(0, 0, t, h); g.clip();
    g.fillStyle = paint; g.fillRect(0, 0, t, h);
    let foot = h * 0.95;
    if (b.art && b.cover.naturalWidth) { // a bit of the cover near the bottom, like the real ones
      const [x, y, w] = b.art, { naturalWidth: W, naturalHeight: H } = b.cover, tall = t * 1.45;
      foot = h * 0.94 - tall;
      g.drawImage(b.cover, x * W, y * H, w * W, w * W * 1.45, 0, foot, t, tall);
      foot -= h * 0.02;
    }
    g.fillStyle = ink;
    g.textBaseline = 'middle';
    g.translate(t / 2, 0);
    g.rotate(Math.PI / 2);
    const room = foot - h * 0.05, small = Math.min(t * 0.27, 20), who = b.author.split(' & ').map(n => n.split(' ').at(-1)).join(' & ');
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
    // crease beside the spine, and worn edges
    for (const x of [d, d + t]) {
      const fade = g.createLinearGradient(x - 14, 0, x + 14, 0);
      fade.addColorStop(0, '#0000'); fade.addColorStop(0.42, '#0004'); fade.addColorStop(0.5, '#fff4'); fade.addColorStop(0.58, '#0003'); fade.addColorStop(1, '#0000');
      g.fillStyle = fade; g.fillRect(x - 14, 0, 28, h);
    }
    b.strip = make('canvas', { width: t, height: h });
    b.strip.getContext('2d').drawImage(canvas, d, 0, t, h, 0, 0, t, h);
    return canvas;
  };

  /* ---- Shelf ---- */
  const shelf = make('div', { className: 'shelf' }), view = make('canvas'), keys = make('div', { className: 'keys' });
  shelf.append(view, keys);
  let play = () => {}, ready = null;
  const setup = async () => {
    const [T] = await Promise.all([import('./vendor/three.min.js?v=2'), ...BOOKS.map(b => { b.cover.src = b.file; return b.cover.decode().catch(() => {}); })]);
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
    // Pulls an outline (x, z) up from y0 to y1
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
    const timber = new T.MeshLambertMaterial({ map: woodMap });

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
    const THICK = 2, FRONT = -0.9, DEEP = 19, rad = Math.PI / 180;
    let W = 1, H = 1, scale = 11.5, floors = [], left = 0;
    const settle = () => {
      const gutter = root.getBoundingClientRect().left - root.closest('.panel').getBoundingClientRect().left;
      W = root.clientWidth + gutter;
      scale = clamp(root.clientWidth / 31, 9, 12);
      left = gutter / scale;
      const heads = [27, 21.5, 13.5]; // room above each plank
      const tall = heads.reduce((a, b) => a + b + THICK, 0) + 1.5;
      H = tall * scale;
      let y = tall;
      floors = heads.map(v => (y -= v + THICK, y + THICK));
      const spare = Math.max(0, root.clientWidth / scale - 34);
      rows.forEach((row, n) => {
        let x = left + START[n] + spare * [0, 0.45, 0.2][n], up = 0, before = null;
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
      for (const [n, p] of planks.entries()) {
        for (const old of [...p.children]) { old.geometry.dispose(); p.remove(old); }
        p.add(box(-4, W / scale - 0.4, floors[n] - THICK, floors[n], FRONT - DEEP + 1.6, FRONT + 1.6, timber, 24));
      }
      Object.assign(shelf.style, { marginLeft: `${-gutter}px`, width: `${W}px`, height: `${H}px` });
      renderer.setSize(W, H, false);
      const far = H / scale / 2 / Math.tan(camera.fov * Math.PI / 360);
      camera.aspect = W / H;
      camera.position.set(W / scale / 2, tall / 2, far);
      camera.near = far - 60;
      camera.far = far + 60;
      camera.updateProjectionMatrix();
      sun.target.position.set(W / scale / 2, tall / 2, -6);
      sun.position.set(W / scale / 2 - 26, tall / 2 + 38, 62);
      const reach = Math.max(W / scale, tall) * 0.62 + 8;
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 190 });
      sun.shadow.camera.updateProjectionMatrix();
    };

    /* ---- Motion ---- */
    const DROP = 0.42, HOPS = [[0.24, 1.5], [0.13, 0.35]], ORDER = [1.9, 0.95, 0]; // the bottom shelf fills first
    const ease = v => 1 - (1 - v) ** 4;
    let began = 0, over = true, hot = null, awake = false, last = 0;
    const pose = now => {
      let moving = false;
      planks.forEach((p, n) => {
        const k = clamp((now - ORDER[n]) / 0.55, 0, 1);
        p.position.x = -(1 - ease(k)) * (W / scale + 6);
        p.visible = k > 0;
        if (k < 1) moving = true;
      });
      rows.forEach((row, n) => row.forEach((s, i) => {
        let k = now - ORDER[n] - 0.42 - i * 0.12, up = 0, tip = s.lean || 0, spin = 0;
        s.outer.visible = k > 0;
        if (k < 1.4) moving = true;
        if (k < DROP) { up = 30 * (1 - (Math.max(k, 0) / DROP) ** 2); spin = (1 - Math.max(k, 0) / DROP) * (i % 2 ? 0.16 : -0.13); }
        k -= DROP;
        for (const [time, high] of HOPS) { if (k > 0 && k < time) up = 4 * high * (k / time) * (1 - k / time); k -= time; }
        if (s.lean) { // stands for a moment, then tips over
          const v = clamp((k + 0.1) / 0.34, 0, 1), back = clamp((k - 0.24) / 0.2, 0, 1);
          tip = s.lean * (v * v - 0.14 * Math.sin(back * Math.PI));
        }
        s.outer.position.set(s.x, s.floor + s.y + up, FRONT);
        s.outer.rotation.set(0, 0, 0);
        s.book.position.set(0, 0, 0);
        if (s.flat) {
          s.outer.position.x += s.h / 2;
          s.outer.position.z -= s.d / 2;
          s.outer.rotation.y = (s.b.turn + spin * 60) * rad;
          s.book.rotation.z = Math.PI / 2;
          s.book.position.set(s.h / 2, 0, s.d / 2);
        } else s.outer.rotation.z = tip + spin;
        const to = s === hot ? 1 : 0;
        s.out += (to - s.out) * (calm.matches ? 1 : 0.2);
        if (Math.abs(to - s.out) > 0.004) moving = true; else s.out = to;
        s.book.position.z += s.out * 3.2;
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
      s.quad = outline(s);
      const xs = s.quad.map(p => p[0]), ys = s.quad.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
      Object.assign(s.key.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(...xs) - x}px`, height: `${Math.max(...ys) - y}px` });
    });
    const draw = time => {
      const now = over ? 99 : (time - began) / 1000, moving = pose(now);
      if (!over && now > 4.6) over = true;
      renderer.render(scene, camera);
      if (moving || !over) requestAnimationFrame(draw);
      else { awake = false; pin(); }
    };
    const wake = () => { if (!awake) { awake = true; requestAnimationFrame(draw); } };
    const heat = s => { if (s !== hot) { hot = s; view.style.cursor = s ? 'pointer' : ''; view.title = s ? `${s.b.title}, ${s.b.author}` : ''; wake(); } };
    const under = e => {
      const r = view.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y;
      return all.find(s => s.quad?.every(([ax, ay], i) => { const [bx, by] = s.quad[(i + 1) % 4]; return (bx - ax) * (y - ay) - (by - ay) * (x - ax) <= 0; })) || null;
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
  const stage = make('div', { className: 'stage', tabIndex: -1 }), aside = make('div', { className: 'about' });
  const caption = make('p'), control = (textContent, label, run) => {
    const b = make('button', { type: 'button', textContent });
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', run);
    return b;
  };
  caption.setAttribute('aria-live', 'polite');
  const back = control('←', 'Page to the left', () => step(-1)), on = control('→', 'Page to the right', () => step(1));
  const room = make('dialog', { id: 'library' }, stage, aside, make('div', { className: 'controls' }, back, caption, on, control('Exit', '', () => room.close())));
  document.body.append(room);

  let book, from, bound, leaves = [], last, at = 0, late = true, single = false, rx = 0, ry = 0, w = 300, h = 450, T = 40, way = 1, visit = 0;
  const REST = [12, 30];
  const go = ([name, href], words) => make('a', { href, target: '_blank', rel: 'noopener', textContent: words || name });
  const face = (className, ...inside) => make('div', { className: `side ${className}` }, ...inside);
  const links = b => [
    ...(b.free ? [make('p', {}, go(b.free, `Read free chapters on ${b.free[0]}`))] : []),
    ...(b.free?.[1] === b.link[1] ? [] : [make('p', {}, go(b.link, `${b.title} at ${b.link[0]}`))]),
  ];

  const read = (b, key) => {
    const mine = ++visit;
    [book, from, at, late] = [b, key, 0, true];
    way = b.manga ? -1 : 1; // manga opens the other way
    room.setAttribute('aria-label', `${b.title} by ${b.author}`);
    room.style.setProperty('--cloth', b.spine[0]);
    aside.replaceChildren(make('h3', { textContent: b.title }), make('p', { className: 'note', textContent: `${b.author}, ${b.year}` }),
      ...b.notes.map(textContent => make('p', { textContent })), ...links(b));
    if (!room.open) room.showModal();
    build();
    stage.focus();
    setTimeout(() => { if (mine === visit && !at) next(); }, calm.matches ? 0 : 900);
  };

  const build = () => {
    const s = stage.getBoundingClientRect(), [tall, deep, thick] = book.size;
    if (!s.width || !s.height) return;
    single = s.width < 620;
    w = Math.floor(Math.min(single ? s.width - 48 : (s.width - 90) / 2, (s.height - 70) * deep / tall, 460));
    h = Math.round(w * tall / deep);
    T = Math.round(w * thick / deep);
    for (const [k, v] of Object.entries({ '--pw': w, '--ph': h, '--t': T })) stage.style.setProperty(k, `${v}px`);
    const front = face('board', make('img', { src: book.file, alt: `Cover of ${book.title}`, draggable: false }));
    const spine = face('spine');
    if (book.strip) { book.strip.className = 'strip'; spine.append(book.strip); }
    const title = face('page title', make('h4', { textContent: book.title }), make('p', { textContent: book.author }), make('p', { textContent: book.link[0] }));
    const info = face('page title', make('p', { textContent: book.google ? 'Preview from Google Books, limited to what the publisher allows.' : book.free ? 'The first chapters are free on the official site.' : 'There’s no free preview of this one.' }), ...links(book));
    last = face(book.google ? 'page web end' : 'page title end', ...(book.google ? [] : [make('p', { textContent: 'Read it here' }), ...links(book)]));
    leaves = [[front, face('lining verso')], [title, Object.assign(info, { className: `${info.className} verso` })]].map(sides => make('div', { className: 'leaf' }, ...sides));
    bound = make('div', { className: `bound${way < 0 ? ' rtl' : ''}` }, face('board rear'), spine, face('edge fore'), face('edge above'), face('edge below'), face('edge gutter'), last, ...leaves);
    stage.replaceChildren(bound);
    [rx, ry] = at ? [0, 0] : [REST[0], REST[1] * way];
    pose();
  };

  const pose = () => {
    const n = leaves.length;
    leaves.forEach((leaf, i) => {
      const over = i < at;
      leaf.style.transform = `translateZ(${over ? -T / 2 + 2 + i * 0.8 : T / 2 + (n - i) * 0.8}px) rotateY(${over ? -180 * way : 0}deg)`;
      leaf.inert = Math.abs(i - at + 0.5) > 1;
    });
    last.inert = at < n;
    if (at === n && book.google && !last.firstChild) last.append(make('iframe', { src: `https://books.google.com/books?vid=ISBN${book.google}&printsec=frontcover&output=embed`, title: `Preview of ${book.title}` }));
    const x = !at ? -w / 2 : single ? (late ? -w / 2 : w / 2) : 0; // late: the page that reads second
    bound.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateX(${x * way}px)`;
    bound.classList.toggle('opened', at > 0);
    const ends = [!at, at === n && (!single || late)];
    [back.disabled, on.disabled] = way > 0 ? ends : ends.reverse();
    caption.textContent = !at ? 'Front cover' : at === 1 ? 'Title page' : single && !late ? 'About this preview' : book.google ? 'Preview' : 'Where to read it';
  };
  const turnTo = n => { at = n; rx = ry = 0; if (!at) [rx, ry] = [REST[0], REST[1] * way]; pose(); };
  const next = () => {
    if (single && at && !late) { late = true; return turnTo(at); }
    if (at === leaves.length) return;
    late = !at;
    turnTo(at + 1);
  };
  const prev = () => {
    if (!at) return;
    if (single && late && at > 1) { late = false; return turnTo(at); }
    late = true;
    turnTo(at - 1);
  };
  const step = right => (right * way > 0 ? next() : prev());

  let press = null;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('a, iframe')) return;
    stage.setPointerCapture(e.pointerId);
    press = { x: e.clientX, y: e.clientY, rx, ry, moved: false };
  });
  stage.addEventListener('pointermove', e => {
    if (!press) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.moved && Math.hypot(dx, dy) < 6) return;
    press.moved = true;
    bound.classList.add('held');
    rx = clamp(press.rx - dy * 0.4, -80, 80);
    ry = press.ry + dx * 0.4;
    pose();
  });
  const release = e => {
    if (!press) return;
    const { moved, x, y } = press;
    press = null;
    bound.classList.remove('held');
    if (moved) { if (at && Math.hypot(rx, ry) < 16) { rx = ry = 0; pose(); } return; }
    if (e.type === 'pointercancel') return;
    if (at && (rx || ry)) { rx = ry = 0; return pose(); } // lies flat again
    const s = stage.getBoundingClientRect(), dx = x - s.x - s.width / 2;
    if (Math.abs(dx) > w * (single || !at ? 0.6 : 1.05) || Math.abs(y - s.y - s.height / 2) > h * 0.55) return;
    at ? step(dx < 0 ? -1 : 1) : next();
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  room.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples behind
  room.addEventListener('close', () => { if (room.open) return; visit++; stage.replaceChildren(); from?.focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if (!room.open) return;
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }, true);
  addEventListener('hashchange', () => { if (room.open) room.close(); });
  let size = '';
  new ResizeObserver(() => {
    const now = `${stage.clientWidth}x${stage.clientHeight}`;
    if (!room.open || now === size) return;
    size = now;
    build();
  }).observe(stage);

  /* ---- Tabs ---- */
  const cards = document.getElementById('tab-pokemon'), panel = root.closest('.panel');
  const tabs = ['Pokémon', 'Books'].map(textContent => make('button', { type: 'button', textContent }));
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
