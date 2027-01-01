/* Spotify history */
(() => {
  const FIRST = [ // play random when done
    ['on the street (with J. Cole)', 'j-hope', '5wxYxygyHpbgv0EXZuqb9V'],
    ['NEURON (with Gaeko, yoonmirae)', 'j-hope', '11sirgYaEutV40tkvgpHN6'],
  ];
  const YEARS = [
    { year: 2019, minutes: 6950, genre: '', from: 'May 30',
      artists: ['BTS', 'TWICE', 'Red Velvet', 'BLACKPINK', 'Brian Balmages'],
      songs: [['HOME', 'BTS', '7lthOBXNue2IvedLRfkod8'], ['I’m Fine', 'BTS', '0EQMrxdeiBhry9JCxskko3'], ['Dionysus', 'BTS', '6JdS5rJvJaRA7B1tcm7kxZ'], ['Lights', 'BTS', '44vXWYTcdrejrIQZEoHzl8'], ['DNA', 'BTS', '6Z7m5DLNPOaPg9T6nXK0rQ']] },
    { year: 2020, minutes: 76842, genre: '',
      artists: ['KANA-BOON', 'Toby Fox', '美波', 'BTS', 'Leslie Odom Jr.'],
      songs: [['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln'], ['Torch of Liberty', 'KANA-BOON', '3YblgwBrb747gUzuh2CgYF'], ['アメヲマツ、', '美波', '0UtSPZyW63m5ZHODCwhakB'], ['Guns and Ships', 'Leslie Odom Jr.', '7m9XR7FquXLP1FewdAcNS9'], ['シルエット', 'KANA-BOON', '21z1GxeHjfD3qkaF5CgCTO']] },
    { year: 2021, minutes: 213863, genre: 'J-pop',
      artists: ['美波', 'KANA-BOON', 'Yu-Peng Chen', 'Ryokuoushoku Shakai', 'Roselia'],
      songs: [['アメヲマツ、', '美波', '0UtSPZyW63m5ZHODCwhakB'], ['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln'], ['Palette', 'IU', '3y7ByLZ05tluscOTRgEJ9Y'], ['カワキヲアメク', '美波', '3kUWZiVYJ4YQOl0u7Y1Og8'], ['カタオモイ', 'Aimer', '6g93YtKKHU2H1qIqhLIL0Y']] },
    { year: 2022, minutes: 345507, genre: 'Anime',
      artists: ['BTS', 'IU', 'Vaundy', 'Bo Burnham', 'TWICE'],
      songs: [['踊り子', 'Vaundy', '1uK4zAdMcBRyinAOArUA5X'], ['eight (Prod. & Feat. SUGA)', 'IU', '0pYacDCZuRhcrwGUA5nTBe'], ['How can I love the heartbreak, you’re the one I love', 'AKMU', '0hqj5JBnFt1BHEz2UCFwrl'], ['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln'], ['Psycho', 'Red Velvet', '3CYH422oy1cZNoo0GTG1TK']] },
    { year: 2023, minutes: 324207, genre: 'K-Pop',
      artists: ['TWICE', 'BTS', 'Stray Kids', 'Vaundy', 'Orangestar'],
      songs: [['odoriko', 'Vaundy', '1uK4zAdMcBRyinAOArUA5X'], ['God’s Menu', 'Stray Kids', '4XPXrcpyNr30Km6aPiflJy'], ['DOMINO', 'Stray Kids', '6Ib6RkvLBMD85bov85apSL'], ['CRAZY STUPID LOVE', 'TWICE', '0jn8sYeWOdYHjdF2cBmF75'], ['ANTIFRAGILE', 'LE SSERAFIM', '4fsQ0K37TOXa3hEQfjEic1']] },
    { year: 2024, minutes: 273721, genre: '', // not on the card
      artists: ['TOMORROW X TOGETHER', 'TWICE', 'BTS', 'IVE', 'tripleS'],
      songs: [['Miracle', 'TOMORROW X TOGETHER', '3FAmnX3nUGsue2TcNEnq0t'], ['Blue Hour', 'TOMORROW X TOGETHER', '3ObPkJQAgjAhTwYvDhPrAW'], ['Can’t We Just Leave the Monster Alive?', 'TOMORROW X TOGETHER', '4O7sUONPtqPBUKXuAMsoak'], ['Crazier', 'LE SSERAFIM', '3druZC9WrM7UUv82PX0SfA'], ['No Rules', 'TOMORROW X TOGETHER', '1lb61ya67YS87CtjYN0bil']] },
    { year: 2025, minutes: 242941, genre: 'K-Pop',
      artists: ['TWICE', 'BTS', 'DAY6', 'LE SSERAFIM', 'ROSÉ'],
      songs: [['Afterthought', 'Joji & BENEE', '6zvqq50PL7io0rprbkrYc9'], ['Perm', 'Bruno Mars', '1I6pKIyaBp4OebTGLJpCCC'], ['Without You', 'G-DRAGON', '3V375E3xldRPEEcIKiw83l'], ['I Would', 'DAY6', '14GROeHpGT7elxuRYpGkQm'], ['So Cynical (Badum)', 'LE SSERAFIM', '1Hw8WhXlRjfUFDMykf92gA']] },
    { year: 2026, minutes: 160546, genre: 'K-Pop',
      artists: ['Lauv', 'Joji', 'BTS', 'TWICE', 'eaJ'],
      songs: [['Car Crash', 'eaJ', '6mZ6SNzhdYJg9cN22RoZip'], ['LAST GOODBYE', 'sunkis', '4sTjUYjIC02RkNa1A8rWjE'], ['Senses', 'MICO', '1y5h2rARaMMsNpSLIgfMfT'], ['777', 'Joji', '4tR1B9oWDnnFPvIrkqgaV2'], ['Gimme Love', 'Joji', '2hfoyc7ve6xM4ZEiNIiU1B']] },
  ];

  const SONGS = [ // all time: plays, hours
    ['アメヲマツ、', '美波', '0UtSPZyW63m5ZHODCwhakB', 6097, 497], ['踊り子', 'Vaundy', '4UeWKazLR1ZwwSVnLw9Ir9', 5672, 362],
    ['The Truth Untold', 'BTS', '7DEKa5Z7Cl8s3Y7imb88OM', 3702, 248], ['How can I love the heartbreak, you’re the one I love', 'AKMU', '0hqj5JBnFt1BHEz2UCFwrl', 3497, 281],
    ['CRAZY STUPID LOVE', 'TWICE', '0jn8sYeWOdYHjdF2cBmF75', 3473, 163], ['ライラック', '美波', '3WePQc3e2le4Vmh5W2idln', 3366, 282],
    ['DOMINO', 'Stray Kids', '6Ib6RkvLBMD85bov85apSL', 2965, 163], ['God’s Menu', 'Stray Kids', '4XPXrcpyNr30Km6aPiflJy', 2961, 138],
    ['Miracle', 'TOMORROW X TOGETHER', '3FAmnX3nUGsue2TcNEnq0t', 2888, 130], ['STUCK', 'TWICE', '3HSvFO7qyTaJXFTMeLhbkk', 2601, 155],
  ];
  const ARTISTS = [
    ['BTS', 36678, 2409], ['TWICE', 33045, 1766], ['TOMORROW X TOGETHER', 16934, 886], ['美波', 14958, 1233], ['IU', 11883, 729],
    ['Stray Kids', 9888, 506], ['Bo Burnham', 9847, 462], ['KANA-BOON', 9744, 661], ['Lauv', 8916, 479], ['LE SSERAFIM', 8465, 403],
  ];

  const LISTENBRAINZ = 'QuaccerMaro';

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
    if (ended && data.playingURI === ended) return;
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
    window.onSpotifyIframeApiReady = api => api.createController(slot, { uri: uri(now), width: '100%', height: 80 }, made => {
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
    if (LISTENBRAINZ) week().catch(() => {});
  }, { root: panel, rootMargin: '600px' }).observe(screen);
  addEventListener('hashchange', () => { if (playing && !panel.classList.contains('on')) player.pause(); });

  /* ---- Chart ---- */
  const TOP = 350000, graph = make('div', { className: 'graph' }), detail = make('div', { className: 'stack' });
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
  const years = YEARS.map(y => {
    const songs = make('ol', {}, ...y.songs.map(([name, artist, id]) => {
      if (!id) return make('li', {}, name);
      const b = make('button', { type: 'button', textContent: name });
      b.dataset.song = id;
      b.title = `Play ${name} by ${artist}`;
      b.addEventListener('click', () => play([name, artist, id]));
      return make('li', {}, b);
    }));
    return make('div', { className: 'year' },
      make('p', { className: 'sum' }, make('b', { textContent: `${y.year}: ${say(y.minutes)} minutes` }), ` (${Math.round(y.minutes / 1440)} days${y.from ? `, from ${y.from}` : ''})`),
      make('div', {}, make('h4', { textContent: 'Top artists' }), make('ol', {}, ...y.artists.map(a => make('li', { textContent: a })))),
      make('div', {}, make('h4', { textContent: 'Top songs' }), songs),
    );
  });
  detail.append(...years);
  const show = y => YEARS.forEach((other, i) => {
    buttons[i].setAttribute('aria-pressed', other === y);
    years[i].classList.toggle('on', other === y);
  });
  /* ---- All time ---- */
  const ranking = rows => make('ol', { className: 'ranking' }, ...rows.map(([name, artist, id, plays, hours]) => {
    const title = id ? make('button', { type: 'button', textContent: name, title: `Play ${name} by ${artist}` }) : make('span', { textContent: name });
    if (id) { title.dataset.song = id; title.addEventListener('click', () => play([name, artist, id])); }
    const bar = make('i');
    bar.style.width = `${plays / rows[0][3] * 100}%`;
    return make('li', {}, make('p', {}, title, artist && ` ${artist}`), make('p', { className: 'plays' }, make('b', { textContent: say(plays) }), hours ? ` plays, ${say(hours)} h` : plays === 1 ? ' play' : ' plays'), bar);
  }));
  const views = {
    Minutes: ['each year', make('div', {}, graph, detail)],
    Songs: ['most played', ranking(SONGS)],
    Artists: ['most played', ranking(ARTISTS.map(([name, ...rest]) => [name, '', '', ...rest]))],
  };
  const names = Object.keys(views);
  const pick = make('button', { type: 'button', title: 'Next graph' });
  const rest = make('span'), view = make('div', { className: 'stack' }, ...Object.values(views).map(v => v[1]));
  const change = name => {
    const [words, part] = views[name];
    pick.replaceChildren(make('span', { textContent: name })); // new word
    rest.textContent = words;
    for (const other of view.children) other.classList.toggle('on', other === part);
    mark();
  };
  pick.addEventListener('click', () => change(names[(names.indexOf(pick.textContent) + 1) % names.length]));
  root.replaceChildren(screen, make('div', { className: 'deck' }, make('h4', { className: 'choose' }, pick, rest), skip), view);
  change(names[0]);

  const week = async () => {
    const since = Date.now() / 1000 - 7 * 86400, songs = new Map();
    let before = '';
    for (let page = 0; page < 5; page++) { // 1000 plays each
      const got = await fetch(`https://api.listenbrainz.org/1/user/${encodeURIComponent(LISTENBRAINZ)}/listens?count=1000${before}`);
      if (!got.ok) break;
      const { listens } = (await got.json()).payload;
      const recent = listens.filter(l => l.listened_at >= since);
      for (const { track_metadata: { track_name: name, artist_name: artist, additional_info: info } } of recent) {
        const key = `${name}\n${artist}`;
        if (!songs.has(key)) songs.set(key, [name, artist, info?.spotify_id?.split('/').pop(), 0]);
        songs.get(key)[3]++;
      }
      if (recent.length < 1000) break;
      before = `&max_ts=${listens.at(-1).listened_at}`;
    }
    if (!songs.size) return;
    views['Past week'] = ['most played', ranking([...songs.values()].sort((a, b) => b[3] - a[3]).slice(0, 10))]; // newest first
    view.append(views['Past week'][1]);
    names.push('Past week');
  };
  show(YEARS.at(-1));
})();
