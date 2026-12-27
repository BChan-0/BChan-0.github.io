/* 3D models exported from Blender. */
(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const start = async link => {
    const [T, shape] = await Promise.all([
      import('./vendor/three.min.js?v=2'),
      fetch(link.dataset.model).then(r => { if (!r.ok) throw Error(`Model: ${r.status}`); return r.json(); }),
    ]);
    const canvas = document.createElement('canvas');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 5, 400);
    // data-light="side" lights from the left
    const side = link.dataset.light === 'side';
    const sun = new T.DirectionalLight('#ffffff', side ? 3.4 : 2.1);
    scene.add(new T.HemisphereLight('#dfe4f2', side ? '#3a3f55' : '#7d6b55', side ? 0.55 : 1.35), sun);
    if (side) {
      renderer.shadowMap.enabled = sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.normalBias = 0.12;
      Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
    }

    const part = (points, index) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points), 3));
      g.setIndex(index);
      return g;
    };
    const body = part(shape.points, shape.faces);
    body.setAttribute('normal', new T.BufferAttribute(new Float32Array(shape.normals), 3));
    const solid = new T.Mesh(body, new T.MeshLambertMaterial({ color: '#d9dbe2', side: T.DoubleSide }));
    const wire = new T.LineSegments(part(shape.corners, shape.edges), new T.LineBasicMaterial({ color: '#000', transparent: true, opacity: 0.85 }));
    wire.visible = false;
    solid.castShadow = solid.receiveShadow = side;
    solid.rotation.x = wire.rotation.x = -(link.dataset.lean || 0) * Math.PI / 180; // degrees
    scene.add(solid, wire);

    const now = { turn: shape.turn, tilt: shape.tilt, zoom: 1 }, to = { ...now }, middle = new T.Vector3(0, shape.middle, 0); // starts at picture's angle
    let w = 1, h = 1, awake = false, last = 0;
    const wake = () => { if (!awake) { awake = true; last = 0; requestAnimationFrame(draw); } };
    const draw = time => {
      const pull = calm.matches ? 1 : 1 - Math.exp(-14 * (last ? Math.min(0.05, (time - last) / 1000) : 1 / 60));
      last = time;
      let busy = false;
      for (const k in now) {
        if (Math.abs(to[k] - now[k]) < 0.0004) now[k] = to[k];
        else { now[k] += (to[k] - now[k]) * pull; busy = true; }
      }
      const [wide, tall] = shape.fit || [50, 40]; // the space the model needs around it
      const far = Math.max(tall, wide * h / w) / (2 * Math.tan(camera.fov * Math.PI / 360)) / now.zoom;
      const flat = Math.cos(now.tilt) * far;
      camera.position.set(Math.cos(now.turn) * flat, middle.y + Math.sin(now.tilt) * far, -Math.sin(now.turn) * flat);
      camera.near = Math.max(0.5, far - 45);
      camera.far = far + 45;
      camera.aspect = w / h;
      camera.lookAt(middle);
      camera.updateProjectionMatrix();
      // The light follows from over the left shoulder
      const left = now.turn - (side ? 1.4 : 0.75);
      sun.position.set(Math.cos(left), side ? 0.45 : 0.9, -Math.sin(left)).multiplyScalar(50);
      renderer.render(scene, camera);
      if (busy) requestAnimationFrame(draw); else awake = false;
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width;
      h = r.height;
      renderer.setSize(w, h, false);
      wake();
    };
    new ResizeObserver(resize).observe(canvas);

    const big = () => canvas.parentNode === viewer;
    const turn = (dx, dy) => {
      to.turn -= dx;
      to.tilt = Math.min(1.55, Math.max(-1.55, to.tilt + dy));
      wake();
    };
    const zoom = by => { to.zoom = Math.min(6, Math.max(0.6, to.zoom * by)); wake(); };

    const held = new Map();
    let moved = 0, gap = 0;
    canvas.addEventListener('pointerdown', e => {
      e.stopPropagation(); // no ripples from here
      canvas.setPointerCapture(e.pointerId);
      if (!big()) link.focus({ preventScroll: true }); // so the arrow keys work after touching it
      if (!held.size) moved = 0;
      held.set(e.pointerId, e);
      gap = 0;
    });
    canvas.addEventListener('pointermove', e => {
      const was = held.get(e.pointerId);
      if (!was) return;
      held.set(e.pointerId, e);
      if (held.size === 2 && big()) {
        const [a, b] = [...held.values()], wide = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (gap) zoom(wide / gap);
        gap = wide;
        moved = 99;
      } else if (held.size === 1) {
        const dx = e.clientX - was.clientX, dy = e.clientY - was.clientY, rate = 3.4 / Math.min(w, h);
        moved += Math.hypot(dx, dy);
        turn(dx * rate, dy * rate);
      }
    });
    const drop = e => { held.delete(e.pointerId); gap = 0; };
    canvas.addEventListener('pointerup', drop);
    canvas.addEventListener('pointercancel', drop);
    link.addEventListener('click', e => {
      if (moved > 6 && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); }
      moved = 0;
    }, true);
    canvas.addEventListener('wheel', e => {
      if (!big()) return;
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)));
    }, { passive: false });

    const toggle = viewer.querySelector('[data-wire]');
    toggle.addEventListener('click', () => {
      if (!big()) return;
      wire.visible = !wire.visible;
      solid.visible = !wire.visible;
      toggle.setAttribute('aria-pressed', wire.visible);
      wake();
    });
    // rotate
    addEventListener('keydown', e => {
      if (viewer.open ? !big() : document.activeElement !== link) return;
      if (e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (way) { turn(way[0] * 0.15, way[1] * 0.15); e.preventDefault(); }
      else if (big() && (e.key === '+' || e.key === '=')) zoom(1.25);
      else if (big() && e.key === '-') zoom(0.8);
    });

    // asks for the model in the full-screen viewer
    const home = () => { link.append(canvas); to.zoom = 1; resize(); };
    link.live = on => {
      if (on) viewer.insertBefore(canvas, viewer.lastElementChild); else if (big()) home();
      viewer.classList.toggle('live', on);
      if (on) toggle.setAttribute('aria-pressed', wire.visible);
      resize();
    };
    link.draggable = false;
    link.classList.add('ready');
    home();
  };

  const watch = new IntersectionObserver(seen => {
    for (const { isIntersecting, target } of seen) {
      if (!isIntersecting) continue;
      watch.unobserve(target);
      start(target).catch(console.error);
    }
  }, { rootMargin: '300px' });
  document.querySelectorAll('a[data-model]').forEach(link => watch.observe(link));
})();
