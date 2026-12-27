# cards.json to history.json: what today's cards were worth over the past year, next to other investments
import gzip, json, subprocess, tempfile, time
from datetime import date, datetime, timedelta
from pathlib import Path

HERE = Path(__file__).parent
CACHE = Path.home() / '.cache' / 'card-prices'
FUNDS = ['VOO', 'GLD', 'BRK-B']

def back(day, months):
    y, m = divmod(day.year * 12 + day.month - 1 - months, 12)
    for d in range(day.day, 0, -1):
        try: return date(y, m + 1, d)
        except ValueError: pass

def curl(url, *extra):
    return subprocess.run(['curl', '-sfm', '90', '--retry', '2', '-A', 'Mozilla/5.0', *extra, url], capture_output=True).stdout

refused = False

def prices(day):
    global refused
    saved = CACHE / f'{day}.json.gz'
    if saved.exists(): return json.loads(gzip.decompress(saved.read_bytes()))
    if refused or day >= date.today(): return {}
    time.sleep(10)  # the archive allows one request every 5 seconds
    with tempfile.TemporaryDirectory() as box:
        file = Path(box) / 'prices.7z'
        file.write_bytes(curl(f'https://tcgcsv.com/archive/tcgplayer/prices-{day}.ppmd.7z', '--retry', '0'))
        subprocess.run(['bsdtar', '-xf', str(file), '-C', box, *[f'{day}/{c}' for c in (3, 27, 85)]], capture_output=True)
        found = {}
        for f in Path(box).glob('*/*/*/prices'):
            for p in json.loads(f.read_text())['results']:
                if p['marketPrice']: found[f"{p['productId']} {p['subTypeName']}"] = p['marketPrice']
    refused = not found
    if found:
        CACHE.mkdir(parents=True, exist_ok=True)
        saved.write_bytes(gzip.compress(json.dumps(found).encode()))
    return found

def fund(name):
    r = json.loads(curl(f'https://query1.finance.yahoo.com/v8/finance/chart/{name}?range=2y&interval=1d'))['chart']['result'][0]
    closes = zip(r['timestamp'], r['indicators']['adjclose'][0]['adjclose'])
    return [(str(datetime.fromtimestamp(t).date()), c) for t, c in closes if c]

def main():
    cards = [c for c in json.loads((HERE / 'cards.json').read_text())['cards']]
    today = date.today()
    first = back(today, 12) - timedelta(7)
    year = [first + timedelta(d) for d in range((today - first).days)]
    # Saturdays, plus every fourth day lately. Fixed dates, so each is only downloaded once
    wanted = {d for d in year if d.weekday() == 5 or (d.toordinal() % 4 == 0 and d >= back(today, 1) - timedelta(4)) or (d.month, d.day) == (12, 31)}
    days = sorted(wanted | {d for d in year if (CACHE / f'{d}.json.gz').exists()})
    tables = [prices(d) for d in days]
    missing = [str(d) for d, t in zip(days, tables) if not t]
    if missing: print('no prices for', *missing)
    days, tables = zip(*[(d, t) for d, t in zip(days, tables) if t])

    total, known = [0] * len(days), 0
    for c in cards:
        keys = [k for k in (f"{c.get('tcg')} {f}" for f in (c['finish'], 'Normal', 'Holofoil', 'Reverse Holofoil')) if k in tables[-1]]
        line = [t.get(keys[0]) for t in tables] if keys else [1] * len(days)
        if keys: known += c['n'] * c['price']
        for i in reversed(range(len(line))): line[i] = line[i] or line[i + 1]  # not out yet: flat
        for i, p in enumerate(line): total[i] += c['n'] * c['price'] * p / line[-1]
    lines = {'cards': [round(v, 2) for v in total]}
    for name in FUNDS:
        closes = fund(name)
        lines[name] = [round(next(c for d, c in reversed(closes) if d <= str(day)), 2) for day in days]
    (HERE / 'history.json').write_text(json.dumps({'days': [str(d) for d in days], 'lines': lines}, separators=(',', ':')))
    print(len(days), 'days from', days[0], 'to', days[-1], f'covering {known / total[-1]:.0%} of the value')

if __name__ == '__main__': main()
