# Collectr export to cards.json: python3 cards/build.py ~/Downloads/collectr_portfolio.csv
import csv, json, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

import history

API = 'https://api.tcgdex.net/v2/en/cards/'
CATALOG = 'https://tcgcsv.com/tcgplayer/'
CATEGORIES = [3, 85, 27]  # Pokemon, Pokemon Japan, Dragon Ball Super
SETS = {
    'Unified Minds': 'sm11', 'Double Crisis': 'dc1', 'Diamond and Pearl Promos': 'dpp', 'Evolutions': 'xy12',
    'Celestial Storm': 'sm7', 'Sun & Moon Promo': 'smp', 'Dragon Majesty': 'sm7.5', 'XY Promos': 'xyp',
    'Ultra Prism': 'sm5', 'Dragons Exalted': 'bw6', 'Forbidden Light': 'sm6', 'Guardians Rising': 'sm2',
    'Sun & Moon Base Set': 'sm1', 'Shining Legends': 'sm3.5', 'Furious Fists': 'xy3', 'Lost Thunder': 'sm8',
    'Fates Collide': 'xy10', 'Hidden Fates: Shiny Vault': 'sma', 'Hidden Fates': 'sm115', 'Roaring Skies': 'xy6',
    'Sword & Shield Base Set': 'swsh1', 'BREAKthrough': 'xy8', 'Legendary Treasures': 'bw11', 'Rebel Clash': 'swsh2',
    'Burning Shadows': 'sm3', 'Steam Siege': 'xy11', 'Plasma Blast': 'bw10', 'Crimson Invasion': 'sm4',
    'Journey Together': 'sv09', 'Phantom Forces': 'xy4', 'Delta Reign': 'me06', 'Mega Evolution Promos': 'mep',
    'Destined Rivals': 'sv10',
}
ALIASES = {  # Collectr's set names where TCGplayer's differ
    'Sun & Moon Base Set': 'SM Base Set', 'Sun & Moon Promo': 'SM Promos', 'Mega Evolution Promos': 'ME: Mega Evolution Promo',
    'Tag Team GX All Stars': 'SM12a: TAG TEAM GX: Tag All Stars',
    '(Mythical & Legendary Collection, Dream Shine Collection)': 'CP5: Mythical & Legendary Dream Shine Collection',
}
YEARS = {  # printed on the card, for promo sets that span years
    'DP46': 2009, 'DP47': 2009, 'XY07': 2014, 'XY08': 2014, 'XY133': 2016, 'SM04': 2016, 'SM17': 2016, 'SM36': 2017,
    'SM66': 2017, 'SM67': 2017, 'SM87': 2017, 'SM88': 2017, 'SM121': 2018, 'SM123': 2018, 'SM125': 2018, 'SM141': 2018,
    'SM150': 2018, 'SM192': 2019, '39a/147': 2018, '60a/145': 2018, '92a/145': 2018, '031/149': 2012,
    'Raikou, Entei & Suicune': 2018,
}
EXTRAS = {  # not on TCGplayer
    'Gem Pack Booster Box (CN)': {'set': 'Gem Pack Vol. 1', 'year': 2025, 'picture': 'art/gem-pack.jpg', 'page': 'https://www.pricecharting.com/game/pokemon-chinese-gem-pack/sealed-booster-box'},
}
FINISH = {'Holofoil': ['holofoil'], 'Reverse Holofoil': ['reverse-holofoil'], 'Normal': ['normal']}

def words(name):
    name = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    return set(re.findall(r'[a-z]+', re.sub(r'\(.*?\)', '', name)))

def fetch(id):
    out = subprocess.run(['curl', '-sfm', '30', '--retry', '2', API + id], capture_output=True, text=True).stdout
    return json.loads(out) if out.startswith('{') else None

def catalog(path):
    out = subprocess.run(['curl', '-sfm', '60', '--retry', '2', '-A', 'card-site-builder/1.0', CATALOG + path], capture_output=True, text=True).stdout
    return json.loads(out)['results'] if out.startswith('{') else []

def plain(name):
    name = re.sub(r'^[A-Z0-9&-]+( -|:) ', '', name.strip('()'))
    return ' '.join(sorted(re.findall(r'[a-z0-9]+', name.lower())))

def group_of(row): return plain(ALIASES.get(row['Set'], row['Set']))

def number(text):
    text = text.split('/')[0].strip()
    return text.lstrip('0') or text

def product(row):
    options = products.get(group_of(row), [])
    want = row['Name'].replace('(JP)', '').replace('(CN)', '')
    if row['Card Number']:
        options = [p for p in options if number(next((e['value'] for e in p['extendedData'] if e['name'] == 'Number'), '')) == number(row['Card Number'])]
    options = [p for p in options if words(p['name']) & words(want)] or (options if len(options) == 1 else [])
    score = lambda p: len(set(plain(want).split()) & set(plain(p['name']).split())) / len(set(plain(want).split()) | set(plain(p['name']).split()))
    best = max(options, key=score, default=None)
    return best if best and (row['Card Number'] or score(best) > 0.6) else None

def look(row):
    card = {'name': row['Name'], 'set': row['Set'], 'n': int(row['Quantity']), 'price': float(row['Market Price'])}
    year = YEARS.get(row['Card Number'] or row['Name']) or years.get(group_of(row))
    if year: card['year'] = int(year)
    card['finish'] = row['Finish'] or 'Normal'
    card['condition'] = row['Condition']
    card.update(EXTRAS.get(row['Name'], {}))
    item = product(row)
    if item:
        card['tcg'] = item['productId']
        if '-v' in sys.argv: print(f"{row['Name']} | {row['Set']} {row['Card Number']} -> {item['name']}")
    digits = row['Card Number'].split('/')[0]
    if row['Set'] not in SETS or not digits: return card, 'price stays fixed'
    tries = dict.fromkeys([digits, digits.lstrip('0'), digits.zfill(3), digits.zfill(2)])
    found = next((c for c in (fetch(f"{SETS[row['Set']]}-{t}") for t in tries) if c), None)
    if not found: return card, 'not found'
    if not words(found['name']) & words(row['Name']): return card, f"wrong card: {found['name']}"
    card['id'] = found['id']
    if found.get('image'): card['image'] = found['image']
    prices = (found.get('pricing') or {}).get('tcgplayer') or {}
    kind = next((k for k in FINISH.get(row['Finish'], []) if (prices.get(k) or {}).get('marketPrice')), None)
    if not kind: return card, f'no price: {[k for k in prices if isinstance(prices[k], dict)]}'
    card.update(kind=kind, market=prices[kind]['marketPrice'])
    return card, ''

rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
wanted, products, years = {group_of(r) for r in rows}, {}, {}
for category in CATEGORIES:
    for group in catalog(f'{category}/groups'):
        if plain(group['name']) in wanted:
            years.setdefault(plain(group['name']), group['publishedOn'][:4])
            products.setdefault(plain(group['name']), []).extend(catalog(f"{category}/{group['groupId']}/products"))
for missing in sorted({r['Set'] for r in rows if group_of(r) not in products}): print('no TCGplayer set:', missing)
with ThreadPoolExecutor(6) as pool: done = list(pool.map(look, rows))
for card, why in done:
    if why or 'tcg' not in card: print(f"{card['price']:>8.2f}  {card['name']} ({card['set']}): {why or 'ok'}{'' if 'tcg' in card else ', NO TCGPLAYER PAGE'}")
cards = sorted((c for c, _ in done), key=lambda c: -c['price'])
Path(__file__).with_name('cards.json').write_text(json.dumps({'date': str(date.today()), 'cards': cards}, ensure_ascii=False, separators=(',', ':')))
print(len(cards), 'rows,', sum(c['n'] for c in cards), 'cards,', round(sum(c['n'] * c['price'] for c in cards), 2), 'total,', sum('market' in c for c in cards), 'with live prices,', sum('tcg' in c for c in cards), 'with TCGplayer pages')
history.main()
