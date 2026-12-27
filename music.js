/* Spotify history */
(() => {
  const FIRST = [ // play random once done
    ['on the street (with J. Cole)', 'j-hope', '5wxYxygyHpbgv0EXZuqb9V'],
    ['NEURON (with Gaeko, yoonmirae)', 'j-hope', '11sirgYaEutV40tkvgpHN6'],
  ];
  const YEARS = [
    { year: 2021, minutes: 160849, genre: 'J-pop',
      artists: ['美波', 'KANA-BOON', 'Yu-Peng Chen', 'Ryokuoushoku Shakai', 'Roselia'],
      songs: [['アメヲマツ、', '美波', '0UtSPZyW63m5ZHODCwhakB'], ['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln'], ['Palette', 'IU', '3y7ByLZ05tluscOTRgEJ9Y'], ['カワキヲアメク', '美波', '3kUWZiVYJ4YQOl0u7Y1Og8'], ['カタオモイ', 'Aimer', '6g93YtKKHU2H1qIqhLIL0Y']] },
    { year: 2022, minutes: 285346, genre: 'Anime',
      artists: ['BTS', 'IU', 'Vaundy', 'Bo Burnham', 'TWICE'],
      songs: [['踊り子', 'Vaundy', '1uK4zAdMcBRyinAOArUA5X'], ['eight (Prod. & Feat. SUGA)', 'IU', '0pYacDCZuRhcrwGUA5nTBe'], ['How can I love the heartbreak, you’re the one I love', 'AKMU', '0hqj5JBnFt1BHEz2UCFwrl'], ['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln'], ['Psycho', 'Red Velvet', '3CYH422oy1cZNoo0GTG1TK']] },
    { year: 2023, minutes: 286565, genre: 'K-Pop',
      artists: ['TWICE', 'BTS', 'Stray Kids', 'Vaundy', 'Orangestar'],
      songs: [['odoriko', 'Vaundy', '1uK4zAdMcBRyinAOArUA5X'], ['God’s Menu', 'Stray Kids', '4XPXrcpyNr30Km6aPiflJy'], ['DOMINO', 'Stray Kids', '6Ib6RkvLBMD85bov85apSL'], ['CRAZY STUPID LOVE', 'TWICE', '0jn8sYeWOdYHjdF2cBmF75'], ['ANTIFRAGILE', 'LE SSERAFIM', '4fsQ0K37TOXa3hEQfjEic1']] },
    { year: 2024, minutes: 230325, genre: '', // not on the card
      artists: ['TOMORROW X TOGETHER', 'TWICE', 'BTS', 'IVE', 'tripleS'],
      songs: [['Miracle', 'TOMORROW X TOGETHER', '3FAmnX3nUGsue2TcNEnq0t'], ['Blue Hour', 'TOMORROW X TOGETHER', '3ObPkJQAgjAhTwYvDhPrAW'], ['Can’t We Just Leave the Monster Alive?', 'TOMORROW X TOGETHER', '4O7sUONPtqPBUKXuAMsoak'], ['Crazier', 'LE SSERAFIM', '3druZC9WrM7UUv82PX0SfA'], ['No Rules', 'TOMORROW X TOGETHER', '1lb61ya67YS87CtjYN0bil']] },
    { year: 2025, minutes: 206263, genre: 'K-Pop',
      artists: ['TWICE', 'BTS', 'DAY6', 'LE SSERAFIM', 'ROSÉ'],
      songs: [['Afterthought', 'Joji & BENEE', '6zvqq50PL7io0rprbkrYc9'], ['Perm', 'Bruno Mars', '1I6pKIyaBp4OebTGLJpCCC'], ['Without You', '', ''], ['I Would', '', ''], ['So Cynical (Badum)', 'LE SSERAFIM', '1Hw8WhXlRjfUFDMykf92gA']] },
    { year: 2026, minutes: 139259, genre: 'K-Pop',
      artists: ['Lauv', 'Joji', 'BTS', 'TWICE', 'eaJ'],
      songs: [['Car Crash', 'eaJ', '6mZ6SNzhdYJg9cN22RoZip'], ['LAST GOODBYE', 'sunkis', '4sTjUYjIC02RkNa1A8rWjE'], ['Senses', 'MICO', '1y5h2rARaMMsNpSLIgfMfT'], ['777', 'Joji', '4tR1B9oWDnnFPvIrkqgaV2'], ['Gimme Love', 'Joji', '2hfoyc7ve6xM4ZEiNIiU1B']] },
  ];

  const root = document.getElementById('wrapped');
  if (!root) return;
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const say = n => n.toLocaleString('en-US');

  /* ---- Player ---- */
  const pool = [...new Map(YEARS.flatMap(y => y.songs).filter(s => s[2]).map(s => [s[2], s])).values()];
  const uri = song => `spotify:track:${song[2]}`;
  let now = FIRST[0], queue = FIRST.slice(1), bag = [], player = null, asked = false, wanted = false;
  let playing = false, nearEnd = false, ended = '', misses = 0;
  const draw = () => { // no repeats until all have played
    if (!bag.length) bag = pool.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map(p => p[1]).filter(s => s !== now);
    return bag.pop();
  };
  const mark = () => { for (const b of root.querySelectorAll('[data-song]')) b.toggleAttribute('data-on', b.dataset.song === now[2]); };
  const slot = make('a', { target: '_blank', rel: 'noopener', href: `https://open.spotify.com/track/${now[2]}`, textContent: `${now[0]} on Spotify` }); // fallback link
  const screen = make('div', { className: 'tv' }, slot);
  const skip = make('button', { type: 'button', textContent: 'Next →' });

  const play = song => {
    now = song;
    nearEnd = false;
    mark();
    if (!player) { wanted = true; return load(); }
    player.loadUri(uri(song));
    player.play();
  };
  const next = () => play(queue.shift() || draw());
  const update = ({ data }) => {
    if (ended && data.playingURI === ended) return; // late updates from the last song
    ended = '';
    playing = !data.isPaused;
    const { position, duration } = data;
    if (!duration) return;
    if (playing && position > 0) misses = 0;
    // song ended
    if (position >= duration - 250 || (nearEnd && data.isPaused && position < 500)) {
      ended = data.playingURI;
      return next();
    }
    nearEnd = duration - position < 2500;
  };
  const load = () => {
    if (asked) return;
    asked = true;
    window.onSpotifyIframeApiReady = api => api.createController(slot, { uri: uri(now), width: '100%', height: 152 }, made => {
      made.addListener('playback_update', update);
      made.addListener('error', () => { if (player && ++misses < 5) next(); }); // skip unavailable songs
      made.addListener('ready', () => {
        if (player) return;
        player = made;
        if (wanted) play(now);
      });
    });
    document.head.append(make('script', { src: 'https://open.spotify.com/embed/iframe-api/v1', async: true }));
  };
  skip.addEventListener('click', next);
  // loads when scrolled near
  const panel = root.closest('.panel');
  new IntersectionObserver((seen, watcher) => {
    if (!seen.some(s => s.isIntersecting) || !panel.classList.contains('on')) return;
    watcher.disconnect();
    load();
  }, { root: panel, rootMargin: '600px' }).observe(screen);
  addEventListener('hashchange', () => { if (playing && !panel.classList.contains('on')) player.pause(); });

  /* ---- Chart ---- */
  const TOP = 300000, graph = make('div', { className: 'graph' }), detail = make('div', { className: 'year' });
  for (const line of [100000, 200000, 300000]) {
    const rule = make('i', {}, make('span', { textContent: `${line / 1000}k` }));
    rule.style.bottom = `calc(1.75rem + (100% - 1.75rem) * ${line / TOP})`; // 1.75rem = year labels
    rule.setAttribute('aria-hidden', 'true');
    graph.append(rule);
  }
  const svg = (tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  const line = svg('svg', { viewBox: `0 0 ${YEARS.length} 1`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  line.append(svg('polyline', { points: YEARS.map((y, i) => `${i + 0.5},${1 - y.minutes / TOP}`).join(' ') }));
  graph.append(line);
  const buttons = YEARS.map(y => {
    const dot = make('span', { className: 'dot' }, make('span', { className: 'value', textContent: say(y.minutes) }));
    dot.style.bottom = `${y.minutes / TOP * 100}%`;
    const b = make('button', { type: 'button' }, make('span', { className: 'plot' }, dot), make('span', { className: 'tick', textContent: y.year }));
    b.setAttribute('aria-label', `${y.year}: ${say(y.minutes)} minutes`);
    b.addEventListener('click', () => show(y));
    graph.append(b);
    return b;
  });
  const show = y => {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', YEARS[i] === y));
    const songs = make('ol', {}, ...y.songs.map(([name, artist, id]) => {
      if (!id) return make('li', {}, name);
      const b = make('button', { type: 'button', textContent: name });
      b.dataset.song = id;
      b.title = `Play ${name} by ${artist}`;
      b.toggleAttribute('data-on', now[2] === id);
      b.addEventListener('click', () => play([name, artist, id]));
      return make('li', {}, b);
    }));
    detail.replaceChildren(
      make('p', { className: 'sum' }, make('b', { textContent: `${y.year}: ${say(y.minutes)} minutes` }), ` (${Math.round(y.minutes / 1440)} days)`),
      make('div', {}, make('h4', { textContent: 'Top artists' }), make('ol', {}, ...y.artists.map(a => make('li', { textContent: a })))),
      make('div', {}, make('h4', { textContent: 'Top songs' }), songs),
    );
  };
  root.replaceChildren(
    screen, make('div', { className: 'deck' }, skip),
    make('h4', { textContent: 'Minutes listened each year' }), graph, detail,
  );
  show(YEARS.at(-1));
})();
