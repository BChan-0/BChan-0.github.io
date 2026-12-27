/* The yearbook as a 3D hardcover */
(() => {
  const PAGE = { w: 8.5, h: 11 }, BOARD = { w: 8.75, h: 11.25, thick: 0.1 };
  const SPINE = 0.57, BLOCK = 0.36, LEAVES = 64; // 128 pages, two to a leaf
  const TURN = 0.75; // seconds to turn a page
  const BLURRED = '7-27 30 37 39 44 45 48 54 55 58 63 66-73 92-103 106-119 126-127'; // only blurred copies
  const TITLES = {
    1: 'Title page', 2: 'Table of contents', 3: 'Table of contents', 4: 'Introduction', 5: 'Introduction', 6: 'Portraits',
    28: 'Clubs', 29: 'Clubs', 31: 'Ambassadors', 32: 'AI Society (I actually made this as a joke)', 33: 'Ballot', 34: 'CSO', 35: 'Docked',
    36: 'Driving Tomorrow', 38: 'Gambit', 40: 'HOPE', 41: 'Ignite', 42: 'Jazz Band', 43: 'JETS', 46: 'Naturally', 47: 'pROfiLE',
    49: 'Quiz Bowl', 50: 'Replay', 51: 'Research Organization', 52: 'Sports Club', 53: 'TAMSformers', 56: 'TAMS Culinary Society',
    57: 'TAMS Medical Society', 59: 'VIBE', 60: 'Move-In Day', 61: 'Move-In Day', 62: 'Frog Night', 64: 'Casino Night', 65: 'Casino Night',
    74: 'Coffeehouse', 75: 'Coffeehouse', 76: 'Aid the Cause', 77: 'Aid the Cause', 78: 'FSAC', 79: 'FSAC', 80: 'Winter Bash', 81: 'Winter Bash',
    82: 'WorldFest', 83: 'WorldFest', 84: 'HackTAMS', 85: 'HackTAMS', 86: 'SLAMT', 87: 'SLAMT', 88: 'MathFun', 89: 'MathFun',
    90: 'Powderpuff', 91: 'Preview Days', 104: 'Funsies', 105: 'Funsies', 120: 'Letters from Replay', 121: 'Letters from Replay',
    122: 'End', 123: 'End', 124: 'Index', 125: 'Index', 128: 'Last page',
  };
  const blurred = new Set(BLURRED.split(' ').flatMap(r => {
    const [a, b = a] = r.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }));

  const box = document.querySelector('.book');
  const reader = document.getElementById('reader');
  const stage = reader.querySelector('.stage');
  const caption = reader.querySelector('p');
  const slider = reader.querySelector('input');
  const button = name => reader.querySelector(`[data-do="${name}"]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const start = async () => {
    const T = await import('./vendor/three.min.js?v=2');
    const hand = document.createElement('div'), canvas = document.createElement('canvas');
    hand.className = 'hand';
    hand.append(canvas);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(18, 1, 1, 400);
    const sun = new T.DirectionalLight('#fff', 0.47 * Math.PI);
    sun.position.set(-0.25, 0.35, 1);
    scene.add(new T.AmbientLight('#fff', 0.55 * Math.PI), sun);
    const book = new T.Group(), bound = new T.Group();
    book.add(bound);
    scene.add(book);

    /* ---- State ---- */
    const CLOSED = Math.PI / 2;
    const turned = (x, y) => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), x)
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y));
    const FLAT = new T.Quaternion();
    const VIEWS = { front: turned(0, CLOSED), spine: turned(0, Math.PI), back: turned(0, -CLOSED) };
    const REST = { front: turned(0.5, CLOSED + 0.55), back: turned(0.5, -CLOSED - 0.55) }; // at an angle, spine showing
    let fold = CLOSED, foldTo = CLOSED; // how far each cover is lifted, 0 = flat open
    let at = 0;                         // leaves turned so far
    let turn = null;                    // the leaf in the air: { lo, hi, p, to }
    const q = REST.front.clone(), qTo = q.clone();
    const eye = { zoom: 1, x: 0, y: 0, near: 0 }, eyeTo = { ...eye };
    let side = 1, face = 'front', full = false, w = 1, h = 1;

    const isOpen = () => foldTo === 0;
    const isFlat = () => isOpen() && qTo.angleTo(FLAT) < 0.01;
    const upright = () => full && w < h;

    /* ---- Pictures ---- */
    const paper = document.createElement('canvas');
    paper.width = paper.height = 4;
    const pen = paper.getContext('2d');
    pen.fillStyle = '#e9e9ea';
    pen.fillRect(0, 0, 4, 4);
    const blank = new T.CanvasTexture(paper);
    const pictures = new Map(), LIMIT = 24;
    const picture = src => {
      let entry = pictures.get(src);
      if (entry) pictures.delete(src); // moves to the newest end
      else {
        entry = { map: null };
        const img = new Image();
        img.src = src;
        img.decode().then(() => {
          if (pictures.get(src) !== entry) return;
          entry.map = new T.Texture(img);
          entry.map.colorSpace = T.SRGBColorSpace;
          entry.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
          entry.map.needsUpdate = true;
          dress();
        }, () => pictures.delete(src));
      }
      pictures.set(src, entry);
      return entry.map;
    };
    const file = (n, small) => `art/replay/${small ? 'small/' : ''}${String(n).padStart(3, '0')}.jpg`;
    const wear = (sheet, n) => {
      if (n < 1 || n > LEAVES * 2) return;
      const small = picture(file(n, true)), sharp = full && !blurred.has(n) && picture(file(n));
      sheet.material.map = sharp || small || blank;
    };
    const dress = () => {
      const lo = turn ? turn.lo : at, hi = turn ? turn.hi : at;
      wear(left.sheet, 2 * lo);
      wear(right.sheet, 2 * hi + 1);
      if (turn) { wear(recto, 2 * lo + 1); wear(verso, 2 * hi); }
      else if (full && isOpen()) for (const n of [2 * at + 2, 2 * at + 3, 2 * at - 2, 2 * at - 1]) { // the neighbours, ahead of time
        if (n > 0 && n <= LEAVES * 2) { picture(file(n, true)); if (!blurred.has(n)) picture(file(n)); }
      }
      const worn = [left.sheet, right.sheet, recto, verso].map(s => s.material.map);
      for (const [src, entry] of pictures) {
        if (pictures.size <= LIMIT) break;
        if (worn.includes(entry.map)) continue;
        entry.map?.dispose();
        pictures.delete(src);
      }
      wake();
    };

    /* ---- Shapes ---- */
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const STEPS = 36, SLICES = 6, ROOT = BOARD.thick + 0.02;
    const along = Array.from({ length: STEPS + 1 }, (_, j) => PAGE.w * (j / STEPS) ** 1.7);
    const REACH = PAGE.w + (SPINE - BLOCK) / 2 + ROOT;
    const curve = (under, tilt) => {
      const c = Math.cos(tilt), s = Math.sin(tilt), dip = Math.min(0.08, under * 0.6) * c;
      return along.map(l => {
        const out = mix(ROOT + l, (BLOCK - SPINE) / 2 - under + l * REACH / PAGE.w, c);
        const high = BOARD.thick + 0.005 + under - dip * (1 - smooth(0, 0.35, l));
        return [SPINE / 2 + out * c - high * s, out * s + high * c];
      });
    };

    const surface = (points, faces, uv, material) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points * 3), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(faces);
      const mesh = new T.Mesh(g, material);
      mesh.frustumCulled = false;
      return mesh;
    };
    // Index list for a grid of quads
    const grid = (rows, cols, from = 0) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const a = from + r * (cols + 1) + c, b = a + cols + 1;
        out.push(a, b, a + 1, b, b + 1, a + 1);
      }
      return out;
    };
    const place = (mesh, points) => {
      const p = mesh.geometry.attributes.position;
      points.forEach(([x, y, z], i) => p.setXYZ(i, x, y, z));
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    };

    const sheet = (sign, facing) => {
      const mesh = surface((STEPS + 1) * 2, grid(STEPS, 1), along.flatMap(l => {
        const u = sign > 0 ? l / PAGE.w : 1 - l / PAGE.w;
        return [u, 0, u, 1];
      }), new T.MeshLambertMaterial({ map: blank, side: facing, vertexColors: true }));
      const shade = along.flatMap(l => Array(6).fill(mix(0.6, 1, smooth(-0.1, 0.4, l)))); // dimmer in the fold
      mesh.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(shade), 3));
      bound.add(mesh);
      return mesh;
    };
    const drape = (mesh, line) => place(mesh, line.flatMap(([x, z]) => [[x, -PAGE.h / 2, z], [x, PAGE.h / 2, z]]));

    // Page edges
    const lines = document.createElement('canvas');
    lines.width = 4;
    lines.height = LEAVES * 8;
    const ink = lines.getContext('2d');
    for (let i = 0; i < LEAVES; i++) {
      const v = 200 + (i * 37 % 11) * 4;
      ink.fillStyle = `rgb(${v},${v},${v - 4})`;
      ink.fillRect(0, i * 8, 4, 8);
      ink.fillStyle = i % 4 ? '#8b8b90' : '#3c3c42'; 
      ink.fillRect(0, i * 8, 4, i % 4 ? 2 : 6);
    }
    const edgeMap = new T.CanvasTexture(lines);
    edgeMap.colorSpace = T.SRGBColorSpace;
    edgeMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const edgePaint = new T.MeshLambertMaterial({ map: edgeMap, side: T.DoubleSide, vertexColors: true });

    const half = sign => {
      const row = STEPS + 1, one = row * (SLICES + 1), end = 2 * (SLICES + 1);
      const uv = [];
      for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) for (let j = 0; j <= STEPS; j++) uv.push(along[j] / PAGE.w, e / SLICES);
      for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) uv.push(0, e / SLICES, 1, e / SLICES);
      const edges = surface(one * 2 + end * 2, [
        ...grid(SLICES, STEPS), ...grid(SLICES, STEPS, one), ...grid(SLICES, 1, one * 2), ...grid(SLICES, 1, one * 2 + end),
      ], uv, edgePaint);
      const tone = new Float32Array((one * 2 + end * 2) * 3).fill(1).fill(0.06, (one * 2 + end) * 3);
      edges.geometry.setAttribute('color', new T.BufferAttribute(tone, 3));
      bound.add(edges);
      const page = sheet(sign, T.DoubleSide);
      return {
        sheet: page,
        shape(leaves, tilt) {
          edges.visible = page.visible = leaves > 0;
          if (!leaves) return null;
          const thick = BLOCK * leaves / LEAVES;
          const slices = Array.from({ length: SLICES + 1 }, (_, e) => curve(thick * e / SLICES, tilt).map(([x, z]) => [x * sign, z]));
          const points = [];
          for (const y of [PAGE.h / 2, -PAGE.h / 2]) for (const s of slices) for (const [x, z] of s) points.push([x, y, z]);
          for (const j of [STEPS, 0]) for (const s of slices) points.push([s[j][0], -PAGE.h / 2, s[j][1]], [s[j][0], PAGE.h / 2, s[j][1]]);
          place(edges, points);
          const t = edges.geometry.attributes.uv;
          for (let i = 0; i < t.count; i++) {
            const e = i < one * 2 ? Math.floor(i % one / row) : Math.floor((i - one * 2) % end / 2);
            t.setY(i, e / SLICES * leaves / LEAVES);
          }
          t.needsUpdate = true;
          drape(page, slices[SLICES]);
          return slices[SLICES][0];
        },
      };
    };
    const left = half(-1), right = half(1);
    const crease = surface(4, grid(1, 1), Array(8).fill(0), new T.MeshLambertMaterial({ color: '#1b1b1e', side: T.DoubleSide }));
    bound.add(crease);

    const recto = sheet(1, T.FrontSide), verso = sheet(1, T.BackSide);
    verso.geometry.attributes.uv.array.set(along.flatMap(l => { const u = 1 - l / PAGE.w; return [u, 0, u, 1]; }));
    const swing = () => {
      recto.visible = verso.visible = !!turn;
      if (!turn) return;
      const ease = turn.p * turn.p * (3 - 2 * turn.p), lift = Math.sin(Math.PI * ease);
      const from = curve(BLOCK * (1 - turn.lo / LEAVES), fold), to = curve(BLOCK * turn.hi / LEAVES, fold);
      const rx = mix(from[0][0], -to[0][0], ease), rz = mix(from[0][1], to[0][1], ease);
      const line = along.map((l, j) => {
        if (!j) return [rx, rz];
        const [ax, az] = [from[j][0] - from[0][0], from[j][1] - from[0][1]], [bx, bz] = [to[j][0] - to[0][0], to[j][1] - to[0][1]];
        const t = clamp(ease + lift * (turn.to ? 1 : -1) * 0.13 * (l / PAGE.w * 2 - 1), 0, 1);
        const angle = mix(Math.atan2(az, ax), Math.PI - Math.atan2(bz, bx), t), r = mix(Math.hypot(ax, az), Math.hypot(bx, bz), t);
        return [rx + r * Math.cos(angle), rz + r * Math.sin(angle) + 0.004];
      });
      drape(recto, line);
      drape(verso, line);
    };

    /* Covers */
    const ART = { w: 1563, perInch: 980 / BOARD.h };
    const spineFrom = 0.5 - SPINE * ART.perInch / 2 / ART.w, spineTo = 1 - spineFrom;
    const art = new T.MeshLambertMaterial({ map: blank, side: T.DoubleSide });
    const cloth = new T.MeshLambertMaterial({ color: '#4a5661', side: T.DoubleSide });
    const lining = new T.MeshLambertMaterial({ color: '#f1f0ec', side: T.DoubleSide });
    const coverImage = new Image();
    coverImage.src = 'art/replay/cover.jpg';
    await coverImage.decode();
    art.map = new T.Texture(coverImage);
    art.map.colorSpace = T.SRGBColorSpace;
    art.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    art.map.needsUpdate = true;

    const cover = sign => {
      const g = new T.Group(), H = BOARD.h / 2, k = BOARD.thick;
      const ls = [...Array.from({ length: 13 }, (_, i) => i * 0.035), BOARD.w - 0.03, BOARD.w];
      const dip = l => (l > 0.05 && l < 0.4 ? 0.055 * Math.sin(Math.PI * (l - 0.05) / 0.35) ** 2 : l === BOARD.w ? 0.02 : 0); // the hinge groove
      const n = ls.length - 1;
      const strip = (line, material, uv = () => 0) => {
        const m = surface(line.length * 2, grid(line.length - 1, 1), line.flatMap((_, i) => [uv(i), 0, uv(i), 1]), material);
        place(m, line.flatMap(([l, z]) => [[l * sign, -H, z], [l * sign, H, z]]));
        g.add(m);
      };
      strip(ls.map(l => [l, dip(l)]), art, i => (sign > 0 ? spineFrom * (1 - ls[i] / BOARD.w) : mix(spineTo, 1, ls[i] / BOARD.w)));
      strip([[BOARD.w, 0.02], [BOARD.w, k - 0.02], [BOARD.w - 0.03, k], [0, k]], cloth);
      for (const y of [-H, H]) {
        const m = surface(ls.length * 2, grid(n, 1), Array(ls.length * 4).fill(0), cloth);
        place(m, ls.flatMap(l => [[l * sign, y, dip(l)], [l * sign, y, k]]));
        g.add(m);
      }
      const inside = surface(4, grid(1, 1), Array(8).fill(0), lining); // the page pasted to the board
      place(inside, [0, PAGE.w + 0.08].flatMap(l => [[l * sign, -PAGE.h / 2, k + 0.003], [l * sign, PAGE.h / 2, k + 0.003]]));
      g.add(inside);
      g.position.x = sign * SPINE / 2;
      bound.add(g);
      return tilt => { g.rotation.y = -sign * tilt; };
    };
    const frontCover = cover(-1), backCover = cover(1);
    {
      const s = SPINE / 2, H = BOARD.h / 2, k = BOARD.thick;
      const put = (points, material, uv = Array(8).fill(0)) => { const m = surface(4, grid(1, 1), uv, material); place(m, points); bound.add(m); };
      put([[-s, -H, 0], [-s, H, 0], [s, -H, 0], [s, H, 0]], art, [spineTo, 0, spineTo, 1, spineFrom, 0, spineFrom, 1]);
      put([[-s, -H, k], [-s, H, k], [s, -H, k], [s, H, k]], cloth);
      put([[-s, -PAGE.h / 2, k + 0.003], [-s, PAGE.h / 2, k + 0.003], [s, -PAGE.h / 2, k + 0.003], [s, PAGE.h / 2, k + 0.003]], lining);
      for (const y of [-H, H]) put([[-s, y, 0], [-s, y, k], [s, y, 0], [s, y, k]], cloth);
    }

    const shape = () => {
      frontCover(fold);
      backCover(fold);
      const a = left.shape(turn ? turn.lo : at, fold), b = right.shape(LEAVES - (turn ? turn.hi : at), fold);
      drape(crease, [a || [b[0], BOARD.thick], b || [a[0], BOARD.thick]]);
      swing();
      bound.position.z = mix(-0.2, -BOARD.w / 2, Math.sin(fold));
    };

    /* ---- Drawing ---- */
    const distance = zoom => {
      const open = 1 - fold / CLOSED;
      const askew = open * smooth(0.12, 1, q.angleTo(FLAT));
      const shut = Math.max(11.8, 14.8 * w / innerWidth); // corner to corner, the closed book needs 14.8
      const fitW = mix(mix(shut, 18.7, open), 9.5, eye.near) + askew * 2.5, fitH = mix(full ? 14.8 : 13.4, 12, open) + askew * 5;
      return Math.max(fitH, fitW / (w / h)) / (2 * Math.tan(camera.fov * Math.PI / 360)) / zoom;
    };
    // Keeps the skip arrows on the outer edges of the pages, however the book is turned
    const pins = [button('back-skip'), button('skip')], spot3 = new T.Vector3();
    const pin = () => {
      const seen = full && fold < 0.15 && spot3.set(0, 0, 1).applyQuaternion(q).z > 0.3;
      const one = eye.near > 0.5; // upright screens show a single page
      pins.forEach((b, i) => {
        if (!b) return;
        b.classList.toggle('seen', seen);
        if (!seen) return;
        const x = one ? (side ? 1 : -1) * 4.45 + (i ? 3.4 : -3.4) : i ? 7.8 : -7.8;
        bound.localToWorld(spot3.set(x, 0, 0.55)).project(camera);
        b.style.transform = `translate(-50%, -50%) translate(${(spot3.x + 1) / 2 * w}px, ${(1 - spot3.y) / 2 * h}px)`;
      });
    };
    let awake = false, last = 0;
    const wake = () => { if (!awake) { awake = true; last = 0; requestAnimationFrame(draw); } };
    const draw = now => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const pull = rate => (calm.matches ? 1 : 1 - Math.exp(-rate * dt));
      let busy = false;
      const chase = (v, to, rate, near = 0.0005) => {
        if (Math.abs(v - to) < near) return to;
        busy = true;
        return mix(v, to, pull(rate));
      };
      const before = fold, wasTurning = !!turn;
      fold = chase(fold, foldTo, 5);
      eyeTo.near = upright() && isFlat() ? 1 : 0;
      for (const key in eye) eye[key] = chase(eye[key], eyeTo[key], 9);
      if (q.angleTo(qTo) > 0.0008) { q.slerp(qTo, pull(6)); busy = true; } else q.copy(qTo);
      if (turn) {
        const step = calm.matches ? 1 : dt / TURN;
        turn.p = clamp(turn.p + (turn.to ? step : -step), 0, 1);
        if (turn.p === turn.to) { turn = null; dress(); }
        busy = true;
      }
      if (fold !== before || wasTurning || stale) { shape(); stale = false; }
      book.quaternion.copy(q);
      const d = distance(eye.zoom);
      camera.position.set(eye.x + eye.near * 4.45 * slide(), eye.y, d);
      camera.near = Math.max(0.1, d - 20);
      camera.far = d + 20;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      pin();
      if (busy || sliding) requestAnimationFrame(draw); else awake = false;
    };
    let stale = true;
    // Upright screens
    let slid = 1, sliding = false;
    const slide = () => {
      const to = side ? 1 : -1;
      sliding = Math.abs(slid - to) > 0.002;
      slid = sliding ? mix(slid, to, calm.matches ? 1 : 0.16) : to;
      return slid;
    };

    const resize = () => {
      const r = hand.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width;
      h = r.height;
      const over = full ? 0 : Math.ceil(Math.max(w, h) * 0.2);
      const aside = Math.max(0, Math.min(over, Math.floor(Math.min(r.left, box.closest('.panel').clientWidth - r.right)))); // in the screen
      const W = w + 2 * aside, H = h + 2 * over;
      camera.aspect = w / h;
      camera.setViewOffset(w, h, -aside, -over, W, H);
      renderer.setSize(W, H, false);
      Object.assign(canvas.style, { left: `${-aside}px`, top: `${-over}px`, width: `${W}px`, height: `${H}px` });
      refresh();
      wake();
    };
    new ResizeObserver(resize).observe(box);
    new ResizeObserver(resize).observe(stage);

    /* ---- Moving through the book ---- */
    // The nearest spread that way with something to see, if there's a long blurred stretch in between
    const clear = n => n > 0 && n <= LEAVES * 2 && !blurred.has(n);
    const past = way => {
      let n = at + way;
      while (n >= 0 && n <= LEAVES && !clear(2 * n) && !clear(2 * n + 1)) n += way;
      const skipped = Math.abs(n - at) - 1, inside = !clear(2 * at) && !clear(2 * at + 1);
      if (!isOpen() || n < 0 || n > LEAVES || skipped < (inside ? 1 : 2)) return null;
      const odd = way > 0 ? !clear(2 * n) : clear(2 * n + 1); // which page of that spread comes first
      return { n, side: odd ? 1 : 0, page: 2 * n + (odd ? 1 : 0) };
    };
    const skip = way => {
      const to = past(way);
      if (!to) return;
      side = to.side;
      go(to.n);
    };
    const refresh = () => {
      const facing = new T.Vector3(-1, 0, 0).applyQuaternion(qTo).z; // the front cover's direction: 1 is towards screen
      if (!isOpen()) face = facing < -0.01 ? 'back' : 'front';
      reader.dataset.state = isOpen() ? 'open' : 'closed';
      const pages = [2 * at, 2 * at + 1].filter(n => n > 0 && n <= LEAVES * 2 && !(upright() && isFlat() && n % 2 !== side));
      const names = [...new Set(pages.map(n => (blurred.has(n) ? '' : TITLES[n])).filter(Boolean))].join(' and ');
      const number = `${pages.length > 1 ? 'pages' : 'page'} ${pages.join('–')}`;
      const text = !isOpen() ? (Math.abs(facing) < 0.3 && qTo.angleTo(VIEWS.spine) < 0.6 ? 'Spine' : face === 'back' ? 'Back cover' : 'Front cover') : names ? `${names}, ${number}` : `${number[0].toUpperCase()}${number.slice(1)}, blurred`;
      if (caption.textContent !== text) caption.textContent = text;
      slider.value = at;
      slider.setAttribute('aria-valuetext', text);
      button('prev').disabled = !isOpen() && face === 'front';
      button('next').disabled = !isOpen() && face === 'back';
      for (const [name, way] of [['back-skip', -1], ['skip', 1]]) {
        const b = button(name), to = past(way);
        if (!b) continue;
        b.disabled = !to;
        if (!to) continue;
        b.textContent = way > 0 ? `${to.page} »` : `« ${to.page}`;
        b.setAttribute('aria-label', `Skip the blurred pages to page ${to.page}`);
        b.title = `Skip to page ${to.page}`;
      }
      button('straighten').disabled = isFlat() && eyeTo.zoom === 1;
      button('zoom').setAttribute('aria-pressed', eyeTo.zoom > 1.05);
      hand.style.cursor = !isOpen() ? 'grab' : isFlat() && eyeTo.zoom <= 1.05 ? 'pointer' : 'grab';
    };
    const center = () => { eyeTo.zoom = 1; eyeTo.x = eyeTo.y = 0; };
    const go = (n, jump) => {
      n = clamp(n, 0, LEAVES);
      if (n === at) return;
      turn = jump ? null : { lo: Math.min(at, n), hi: Math.max(at, n), p: n > at ? 0 : 1, to: n > at ? 1 : 0 };
      at = n;
      if (!at) side = 1;
      if (at === LEAVES) side = 0;
      stale = true;
      center();
      dress();
      refresh();
    };
    const openUp = () => { foldTo = 0; qTo.copy(FLAT); center(); if (at === 0) side = 1; dress(); refresh(); };
    const shut = which => { foldTo = CLOSED; qTo.copy(REST[which]); center(); refresh(); wake(); };
    const next = () => {
      if (!isOpen()) { if (face === 'front') openUp(); return; }
      if (upright() && isFlat() && !side && at < LEAVES) { side = 1; center(); refresh(); return wake(); }
      if (at === LEAVES) return shut('back');
      side = 0;
      go(at + 1);
    };
    const prev = () => {
      if (!isOpen()) { if (face === 'back') openUp(); return; }
      if (upright() && isFlat() && side && at > 0) { side = 0; center(); refresh(); return wake(); }
      if (at === 0) return shut('front');
      side = 1;
      go(at - 1);
    };
    const spin = (dx, dy) => {
      const by = Math.hypot(dx, dy);
      if (!by) return;
      const r = new T.Quaternion().setFromAxisAngle(new T.Vector3(dy / by, dx / by, 0), by);
      qTo.premultiply(r).normalize();
      return r;
    };
    const zoomTo = (z, nx = 0, ny = 0) => {
      z = clamp(z, 0.5, 6);
      const tan = Math.tan(camera.fov * Math.PI / 360), grow = tan * (distance(eyeTo.zoom) - distance(z));
      eyeTo.x += nx * grow * w / h;
      eyeTo.y += ny * grow;
      eyeTo.zoom = z;
      if (z <= 1) eyeTo.x = eyeTo.y = 0;
      const reach = Math.max(0, z - 1) * 3 + 3;
      eyeTo.x = clamp(eyeTo.x, -reach - 6, reach + 6);
      eyeTo.y = clamp(eyeTo.y, -reach, reach);
      refresh();
      wake();
    };
    const pan = (dx, dy) => {
      const inch = 2 * Math.tan(camera.fov * Math.PI / 360) * distance(eye.zoom) / h;
      eye.x = eyeTo.x = clamp(eye.x - dx * inch, -12, 12);
      eye.y = eyeTo.y = clamp(eye.y + dy * inch, -8, 8);
      wake();
    };

    // opens book
    const label = () => {
      hand.tabIndex = full ? -1 : 0;
      hand.setAttribute('role', full ? 'presentation' : 'button');
      hand.setAttribute('aria-label', full ? '' : 'Open the yearbook');
    };
    const enter = () => {
      if (full) return;
      reader.showModal();
      full = true;
      label();
      stage.append(hand);
      stage.focus();
      resize();
      openUp();
    };
    reader.addEventListener('close', () => {
      full = false;
      box.append(hand);
      if (turn) { turn = null; stale = true; }
      shut(at === LEAVES ? 'back' : 'front');
      resize();
      label();
      hand.focus({ preventScroll: true });
    });
    hand.addEventListener('keydown', e => {
      if (full || e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      enter();
    });

    /* ---- Mouse and touch ---- */
    const held = new Map();
    let press = null, pinch = null;
    const spot = e => { const r = hand.getBoundingClientRect(); return [(e.clientX - r.x) / w * 2 - 1, 1 - (e.clientY - r.y) / h * 2]; };
    hand.addEventListener('pointerdown', e => {
      e.stopPropagation(); // no ripples from here
      if (full) e.preventDefault();
      hand.setPointerCapture(e.pointerId);
      held.set(e.pointerId, e);
      if (held.size === 1) press = { x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, flat: isFlat(), pan: full && (e.button || e.shiftKey || isFlat() && eyeTo.zoom > 1.05) };
      else { press && (press.moved = true); pinch = null; }
    });
    hand.addEventListener('pointermove', e => {
      const was = held.get(e.pointerId);
      if (!was) return;
      held.set(e.pointerId, e);
      if (held.size === 2 && full) {
        const [a, b] = [...held.values()], now = { gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
        if (pinch) {
          pan(now.x - pinch.x, now.y - pinch.y);
          zoomTo(eyeTo.zoom * now.gap / Math.max(1, pinch.gap), ...spot({ clientX: now.x, clientY: now.y }));
        }
        pinch = now;
        return;
      }
      if (held.size > 1 || !press) return;
      if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
      press.moved = true;
      hand.style.cursor = 'grabbing';
      const dx = e.clientX - was.clientX, dy = e.clientY - was.clientY;
      if (press.pan) pan(dx, dy);
      else {
        const rate = 2.8 / Math.min(w, h), r = spin(dx * rate, dy * rate);
        if (r) q.premultiply(r).normalize();
        refresh();
        hand.style.cursor = 'grabbing';
        wake();
      }
    });
    const release = e => {
      if (!held.delete(e.pointerId)) return;
      pinch = null;
      if (held.size || !press) return;
      const p = press, dx = e.clientX - p.x, dy = e.clientY - p.y;
      press = null;
      if (e.type === 'pointercancel') return refresh();
      if (!p.moved) {
        if (!full) return enter();
        if (!isOpen()) return openUp();
        if (!isFlat()) { qTo.copy(FLAT); center(); refresh(); return wake(); }
        return e.clientX - hand.getBoundingClientRect().x < w / 2 ? prev() : next();
      }
      if (!p.pan && isOpen()) {
        const swipe = e.pointerType === 'touch' && p.flat && e.timeStamp - p.time < 350 && Math.abs(dx) > 40 && Math.abs(dx) > 2 * Math.abs(dy);
        if (swipe || q.angleTo(FLAT) < 0.3) qTo.copy(FLAT);
        if (swipe) dx < 0 ? next() : prev();
      }
      refresh();
      wake();
    };
    hand.addEventListener('pointerup', release);
    hand.addEventListener('pointercancel', release);
    hand.addEventListener('contextmenu', e => { if (full) e.preventDefault(); });
    hand.addEventListener('wheel', e => {
      if (!full) return;
      e.preventDefault();
      zoomTo(eyeTo.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), ...spot(e));
    }, { passive: false });

    /* ---- Buttons and keys ---- */
    const act = {
      prev, next,
      skip: () => skip(1),
      'back-skip': () => skip(-1),
      front: () => qTo.copy(VIEWS.front),
      spine: () => qTo.copy(VIEWS.spine),
      back: () => qTo.copy(VIEWS.back),
      open: openUp,
      straighten: () => { qTo.copy(FLAT); center(); },
      zoom: () => (eyeTo.zoom > 1.05 ? center() : zoomTo(2.2)),
      shut: () => shut('front'),
      exit: () => reader.close(),
    };
    reader.addEventListener('click', e => {
      const run = act[e.target.dataset.do];
      if (!run) return;
      run();
      refresh();
      wake();
      if (e.target.disabled || !e.target.offsetParent) stage.focus();
    });
    slider.addEventListener('input', () => {
      if (!isOpen()) openUp();
      go(+slider.value, !!turn);
    });
    addEventListener('keydown', e => {
      if (!reader.open) return;
      if (e.key === 'Escape') e.stopImmediatePropagation();
      if (e.altKey || e.metaKey || e.ctrlKey || e.target === slider) return;
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!way) return;
      if (e.shiftKey) { spin(way[0] * 0.26, way[1] * 0.26); refresh(); wake(); }
      else if (way[0]) way[0] > 0 ? next() : prev();
      else return;
      e.preventDefault();
    }, true);
    reader.addEventListener('pointerdown', e => e.stopPropagation());
    addEventListener('hashchange', () => { if (reader.open) reader.close(); });

    label();
    box.replaceChildren(hand);
    box.classList.add('ready');
    dress();
    resize();
  };

  const watch = new IntersectionObserver(seen => {
    if (!seen.some(s => s.isIntersecting)) return;
    watch.disconnect();
    start().catch(error => {
      console.error(error);
      const note = document.getElementById('book-note');
      if (note) note.textContent = location.protocol === 'file:' ? 'The 3D book needs a web server: run python3 -m http.server in this folder, then open localhost:8000.' : 'The 3D book could not load in this browser.';
    });
  });
  watch.observe(box);
})();
