/* card collection */
(() => {
  const root = document.getElementById('cards');
  if (!root) return;
  const API = 'https://api.tcgdex.net/v2/en/cards/', SHOWN = 5, LIVE = 1, ROWS = 4; // lowest price to show, to look up
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const SHORT = { 'Near Mint': 'NM', 'Lightly Played': 'LP', 'Moderately Played': 'MP', 'Heavily Played': 'HP', Damaged: 'DMG', Sealed: 'Sealed' };
  const usd = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const today = new Date().toLocaleDateString('en-CA');
  const saved = (() => {
    try { const s = JSON.parse(localStorage.cards); return s.day === today ? s : null; } catch { return null; }
  })() || { day: today, live: {} };

  const fill = (tile, c) => {
    const picture = c.picture || (c.image ? `${c.image}/low.webp` : c.tcg && `https://tcgplayer-cdn.tcgplayer.com/product/${c.tcg}_400w.jpg`);
    const face = picture
      ? make('img', { src: picture, width: 245, height: 337, loading: 'lazy', alt: c.name })
      : make('span', { className: 'blank', textContent: c.name });
    const label = [c.n > 1 && `${c.n}×`, c.year, c.set.replace(/[()]/g, '')].filter(Boolean).join(' ');
    const href = c.page || (c.tcg ? `https://www.tcgplayer.com/product/${c.tcg}` : `https://www.tcgplayer.com/search/all/product?q=${encodeURIComponent(c.name)}`);
    const shape = make('span', { className: 'shape', textContent: SHORT[c.condition] || c.condition || '', title: c.condition || '' });
    shape.dataset.is = SHORT[c.condition] || '';
    tile.replaceChildren(make('a', { href, target: '_blank', rel: 'noopener' }, face,
      make('p', { className: 'note' }, make('b', { textContent: usd(c.price) }), make('span', { className: 'move' }), shape), make('p', {}, label)));
    return tile;
  };

  const shorten = grid => { // four rows at first
    let rows = ROWS;
    const more = make('button', { type: 'button', textContent: 'Show more' }), all = make('button', { type: 'button' });
    const bar = make('div', { className: 'more' }, more, all);
    const cut = () => {
      const tiles = [...grid.children].filter(li => !li.hidden), columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      if (!grid.offsetWidth) return;
      tiles.forEach((li, i) => li.classList.toggle('cut', i >= rows * columns));
      const left = tiles.length > rows * columns;
      more.hidden = !left;
      all.textContent = left ? `Show all` : 'Show less';
      bar.hidden = tiles.length <= ROWS * columns;
    };
    more.addEventListener('click', () => { rows += ROWS; cut(); });
    all.addEventListener('click', () => {
      const less = more.hidden;
      rows = less ? ROWS : Infinity;
      cut();
      if (less) bar.scrollIntoView({ block: 'center' });
    });
    new ResizeObserver(cut).observe(grid);
    return Object.assign(bar, { cut });
  };

  const load = async () => {
    const { date, cards } = await (await fetch(`cards/cards.json?d=${today}`)).json();
    const since = new Date(`${date}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const key = c => `${c.id} ${c.kind}`;
    const worth = c => c.market && saved.live[key(c)] ? c.price * saved.live[key(c)] / c.market : c.price;
    const total = make('b'), change = make('span'), sum = make('p', { className: 'total' }, total, change);
    const grid = make('ul', { className: 'cards' });
    const tiles = cards.map(c => {
      const tile = fill(make('li'), c);
      grid.append(tile);
      return { c, tile, price: tile.querySelector('b'), move: tile.querySelector('.move') };
    });
    const bar = shorten(grid);
    const draw = () => {
      let now = 0, then = 0;
      for (const { c, price, move, tile } of tiles) {
        const w = worth(c), p = Math.round((w / c.price - 1) * 100);
        now += w * c.n;
        then += c.price * c.n;
        tile.hidden = w <= SHOWN;
        price.textContent = usd(w);
        move.textContent = p ? ` ${p > 0 ? '+' : '−'}${Math.abs(p)}%` : '';
      }
      const d = Math.round((now - then) * 100) / 100;
      total.textContent = usd(now);
      change.textContent = d ? `${d > 0 ? '+' : '−'}${usd(Math.abs(d))} since ${since}` : `as of ${since}`;
      bar.cut();
    };
    draw();
    root.replaceChildren(sum, picker(() => root.replaceChildren(...mine)), grid, bar);
    const mine = [...root.children];

    const left = cards.filter(c => c.market && c.price >= LIVE && !saved.live[key(c)]);
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let c; (c = left.shift());) {
        try {
          const found = await (await fetch(API + c.id)).json();
          const price = found.pricing?.tcgplayer?.[c.kind]?.marketPrice;
          if (price) saved.live[key(c)] = price;
        } catch { /* keeps the saved price */ }
      }
    }));
    try { localStorage.cards = JSON.stringify(saved); } catch { /* private browsing */ }
    draw();
  };

  /* ---- Someone else's Collectr export ---- */
  const COLUMNS = { // both of Collectr's layouts
    name: ['name', 'product name'], set: ['set'], number: ['card number'], n: ['quantity'], price: ['market price'],
    condition: ['condition', 'card condition'], finish: ['finish', 'variance'], grade: ['grade'], override: ['price override'], watch: ['watchlist'],
  };
  const NEEDED = ['name', 'set', 'number', 'n', 'price'], MOST = 200;
  const SETS = { // names TCGdex spells differently
    'sun moon base set': 'sm1', 'sm base set': 'sm1', 'sword shield base set': 'swsh1', 'scarlet violet base set': 'sv01', 'xy base set': 'xy1',
    'sun moon promo': 'smp', 'sm promos': 'smp', 'sword shield promo': 'swshp', 'sword shield promo cards': 'swshp', 'scarlet violet promo': 'svp',
    'scarlet violet promo cards': 'svp', 'xy promos': 'xyp', 'black white promos': 'bwp', 'diamond pearl promos': 'dpp', 'mega evolution promos': 'mep',
    'mega evolution promo': 'mep', 'hgss promos': 'hgssp', 'wotc promo': 'basep', 'nintendo promos': 'np', 'hidden fates shiny vault': 'sma',
    'shining fates shiny vault': 'swsh4.5sv', 'crown zenith galarian gallery': 'swsh12.5gg', 'scarlet violet 151': 'sv03.5', 'base set shadowless': 'base1',
  };
  const plain = s => s.replace(/^[A-Z0-9.&-]+( -|:) /, '').toLowerCase().normalize('NFKD').replace(/&|\band\b|[^a-z0-9 ]/g, ' ').replace(/ +/g, ' ').trim();
  const words = s => new Set(plain(s.replace(/\(.*?\)/g, '')).split(' '));
  const bare = s => s.split('/')[0].trim().replace(/^0+(?=.)/, '').toUpperCase();
  const amount = s => +(s || '').replace(/[$,\s]/g, '');

  const rows = text => {
    const all = [[]];
    let cell = '', quoted = false;
    const end = () => { all.at(-1).push(cell.trim()); cell = ''; };
    text = text.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch !== '"') cell += ch;
        else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') end();
      else if (ch === '\n') { end(); all.push([]); } else cell += ch;
    }
    end();
    return all.filter(row => row.some(Boolean));
  };
  const read = text => {
    const [head = [], ...body] = rows(text), names = head.map(h => h.toLowerCase().replace(/\s*\(.*\)$/, ''));
    const at = Object.fromEntries(Object.entries(COLUMNS).map(([key, options]) => [key, names.findIndex(n => options.includes(n))]));
    const missing = NEEDED.filter(key => at[key] < 0).map(key => COLUMNS[key][0]);
    if (missing.length) throw Error(`That doesn’t look like a Collectr export. Missing: ${missing.join(', ')}.`);
    const cards = body.map(row => {
      const get = key => row[at[key]] || '', graded = /\d/.test(get('grade')) && get('grade');
      return {
        name: get('name'), set: get('set'), number: get('number'), n: amount(get('n')), price: amount(get('override')) || amount(get('price')),
        condition: graded || get('condition'), watch: /^(true|yes|1)$/i.test(get('watch')),
      };
    }).filter(c => c.name && c.n > 0 && c.price >= 0 && !c.watch);
    if (!cards.length) throw Error('There aren’t any cards in that file.');
    return cards.sort((a, b) => b.price - a.price);
  };

  const json = async path => {
    const found = await fetch(`https://api.tcgdex.net/v2/en/${path}`);
    if (!found.ok) throw Error(path);
    return found.json();
  };
  let shelf, turn = 0;
  const sets = {};
  const look = async c => { // picture, year and TCGplayer page
    shelf ||= json('sets').then(all => Object.fromEntries(all.map(s => [plain(s.name), s.id])));
    const id = SETS[plain(c.set)] || (await shelf)[plain(c.set)];
    if (!id || !c.number) return;
    const set = await (sets[id] ||= json(`sets/${id}`));
    c.year = set.releaseDate?.slice(0, 4);
    const match = set.cards.find(o => bare(o.localId) === bare(c.number) && [...words(o.name)].some(w => words(c.name).has(w)));
    if (!match) return;
    c.image = match.image;
    const { pricing, variants_detailed: kinds = [] } = await json(`cards/${match.id}`);
    c.tcg = Object.values(pricing?.tcgplayer || {}).find(p => p?.productId)?.productId || kinds.find(k => k.thirdParty?.tcgplayer)?.thirdParty.tcgplayer;
  };
  const theirs = async (cards, back) => {
    const now = ++turn, count = cards.reduce((sum, c) => sum + c.n, 0), over = cards.filter(c => c.price > SHOWN);
    const shown = (over.length ? over : cards).slice(0, MOST), grid = make('ul', { className: 'cards' });
    const tiles = shown.map(c => fill(make('li'), c));
    grid.append(...tiles);
    const away = make('button', { type: 'button', textContent: '← Back to Bonnie’s cards' });
    away.addEventListener('click', () => { turn++; document.body.classList.remove('theirs'); back(); });
    root.replaceChildren(
      make('h4', { textContent: 'Your cards', tabIndex: -1 }),
      make('p', { className: 'total' }, make('b', { textContent: usd(cards.reduce((sum, c) => sum + c.n * c.price, 0)) }), make('span', { textContent: `${count.toLocaleString('en-US')} cards` })),
      picker(back, away), grid, shorten(grid),
    );
    document.body.classList.add('theirs');
    root.firstChild.focus({ preventScroll: true });
    root.closest('.panel').scrollTop = 0;
    const left = shown.map((c, i) => [c, tiles[i]]);
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let next; now === turn && (next = left.shift());) {
        try { await look(next[0]); } catch { /* stays a plain tile */ }
        fill(next[1], next[0]);
      }
    }));
  };
  const picker = (back, ...more) => {
    const file = make('input', { type: 'file', accept: '.csv,text/csv' }), said = make('p', { className: 'note', textContent: 'Itll stay local dw.' });
    said.setAttribute('role', 'status');
    file.addEventListener('change', async () => {
      const [chosen] = file.files;
      file.value = '';
      if (!chosen) return;
      try {
        if (chosen.size > 5e6) throw Error('That file is too big to be a Collectr export.');
        await theirs(read(await chosen.text()), back);
      } catch (problem) { said.textContent = problem.message; }
    });
    return make('div', { className: 'picker' }, make('label', {}, file, more.length ? 'Upload another' : 'Upload your Collectr CSV'), ...more, said);
  };

  let asked = false;
  const open = () => {
    if (asked || !root.closest('.panel').classList.contains('on')) return;
    asked = true;
    load().catch(() => { root.textContent = 'Couldn’t load the cards.'; asked = false; });
  };
  addEventListener('hashchange', open);
  open();
})();
