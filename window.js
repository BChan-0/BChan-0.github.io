/* Desktop window type beat */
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
    if (win) return win.add(opener);
    const tabs = []; // { src, name, frame, tab, opener }
    let now = null;
    const button = (label, sign, run) => {
      const b = make('button', { type: 'button', textContent: sign, title: label, onclick: run });
      b.setAttribute('aria-label', label);
      return b;
    };
    const larger = button('Maximize', '□', () => maximize(!big));
    const strip = make('div', { className: 'strip' });
    strip.setAttribute('role', 'tablist');
    const head = make('header', {}, strip, button('Minimize', '–', () => minimize()), larger, button('Close', '×', () => close()));
    const node = make('section', { className: 'win' }, head);
    node.setAttribute('role', 'dialog');
    const chip = make('button', { type: 'button', className: 'chip', hidden: true, onclick: () => restore() });

    const pick = t => {
      now = t;
      for (const o of tabs) {
        o.frame.classList.toggle('away', o !== t);
        o.tab.setAttribute('aria-selected', o === t);
        o.tab.tabIndex = o === t ? 0 : -1;
      }
      node.setAttribute('aria-label', t.name);
      chip.textContent = `▣ ${t.name}`;
      chip.setAttribute('aria-label', `Restore ${t.name}`);
      focusGame();
    };
    const add = from => {
      let t = tabs.find(o => o.src === from.dataset.game);
      if (!t) {
        const name = from.dataset.title;
        const frame = make('iframe', { src: from.dataset.game, title: name, allow: 'fullscreen; autoplay' });
        const tab = make('div', { className: 'tab', title: name }, make('b', { textContent: name }), button(`Close ${name}`, '×', () => drop(t)));
        tab.setAttribute('role', 'tab');
        t = { src: from.dataset.game, name, frame, tab, opener: from };
        tab.addEventListener('pointerdown', e => { if (!e.button && !e.target.closest('button')) pick(t); });
        tab.addEventListener('keydown', e => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (step) { const to = tabs[(tabs.indexOf(t) + step + tabs.length) % tabs.length]; pick(to); to.tab.focus(); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t); }
        });
        frame.addEventListener('load', () => { if (now === t) focusGame(); }); // keys go to the game
        tabs.push(t);
        strip.append(tab);
        node.append(frame);
      }
      pick(t);
      restore();
    };
    const drop = t => {
      if (tabs.length < 2) return close();
      const at = tabs.indexOf(t);
      tabs.splice(at, 1);
      t.tab.remove();
      t.frame.remove();
      if (now === t) pick(tabs[Math.min(at, tabs.length - 1)]);
    };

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
    const focusGame = () => now?.frame.focus({ preventScroll: true });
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
      if (now.opener.offsetParent) now.opener.focus({ preventScroll: true });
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
    addEventListener('resize', place);
    document.body.append(node, chip);
    place();
    win = { add };
    add(opener);
  };
  for (const b of document.querySelectorAll('[data-game]')) b.addEventListener('click', () => open(b));
})();
