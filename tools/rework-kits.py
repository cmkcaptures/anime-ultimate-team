# Old-game kit + stat rework. python tools/rework-kits.py [init|tune]
#  init: snapshot original kits to tools/kit-orig.json (once) and rebuild every card from it
#  tune: read tools/old-bench.json, nudge per-card tune factor for outliers, rebuild
import json, re, sys, os, math
CARDS = 'cards-list.json'; ORIG = 'tools/kit-orig.json'; TUNE = 'tools/kit-tune.json'
L = json.load(open(CARDS, encoding='utf8'))
old = [c for c in L if not c.get('next') and c.get('pas') and c.get('st')]
if not os.path.exists(ORIG):
    json.dump({c['id']: {'pas': c['pas'], 'st': c['st'], 's4': c.get('s4')} for c in old}, open(ORIG, 'w', encoding='utf8'), ensure_ascii=False)
O = json.load(open(ORIG, encoding='utf8'))
T = json.load(open(TUNE)) if os.path.exists(TUNE) else {}
if len(sys.argv) > 1 and sys.argv[1] == 'tune':
    B = json.load(open('tools/old-bench.json'))
    avg = {}
    for r in 'CURELMX':
        ws = [b['win'] for b in B.values() if b['r'] == r and b.get('win') is not None]
        if ws: avg[r] = sum(ws) / len(ws)
    for cid, b in B.items():
        w = b.get('win')
        if w is None: continue
        hi, lo = avg[b['r']] + 28, max(5, avg[b['r']] - 22)
        t = T.get(cid, 1.0)
        if w > hi: t *= .9 if w < 90 else .84
        elif w < lo: t *= 1.08 if w > 8 else 1.14
        T[cid] = round(min(1.7, max(.4, t)), 3)
    json.dump(T, open(TUNE, 'w'))
BUDGET = {'C': 20, 'U': 25, 'R': 32, 'E': 42, 'L': 52, 'M': 62, 'X': 70}
COST = {'dmg': 1, 'dr': 1.5, 'dodge': 1.5, 'crit': .8, 'drain': 1, 'shield': .6, 'regen': 3, 'endure': 15, 'revive': .3, 'firstNull': 8, 'ultDodge': 8,
        'first': 6, 'pierce': 6, 'nullPassive': 8, 'exec': .3, 'teamDmg': 1.2, 'teamHeal': 3, 'spec': .5, 'reflect': .8, 'allStats': 2, 'ultStart': .2,
        'rampMax': .5, 'burn': 3, 'thorns': 2, 'vsHigh': .5, 'strikeBoost': .4, 'spd': .5}
CAP = {'dodge': 30, 'dr': 30, 'crit': 20, 'endure': 1, 'firstNull': 2, 'ultDodge': 1, 'revive': 50, 'shield': 30, 'regen': 6, 'drain': 15, 'teamHeal': 5,
       'teamDmg': 15, 'exec': 40, 'reflect': 25, 'ultStart': 40, 'rampMax': 35, 'allStats': 10, 'burn': 5}
COUNT = {'endure', 'firstNull', 'ultDodge'}   # whole numbers, never scaled below 1
FLAG = {'first', 'pierce', 'nullPassive'}      # on/off
def num(v): return isinstance(v, (int, float)) and not isinstance(v, bool)
def build(c):
    o = O[c['id']]; r = c['r']; t = T.get(c['id'], 1.0)
    e0 = dict((o['pas'].get('e') or {})); e = dict(e0)
    if not c.get('rw'):
        for k, cap in CAP.items():
            if num(e.get(k)): e[k] = min(e[k], cap + (1 if k in COUNT and r == 'X' else 0))
        cost = sum(COST[k] * (1 if k in FLAG else e[k]) for k in e if k in COST and (num(e[k]) or k in FLAG))
        fixed = sum(COST[k] * (1 if k in FLAG else e[k]) for k in e if k in COST and (k in FLAG or k in COUNT))
        var = cost - fixed; room = max(BUDGET[r] * t - fixed, BUDGET[r] * .35)
        sc = min(1.0, room / var) if var > 0 else 1.0
        if t > 1 and cost <= BUDGET[r]: sc = t
        for k in e:
            if k in COST and num(e[k]) and k not in COUNT and k not in FLAG:
                e[k] = max(1, round(e[k] * sc))
        if e.get('rampMax') and e.get('ramp'): e['ramp'] = min(e['ramp'], e['rampMax'])
    # stats: 4 stats around the card rating, keeping the card's shape, times its tune factor
    st = o['st']; raw = o.get('s4') or [max(st[0], st[2]), round((st[1] + st[3]) / 2), st[2], st[4]]
    m = sum(raw) / 4; base = c['ovr']
    s4 = [max(35, min(99, round((base + (v - m) * .8) * (t ** .8)))) for v in raw]
    c['s4'] = s4
    pas = dict(o['pas']); pas['e'] = e
    # rewrite numbers that changed inside the original description
    d = o['pas'].get('d') or ''
    for k in e:
        if num(e0.get(k)) and num(e[k]) and e0[k] != e[k]:
            d = re.sub(r'(?<!\d)' + re.escape(str(e0[k])) + r'(?=%)', str(e[k]), d, count=1)
    pas['d'] = d; pas['k'] = kit_lines(e, pas)
    c['pas'] = pas
def kit_lines(e, pas):
    g = lambda k: e.get(k)
    always, turn, entry, once = [], [], [], []
    if num(g('dmg')): always.append(f"+{g('dmg')}% damage")
    if num(g('dr')): always.append(f"takes {g('dr')}% less damage")
    if num(g('dodge')): always.append(f"{g('dodge')}% dodge")
    if num(g('crit')): always.append(f"+{g('crit')}% crit")
    if num(g('spec')): always.append(f"Specials +{g('spec')}%")
    if num(g('drain')): always.append(f"heals {g('drain')}% of damage dealt")
    if num(g('exec')): always.append(f"+{g('exec')}% vs enemies below 40% HP")
    if num(g('vsHigh')): always.append(f"+{g('vsHigh')}% vs higher-rated enemies")
    if num(g('teamDmg')): always.append(f"team +{g('teamDmg')}% damage")
    if num(g('reflect')): always.append(f"reflects {g('reflect')}% of damage")
    if g('pierce'): always.append('attacks ignore Guard')
    if g('first'): always.append('always acts first')
    if g('nullPassive'): always.append("cancels the enemy's passive")
    if num(g('regen')): turn.append(f"heals {g('regen')}%")
    if num(g('teamHeal')): turn.append(f"team heals {g('teamHeal')}%")
    if num(g('burn')): turn.append(f"burns the enemy {g('burn')}%")
    if num(g('ramp')): turn.append(f"+{g('ramp')}% damage" + (f" (up to +{g('rampMax')}%)" if num(g('rampMax')) else ''))
    if num(g('shield')): entry.append(f"shield worth {g('shield')}% HP")
    if num(g('ultStart')): entry.append(f"Ultimate gauge starts at {g('ultStart')}%")
    if num(g('endure')): once.append(f"survives {'the first lethal hit' if g('endure') == 1 else str(g('endure')) + ' lethal hits'} at 1 HP")
    if num(g('firstNull')): once.append(f"blocks the first {'hit' if g('firstNull') == 1 else str(g('firstNull')) + ' hits'}")
    if num(g('ultDodge')): once.append('dodges the first Ultimate')
    if num(g('revive')): once.append(f"revives once at {g('revive')}% HP")
    out = []
    if always: out.append('Always: ' + ', '.join(always) + '.')
    if entry: out.append('On entry: ' + ', '.join(entry) + '.')
    if turn: out.append('Every turn: ' + ', '.join(turn) + '.')
    if once: out.append('Once per battle: ' + ', '.join(once) + '.')
    known = set(COST) | {'ramp', 'rampMax'}
    if any(k not in known for k in e): out.append('Signature · ' + pas.get('n', '') + ': ' + (pas.get('d') or ''))
    return out
for c in old:
    if c['id'] in O: build(c)
json.dump(L, open(CARDS, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('rebuilt', len(old), 'tuned', sum(1 for v in T.values() if v != 1))
