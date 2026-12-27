/* Desktop-style window for games */
(() => {
  const BAR = 40, EDGE = 60; // title bar height, minimum kept on screen
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let win = null;

  const open = opener => {
    if (win?.src === opener.dataset.game) return win.restore();
    win?.close();
    const name = opener.dataset.title;
    const button = (label, sign, run) => {
      const b = make('button', { type: 'button', textContent: sign, title: label, onclick: run });
      b.setAttribute('aria-label', label);
      return b;
    };
    const frame = make('iframe', { src: opener.dataset.game, title: name, allow: 'fullscreen; autoplay' });
    const larger = button('Maximize', '□', () => maximize(!big));
    const head = make('header', {}, make('b', { textContent: name }), button('Minimize', '–', () => minimize()), larger, button('Close', '×', () => close()));
    const node = make('section', { className: 'win' }, head, frame);
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-label', name);
    const chip = make('button', { type: 'button', className: 'chip', textContent: `▣ ${name}`, hidden: true, onclick: () => restore() });
    chip.setAttribute('aria-label', `Restore ${name}`);

    // starts at 16:9
    const w = Math.min(innerWidth - 16, 1040, (innerHeight - 140 - BAR) * 16 / 9);
    const box = { w, h: w * 9 / 16 + BAR, x: (innerWidth - w) / 2, y: 0 };
    box.y = Math.max(70, (innerHeight - box.h) / 2 + 20);
    let big = false;
    const place = () => {
      box.x = clamp(box.x, EDGE - box.w, innerWidth - EDGE);
      box.y = clamp(box.y, 0, innerHeight - BAR);
      const b = big ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : box;
      Object.assign(node.style, { transform: `translate(${Math.round(b.x)}px, ${Math.round(b.y)}px)`, width: `${Math.round(b.w)}px`, height: `${Math.round(b.h)}px` });
    };
    const focusGame = () => frame.focus({ preventScroll: true });
    const maximize = on => {
      big = on;
      node.classList.toggle('big', on);
      larger.textContent = on ? '❐' : '□';
      larger.title = on ? 'Restore' : 'Maximize';
      larger.setAttribute('aria-label', larger.title);
      place();
      focusGame();
    };
    const minimize = () => { node.classList.add('small'); chip.hidden = false; chip.focus(); };
    const restore = () => { node.classList.remove('small'); chip.hidden = true; place(); focusGame(); };
    const close = () => {
      node.remove();
      chip.remove();
      removeEventListener('resize', place);
      win = null;
      if (opener.offsetParent) opener.focus({ preventScroll: true });
    };

    // drag
    const hold = (handle, move) => handle.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return;
      e.preventDefault();
      const from = { x: e.clientX, y: e.clientY, box: { ...box } };
      handle.setPointerCapture(e.pointerId);
      node.classList.add('busy');
      const go = ev => { move(ev.clientX - from.x, ev.clientY - from.y, from.box, ev); place(); };
      const stop = () => {
        node.classList.remove('busy');
        handle.removeEventListener('pointermove', go);
        focusGame();
      };
      handle.addEventListener('pointermove', go);
      handle.addEventListener('pointerup', stop, { once: true });
      handle.addEventListener('pointercancel', stop, { once: true });
    });
    hold(head, (dx, dy, was, e) => {
      if (big) { // dragging restores maximized window
        if (Math.hypot(dx, dy) < 6) return;
        maximize(false);
        was.x = e.clientX - dx - box.w / 2;
        was.y = e.clientY - dy - BAR / 2;
      }
      box.x = was.x + dx;
      box.y = was.y + dy;
    });
    head.addEventListener('dblclick', e => { if (!e.target.closest('button')) maximize(!big); });
    for (const way of ['e', 's', 'w', 'se', 'sw']) {
      const grip = make('div', { className: 'grip' });
      grip.dataset.way = way;
      hold(grip, (dx, dy, was) => {
        const right = way.includes('e'), left = way.includes('w');
        if (right || left) box.w = clamp(was.w + (left ? -dx : dx), 280, innerWidth);
        if (left) box.x = was.x + was.w - box.w;
        if (way.includes('s')) box.h = clamp(was.h + dy, 200, innerHeight);
      });
      node.append(grip);
    }
    node.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples
    frame.addEventListener('load', focusGame); // keys go to the game
    addEventListener('resize', place);
    document.body.append(node, chip);
    place();
    win = { src: opener.dataset.game, restore, close };
  };
  for (const b of document.querySelectorAll('[data-game]')) b.addEventListener('click', () => open(b));
})();
