# Seven Stars kit rework: clamp numbers by rarity, 1 signature per card (2 for Supreme), regenerate 4-line kit text.
import json, sys
P = 'cards-list.json'
L = json.load(open(P, encoding='utf8'))
CAP = {  # dmg, dr, dodge, crit, turnHeal, lowHeal, survHeal, entryDr
  'R': dict(dmg=20, dr=15, dodge=10, crit=10, th=2, lh=10, sh=15, edr=8),
  'L': dict(dmg=35, dr=25, dodge=15, crit=15, th=3, lh=15, sh=20, edr=12),
  'M': dict(dmg=45, dr=30, dodge=18, crit=18, th=3, lh=15, sh=20, edr=15),
  'X': dict(dmg=60, dr=40, dodge=25, crit=25, th=5, lh=25, sh=30, edr=20)}
SURVIVE_OK = {'nx_cell_perfect', 'nx_zamasu', 'nx_android17_top', 'nx_gohan_ultimate', 'nx_super_buu_gohan'}
SUPREME = {  # one unique effect each, built from engine keys that already exist
  'nx_vegito_super': ('counter', {'pct': 100, 'mult': 0.7, 'name': 'TOYING WITH YOU'}, 'Counters every hit he takes for 70% damage'),
  'nx_gogeta_ssj4': ('spPierce', True, 'Specials can\u2019t be dodged and cut through half of damage reduction'),
  'nx_goku_ssj3_dragon': ('firstDouble', {'pct': 100, 'name': 'DRAGON FIST'}, 'His first attack each turn hits twice'),
  'nx_gogeta_super': ('autoDodge', 1, 'Dodges the first hit every turn'),
  'nx_goku_ui_sign': ('autoDodgeHp', 1, 'Above 50% HP, dodges the first hit every turn'),
  'nx_goku_mui': ('counter', {'pct': 60, 'mult': 1.0, 'name': 'AUTONOMOUS COUNTER'}, '60% chance to counter for full damage'),
  'nx_final_three': ('kiTurn2', True, '+2 Ki every turn instead of +1'),
}
EXTRA_HIT = ['drainLand', 'shred', 'followUp', 'counter', 'afterDodge', 'onSpecial', 'bigHit', 'onKill', 'spLeech', 'spKi', 'spHalfDR', 'spNoDodge', 'onBlast']
ONCE = ['survive', 'lowHp', 'allyKO', 'firstDouble', 'torch']
cl = lambda v, c: max(-c, min(c, v)) if isinstance(v, (int, float)) and not isinstance(v, bool) else v
def pct(n): return ('+' if n > 0 else '') + str(n) + '%'

def rework(c):
  r = c.get('r', 'R'); C = CAP.get(r, CAP['R']); X = r == 'X'
  e = (c.setdefault('pas', {}).setdefault('e', {}))
  if not e or not any(k in e for k in ('dmg', 'dr', 's7k', 'dodge')):  # kitless cards get a simple class kit
    base = {'R': 8, 'L': 14, 'M': 18, 'X': 24}.get(r, 8); cls = c.get('cls', 'ATTACK')
    e.update({'dmg': base + 6, 'dr': base // 2} if cls == 'ATTACK' else {'dmg': base // 2, 'dr': base} if cls == 'DEFENSE' else {'dmg': base, 'dr': base // 2, 's7kiTurn': 1})
  for k in ('dmg', 'dr', 'dodge', 'crit'):
    if k in e: e[k] = cl(e[k], C[k])
  if e.get('s7heal'): e['s7heal'] = min(e['s7heal'], 8)
  for k in ('s7exec', 's7low', 's7spDR'):
    if k in e: e[k] = min(e[k], 25)
  e.pop('regen', None)
  k = e.get('s7k') or {}
  if k:
    if 'turnHeal' in k: k['turnHeal'] = min(k['turnHeal'], C['th'])
    if 'support' in k:
      if 'heal' in k['support']: k['support']['heal'] = min(k['support']['heal'], 3)
      if 'dr' in k['support']: k['support']['dr'] = min(k['support']['dr'], 6)
    en = k.get('entry')
    if en and 'dr' in en: en['dr'] = min(en['dr'], C['edr'])
    if 'team' in k and 'dr' in k['team']: k['team']['dr'] = min(k['team']['dr'], 6)
    for kk in ('blastDR', 'strikeDR'):
      if kk in k: k[kk] = min(k[kk], 15)
    # each hit: keep the stacking effect + one extra (two for Supremes)
    ex = [x for x in EXTRA_HIT if x in k]
    for x in ex[(2 if X else 1):]: k.pop(x)
    if 'counter' in k and not X: k['counter']['pct'] = min(k['counter']['pct'], 30)
    # once per fight: one signature moment (Supremes keep two)
    on = [x for x in ONCE if x in k]
    if 'survive' in on and not X and c['id'] not in SURVIVE_OK: k.pop('survive'); on.remove('survive')
    for x in on[(2 if X else 1):]: k.pop(x)
    if 'lowHp' in k:
      lo = k['lowHp']
      if 'heal' in lo: lo['heal'] = min(lo['heal'], C['lh'])
      if 'taken' in lo: lo['taken'] = max(lo['taken'], -15 if not X else -20)
    if 'survive' in k: k['survive']['heal'] = min(k['survive'].get('heal', 0), C['sh'])
    if k.get('autoDodge') and not X: k.pop('autoDodge', None); k.pop('autoDodgeHp', None)
  if c['id'] in SUPREME:
    key, val, _ = SUPREME[c['id']]; k = e.setdefault('s7k', k or {})
    if key == 'spPierce': k['spNoDodge'] = True; k['spHalfDR'] = True
    elif key == 'kiTurn2': e['s7kiTurn'] = 2
    elif key == 'autoDodgeHp': k['autoDodge'] = 1; k['autoDodgeHp'] = 0.5
    else: k[key] = val
  c['kit'] = kit_text(c, e)

def kit_text(c, e):
  k = e.get('s7k') or {}; X = c.get('r') == 'X'
  name = (c.get('kit') or '').split(' \u00b7 ')[0].strip() if ' \u00b7 ' in (c.get('kit') or '') else (c.get('mv') or c.get('name'))
  A = []
  if e.get('dmg'): A.append('Damage ' + pct(e['dmg']))
  if e.get('dr'): A.append('damage taken -' + str(e['dr']) + '%')
  if e.get('dodge'): A.append(str(e['dodge']) + '% dodge')
  if e.get('crit'): A.append(str(e['crit']) + '% crit')
  if e.get('s7kiTurn'): A.append('+' + str(e['s7kiTurn']) + ' Ki a turn')
  if k.get('turnHeal'): A.append('heals ' + str(k['turnHeal']) + '% a turn')
  if k.get('blastDR'): A.append('-' + str(k['blastDR']) + '% from Blasts')
  if k.get('strikeDR'): A.append('-' + str(k['strikeDR']) + '% from Strikes')
  if k.get('vs'): A.append(pct(k['vs']['dmg']) + ' vs ' + '/'.join(k['vs']['cats'][:2]))
  if k.get('vsPO'): A.append('-' + str(k['vsPO']) + '% from Powerful Opponents')
  if k.get('team'): t = k['team']; A.append('with ' + str(t.get('n', 2)) + '+ ' + '/'.join(t['tags'][:2]) + ' allies: ' + ' & '.join(x for x in [pct(t['dmg']) + ' dmg' if t.get('dmg') else '', '-' + str(t['dr']) + '% taken' if t.get('dr') else ''] if x))
  if k.get('support'): s = k['support']; A.append('from the bench: ' + '/'.join(s.get('tags', [])[:2] or ['allies']) + ' ' + ' & '.join(x for x in [pct(s['dmg']) + ' dmg' if s.get('dmg') else '', '-' + str(s['dr']) + '% taken' if s.get('dr') else '', 'heal ' + str(s['heal']) + '% a turn' if s.get('heal') else ''] if x))
  if e.get('s7ramp'): A.append(pct(e['s7ramp']) + ' dmg each turn (max ' + str(e.get('s7rampMax', 30)) + '%)')
  if e.get('s7exec'): A.append(pct(e['s7exec']) + ' dmg to targets under ' + str(int(e.get('s7execAt', .3) * 100)) + '% HP')
  if e.get('s7low'): A.append(pct(e['s7low']) + ' dmg while under 50% HP')
  if e.get('s7spDR'): A.append('-' + str(e['s7spDR']) + '% from Specials')
  N = []
  en = k.get('entry') or {}
  if en.get('ki'): N.append('+' + str(en['ki']) + ' Ki')
  if en.get('dmg'): N.append(pct(en['dmg']) + ' dmg')
  if en.get('dr'): N.append('-' + str(en['dr']) + '% taken')
  if en.get('t') and (en.get('dmg') or en.get('dr')): N[-1] += ' for ' + str(en['t']) + ' turns'
  if en.get('dodgeNext'): N.append('dodges the next hit')
  if en.get('teamDmg'): N.append('team ' + pct(en['teamDmg']) + ' dmg')
  if e.get('s7heal'): N.append('heals the team ' + str(e['s7heal']) + '% (3x a fight)')
  H = []
  st = k.get('onHit') or k.get('onLand')
  if st:
    if st.get('stack'): H.append(pct(st['stack']) + ' dmg (max ' + str(st.get('stackMax', 30)) + '%)')
    if st.get('ki'): H.append('+' + str(st['ki']) + ' Ki (once a turn)')
  if k.get('drainLand'): H.append('drains ' + str(k['drainLand'].get('ki', 1)) + ' enemy Ki')
  if k.get('shred'): H.append('target takes +' + str(k['shred']['pct']) + '% more (max ' + str(k['shred'].get('max', 30)) + '%)')
  if k.get('followUp'): H.append('follow-up hit for ' + str(k['followUp']['pct']) + '%')
  if k.get('counter') and SUPREME.get(c['id'], ('',))[0] != 'counter': H.append('when hit: ' + str(k['counter']['pct']) + '% chance to counter')
  if k.get('afterDodge'): H.append('after dodging: ' + pct(k['afterDodge'].get('dmg', 0)) + ' dmg')
  if k.get('onSpecial'): o = k['onSpecial']; H.append('Specials: ' + pct(o['dmg']) + ' dmg (stacks ' + str(o.get('max', 2)) + 'x)')
  if k.get('bigHit'): H.append('hit hard: ' + pct(k['bigHit']['dmg']) + ' dmg, +' + str(k['bigHit'].get('ki', 0)) + ' Ki')
  if k.get('onKill'): H.append('on a KO: ' + pct(k['onKill']['dmg']) + ' dmg')
  if k.get('spLeech'): H.append('Specials heal ' + str(k['spLeech']) + '% of damage')
  if k.get('spKi'): H.append('Specials +' + str(k['spKi']) + ' Ki')
  if k.get('onBlast'): H.append('Blasts +1 Ki')
  if not X:
    if k.get('spHalfDR'): H.append('Specials cut half of damage reduction')
    if k.get('spNoDodge'): H.append('Specials can\u2019t be dodged')
  O = []
  if k.get('lowHp'): lo = k['lowHp']; O.append('at ' + str(int(lo['at'] * 100)) + '% HP' + (' \u2013 ' + lo['name'] if lo.get('name') else '') + ': ' + ' & '.join(x for x in ['heal ' + str(lo['heal']) + '%' if lo.get('heal') else '', pct(lo['dmg']) + ' dmg' if lo.get('dmg') else '', str(lo['taken']) + '% taken' if lo.get('taken') else '', '+' + str(lo['ki']) + ' Ki' if lo.get('ki') else ''] if x) + ' for ' + str(lo.get('t', 3)) + ' turns')
  if k.get('survive'): O.append('survives a KO on 1 HP and heals ' + str(k['survive'].get('heal', 0)) + '%')
  if k.get('allyKO'): a = k['allyKO']; O.append('when an ally falls: +' + str(a.get('ki', 0)) + ' Ki, ' + pct(a.get('dmg', 0)) + ' dmg for ' + str(a.get('t', 2)) + ' turns')
  if k.get('firstDouble') and not X: O.append('first attack hits twice')
  if k.get('torch'): O.append('when he falls: next fighter +' + str(k['torch'].get('ki', 0)) + ' Ki, ' + pct(k['torch'].get('dmg', 0)) + ' dmg')
  out = [name]
  if A: out.append('ALWAYS: ' + ', '.join(A))
  if N: out.append('ON ENTRY: ' + ', '.join(N))
  if H: out.append('EACH HIT: ' + ', '.join(H))
  if O: out.append('ONCE PER FIGHT: ' + '; '.join(O))
  if c['id'] in SUPREME: out.append('SUPREME: ' + SUPREME[c['id']][2])
  return ' \u00b7 '.join(out)

n = 0
for c in L:
  if c.get('next'):
    rework(c); n += 1
    if c.get('form') and c['form'].get('pas'): 
      f = {**c, **c['form'], 'id': c['id'] + '_form', 'r': c['r']}; rework(f); c['form']['kit'] = f['kit']; c['form']['pas'] = f['pas']
json.dump(L, open(P, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('reworked', n)
