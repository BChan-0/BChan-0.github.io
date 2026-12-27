/* Full-screen yearbook reader. Without this file, the pages still open as plain images. */
{
  const reader = document.getElementById('reader');
  const stage = reader.querySelector('.stage');
  const caption = reader.querySelector('p');
  const button = name => reader.querySelector(`[data-do="${name}"]`);
  const views = [...document.querySelectorAll('.book a')];
  let at = 0;

  const load = view => (view.dataset.pages || view.getAttribute('href')).split(' ').map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });

  // Zooms in on the point that was clicked, or the middle
  const zoom = (on, x = 0.5, y = 0.5) => {
    stage.classList.toggle('zoomed', on);
    button('zoom').setAttribute('aria-pressed', on);
    stage.scrollTo(on ? x * stage.scrollWidth - stage.clientWidth / 2 : 0, on ? y * stage.scrollHeight - stage.clientHeight / 2 : 0);
  };

  const show = n => {
    if (n < 0 || n >= views.length) return;
    at = n;
    const title = views[n].dataset.title, pages = load(views[n]), spread = document.createElement('div');
    spread.className = 'spread';
    spread.style.setProperty('--shape', views[n].dataset.pages ? pages.length * 612 / 792 : 1563 / 980);
    pages.forEach((img, i) => { img.alt = i ? '' : title; img.draggable = false; });
    spread.append(...pages);
    stage.replaceChildren(spread);
    zoom(false);
    caption.textContent = title;
    button('prev').disabled = !n;
    button('next').disabled = n === views.length - 1;
    if (views[n + 1]) load(views[n + 1]); // ready before it's needed
  };

  views.forEach((view, n) => view.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // open in a new tab as usual
    e.preventDefault();
    reader.showModal();
    show(n);
    stage.focus();
  }));

  const act = {
    prev: () => show(at - 1),
    next: () => show(at + 1),
    zoom: () => zoom(!stage.classList.contains('zoomed')),
    close: () => reader.close(),
  };
  reader.addEventListener('click', e => {
    const name = e.target.dataset.do;
    if (name) act[name]();
    else if (e.target.matches('.spread img') && matchMedia('(hover: hover)').matches) {
      const box = stage.firstChild.getBoundingClientRect();
      zoom(!stage.classList.contains('zoomed'), (e.clientX - box.x) / box.width, (e.clientY - box.y) / box.height);
    }
  });
  reader.addEventListener('close', () => {
    stage.replaceChildren();
    views[at].focus({ preventScroll: true });
    views[at].scrollIntoView({ block: 'nearest' });
  });

  // Runs before the galaxy's own key handler, so Esc closes only the reader
  addEventListener('keydown', e => {
    if (!reader.open) return;
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft') act.prev();
    else if (e.key === 'ArrowRight') act.next();
    else return;
    e.preventDefault();
  }, true);
  reader.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples behind the reader
  addEventListener('hashchange', () => { if (reader.open) reader.close(); });

  // Swipe sideways to turn the page, unless pinched in
  let from = null;
  stage.addEventListener('touchstart', e => {
    from = e.touches.length === 1 && visualViewport.scale < 1.05 && !stage.classList.contains('zoomed') ? e.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) act[dx < 0 ? 'next' : 'prev']();
    from = null;
  });
}
