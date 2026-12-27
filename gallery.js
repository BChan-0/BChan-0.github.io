/* Opens an artwork full screen. */
(() => {
  const works = [...document.querySelectorAll('.works a')];
  const viewer = document.getElementById('viewer');
  const wall = document.querySelector('.works');
  if (wall) {
    const lanes = [0, 1].map(() => ({ div: document.createElement('div'), tall: 0 }));
    for (const piece of [...wall.children]) {
      const lane = lanes[lanes[1].tall < lanes[0].tall ? 1 : 0];
      for (const img of piece.querySelectorAll('img')) lane.tall += img.getAttribute('height') / img.getAttribute('width');
      lane.tall += 0.25; // the caption
      lane.div.append(piece);
    }
    wall.replaceChildren(...lanes.map(l => l.div));
    wall.classList.add('lanes');
  }
  if (!works.length || !viewer) return;
  const picture = viewer.querySelector('img'), caption = viewer.querySelector('p');
  let at = 0;
  const show = n => {
    at = (n + works.length) % works.length;
    const small = works[at].querySelector('img');
    picture.src = works[at].href;
    picture.alt = small.alt;
    picture.width = small.width * 10; // shape is known before the file arrives
    picture.height = small.height * 10;
    for (const work of works) work.live?.(false);
    works[at].live?.(true);
    caption.textContent = works[at].parentNode.querySelector('figcaption').innerText.replace('\n', ', ');
  };
  works.forEach((work, n) => work.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(n);
    viewer.showModal();
  }));
  viewer.addEventListener('click', e => {
    const step = e.target.dataset.step;
    if (step) show(at + +step);
    else if (!e.target.closest('img, canvas, p, [data-wire]')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    works[at].live?.(false);
    picture.removeAttribute('src');
    works[at].focus();
  });
  // Runs before the graphic key handler
  addEventListener('keydown', e => {
    if (!viewer.open) return;
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (viewer.classList.contains('live') && !e.shiftKey) return; // rotate and shift
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  }, true);
  viewer.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples behind
  addEventListener('hashchange', () => { if (viewer.open) viewer.close(); });
})();
