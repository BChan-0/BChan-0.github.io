/* Card collection against other investments */
(() => {
  const root = document.getElementById('graph');
  if (!root) return;
  const LINES = { cards: ['My Cards', '#d55181'], GLD: ['Gold (GLD)', '#c98500'], VOO: ['S&P 500 (VOO)', '#3a8ae8'], 'BRK-B': ['Berkshire (BRK.B)', '#199e70'] };
  const RANGES = { '1M': 1, '3M': 3, '6M': 6, '9M': 9, '12M': 12, YTD: 0 };
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const svg = (tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  const percent = (v, places = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(places)}%`;
  const time = day => Date.parse(`${day}T12:00Z`);
  const written = (day, year = true) => new Date(time(day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year && { year: 'numeric' }), timeZone: 'UTC' });

  const load = async () => {
    const { days, lines } = await (await fetch(`cards/history.json?d=${new Date().toLocaleDateString('en-CA')}`)).json();
    const last = days.at(-1);
    const start = months => {
      if (!months) return `${+last.slice(0, 4) - 1}-12-31`;
      const d = new Date(time(last)), day = d.getUTCDate();
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() - months);
      d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
      return d.toISOString().slice(0, 10);
    };

    const plot = make('div', { className: 'lines', tabIndex: 0 }), when = make('p', { className: 'note' });
    plot.setAttribute('role', 'slider');
    plot.setAttribute('aria-label', 'Date on the graph');
    const drawing = svg('svg', { preserveAspectRatio: 'none', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
    const cursor = make('i', { className: 'cursor' }), rules = make('div'), dates = make('div', { className: 'dates' });
    const key = make('ul', { className: 'key' }), parts = {};
    for (const [id, [name, color]] of Object.entries(LINES)) {
      const path = svg('polyline', { stroke: color }), dot = make('i', { className: 'spot' }), value = make('b');
      const swatch = make('i', { className: `line-${id}` });
      dot.style.background = color;
      swatch.style.color = color;
      path.classList.add(`line-${id}`);
      drawing.append(path);
      key.append(make('li', {}, swatch, make('span', { textContent: name }), value));
      parts[id] = { path, dot, value };
    }
    plot.append(rules, drawing, cursor, ...Object.values(parts).map(p => p.dot));

    let shown, x, y, change, at;
    const point = i => {
      at = Math.max(0, Math.min(shown.length - 1, i));
      cursor.style.left = `${x(at)}%`;
      for (const id in LINES) {
        const v = change[id][at];
        parts[id].value.textContent = percent(v);
        Object.assign(parts[id].dot.style, { left: `${x(at)}%`, top: `${y(v)}%` });
      }
      when.textContent = plot.classList.contains('live') ? written(shown[at]) : '*Dividends included.';
      plot.setAttribute('aria-valuemax', shown.length - 1);
      plot.setAttribute('aria-valuenow', at);
      plot.setAttribute('aria-valuetext', `${written(shown[at])}: ${Object.entries(LINES).map(([id, [name]]) => `${name} ${percent(change[id][at])}`).join(', ')}`);
    };
    const rest = () => { plot.classList.remove('live'); point(shown.length - 1); };
    const show = months => {
      const first = Math.max(0, days.findLastIndex(d => d <= start(months)));
      shown = days.slice(first);
      const from = time(shown[0]), span = time(last) - from;
      x = i => (time(shown[i]) - from) / span * 100;
      change = Object.fromEntries(Object.keys(LINES).map(id => [id, lines[id].slice(first).map(v => (v / lines[id][first] - 1) * 100)]));
      const all = Object.values(change).flat(), low = Math.min(...all), high = Math.max(...all);
      const rough = (high - low) / 4, ten = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].map(s => s * ten).find(s => s >= rough);
      const floor = Math.floor(low / step) * step, top = Math.ceil(high / step) * step;
      y = v => (top - v) / (top - floor) * 100;
      rules.replaceChildren(...Array.from({ length: Math.round((top - floor) / step) + 1 }, (_, i) => {
        const v = floor + i * step, zero = Math.abs(v) < step / 2;
        const rule = make('i', { className: zero ? 'rule zero' : 'rule' }, make('span', { textContent: zero ? '0%' : percent(v, step < 1 ? 1 : 0) }));
        rule.style.top = `${y(v)}%`;
        return rule;
      }));
      for (const id in LINES) parts[id].path.setAttribute('points', change[id].map((v, i) => `${x(i)},${y(v)}`).join(' '));
      dates.replaceChildren(make('span', { textContent: written(shown[0]) }), make('span', { textContent: written(last) }));
      rest();
    };

    const nearest = e => {
      const box = drawing.getBoundingClientRect(), want = (e.clientX - box.left) / box.width * 100;
      plot.classList.add('live');
      point(shown.reduce((best, _, i) => (Math.abs(x(i) - want) < Math.abs(x(best) - want) ? i : best), 0));
    };
    plot.addEventListener('pointermove', nearest);
    plot.addEventListener('pointerdown', nearest);
    plot.addEventListener('pointerleave', rest);
    plot.addEventListener('blur', rest);
    plot.addEventListener('keydown', e => {
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: shown.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      plot.classList.add('live');
      point(to);
    });

    const picks = make('div', { className: 'picks' }, ...Object.entries(RANGES).map(([name, months]) => {
      const b = make('button', { type: 'button', textContent: name });
      b.addEventListener('click', () => {
        for (const other of picks.children) other.setAttribute('aria-pressed', other === b);
        show(months);
      });
      return b;
    }));
    root.replaceChildren(picks, key, plot, dates, when);
    [...picks.children].find(b => b.textContent === '12M').click();
  };

  let asked = false;
  const open = () => {
    if (asked || !root.closest('.panel').classList.contains('on')) return;
    asked = true;
    load().catch(() => { root.textContent = 'Couldn’t load the graph.'; asked = false; });
  };
  addEventListener('hashchange', open);
  open();
})();
