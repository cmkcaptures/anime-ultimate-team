import json, time
p = 'cards-list.json'; L = json.load(open(p, encoding='utf8'))
IDS = ('nx_gogeta_blue', 'nx_gohan_beast', 'nx_broly_fp', 'nx_piccolo_orange', 'nx_gamma', 'nx_cell_max')
L = [c for c in L if c.get('id') not in IDS]
mt = int(time.time() * 1000)
base = lambda **k: {'mt': mt, 'added': mt, 'z': 1, 'fit': 0, 'season': 0, 'fx': .5, 'tag': False, 'anime': 'DBZ', 'next': True, 'p2': True, 'p3': True, 'nocut': True, 'faction': 'Earth', 'role': 'FIGHTER', **k}
pas = lambda lead, z, e: {'n': 'Z ABILITY · MOVIE HEROES' if 'Movie Heroes' in z else 'Z ABILITY · ' + z.upper(), 'd': lead + ' Z Ability: ' + z + ' allies +8% stats at 3★, up to +20% at 7★.', 'e': e}
gogeta = base(id='nx_gogeta_blue', ban='p3a', r='X', fy=.25, url='atg/S7_gogeta_blue.webp', key='Next/nx_gogeta_blue.webp', name='GOGETA', ver='SUPER SAIYAN GOD SS', arch=['Hero'], ovr=100, t='blue', cls='ATTACK',
  cat=['Movie Heroes', 'Saiyans', 'Fused Fighters', 'Son Family', 'Vegeta Family', 'Dragon Ball'], aura=['Movie Heroes'], lead={'cats': ['Movie Heroes', 'Saiyans'], 'pct': 30, 'ki': 1},
  mv='SOUL PUNISHER', tx=['Twenty minutes of fusion. Broly gets every second of it.'], st=[100, 99, 98, 99, 97, 99], quote="I'm neither Goku nor Vegeta. I am the one who'll defeat you!",
  intro={'line': "I'm Gogeta. And I'm here to end this.", 'win': 'That was the fusion of two Saiyans.', 'col': '#2fb8ff', 'col2': '#9ff0ff', 'fx': 'lightning'},
  pas=pas('Leader Skill: Movie Heroes & Saiyans HP, ATK & DEF +30%, +1 Ki per turn.', 'Movie Heroes', {'dmg': 65, 'dr': 45, 'dodge': 15, 's7kiTurn': 2,
    's7k': {'entry': {'dmg': 30, 't': 2}, 'spNoDodge': 1, 'onLand': {'stack': 5, 'stackMax': 50}, 'lowHp': {'at': .4, 'heal': 15, 'dmg': 15, 't': 2, 'name': 'FUSION RESOLVE'}, 'partner': {'id': 'nx_gohan_beast', 'dmg': 15, 'dr': 15}}}),
  kit="SOUL PUNISHER · ALWAYS: Damage +65%, damage taken -45%, 15% dodge, +2 Ki a turn, Specials can't be dodged · ON ENTRY: +30% dmg for 2 turns · EACH HIT: +5% dmg (max 50%) · ONCE PER FIGHT: at 40% HP – FUSION RESOLVE: heal 15% & +15% dmg for 2 turns · SUPREME: with Beast Gohan on the team, +15% dmg & -15% taken")
gohan = base(id='nx_gohan_beast', ban='p3b', r='X', fy=.2, url='atg/S7_gohan_beast.webp', key='Next/nx_gohan_beast.webp', name='GOHAN', ver='BEAST', arch=['Hero'], ovr=100, t='purple', cls='ATTACK',
  cat=['Movie Heroes', 'Hybrid Saiyans', 'Son Family', 'Dragon Ball'], aura=['Movie Heroes'], lead={'cats': ['Movie Heroes', 'Son Family'], 'pct': 30, 'ki': 1},
  mv='SPECIAL BEAM CANNON', tx=['Pushed past his limit to save Pan. What woke up was something new.'], st=[100, 98, 99, 98, 90, 99], quote="I won't forgive you for hurting Pan!",
  intro={'line': "Mr. Piccolo... I've got this.", 'win': "Pan's safe. That's all that matters.", 'col': '#b07cff', 'col2': '#ff5ad1', 'fx': 'lightning'},
  pas=pas('Leader Skill: Movie Heroes & Son Family HP, ATK & DEF +30%, +1 Ki per turn.', 'Movie Heroes', {'dmg': 55, 'dr': 20, 's7kiTurn': 2,
    's7k': {'gauge': {'strike': 10, 'blast': 15, 'special': 25, 'per': .8, 'name': 'BEAST', 'icon': '✦'}, 'hex': {'ki': 2, 'name': 'BEAST ROAR'}, 'seal': {'pct': 25, 'ki': 1, 'name': 'KI BREAK'},
      'allyKO': {'dmg': 40, 't': 3, 'name': 'BEAST AWAKENING'}, 'partner': {'id': 'nx_gogeta_blue', 'dmg': 15, 'dr': 15}}}),
  kit="BEAST · ALWAYS: Damage +55%, damage taken -20%, +2 Ki a turn, UNIQUE GAUGE: Strike +10, Blast +15, Special +25 – +0.8% dmg per point (max +80%), at 100 his hits can't be dodged · ON ENTRY: first hit drains 2 enemy Ki and halves their buffs · EACH HIT: 25% chance to break 1 enemy Ki · ONCE PER FIGHT: when an ally is KO'd – BEAST AWAKENING: +40% dmg for 3 turns · SUPREME: with Gogeta Blue on the team, +15% dmg & -15% taken")
broly = base(id='nx_broly_fp', ban='p3a', r='M', fy=.15, url='atg/S7_broly_fp.webp', key='Next/nx_broly_fp.webp', name='BROLY', ver='FULL POWER', faction='Frieza Force', arch=['Villain'], ovr=99, t='green', cls='DEFENSE',
  cat=['Movie Bosses', 'Saiyans', 'Super Saiyan', 'Powerful Opponent', 'Dragon Ball'], aura=['Movie Bosses'], lead={'cats': ['Movie Bosses', 'Powerful Opponent'], 'pct': 50, 'ki': 1},
  mv='GIGANTIC ROAR', tx=["The more you hit him, the angrier he gets. Nobody has found the limit."], st=[99, 94, 97, 92, 100, 96], quote='KAKAROT!',
  pas=pas('Leader Skill: Movie Bosses & Powerful Opponent HP, ATK & DEF +50%, +1 Ki per turn.', 'Movie Bosses', {'dmg': 30, 'dr': 55, 'regen': 3, 's7kiTurn': 1,
    's7k': {'entry': {'dr': 30, 't': 2}, 'onHit': {'stack': 8, 'stackMax': 80, 'ki': 1}, 'vsPO': 15, 'survive': {'heal': 10, 'name': 'ENDLESS RAGE'}}}),
  kit="ENDLESS RAGE · ALWAYS: Damage +30%, damage taken -55%, regen 3% HP a turn, +1 Ki a turn, -15% taken from Powerful Opponents · ON ENTRY: -30% taken for 2 turns · EACH HIT: every hit he takes gives +8% dmg (max 80%) and +1 Ki · ONCE PER FIGHT: survives a KO and heals 10%")
piccolo = base(id='nx_piccolo_orange', ban='p3b', r='M', fy=.2, url='atg/S7_piccolo_orange.webp', key='Next/nx_piccolo_orange.webp', name='PICCOLO', ver='ORANGE', faction='Namek', arch=['Hero'], ovr=98, t='yellow', cls='DEFENSE',
  cat=['Movie Heroes', 'Namekians', 'Regeneration', 'Dragon Ball'], aura=['Movie Heroes'], lead={'cats': ['Movie Heroes', 'Namekians'], 'pct': 50, 'ki': 0},
  mv='HELLZONE GRENADE', tx=["Shenron's gift: more power, and he grew a lot bigger."], st=[92, 93, 96, 99, 98, 97], quote="Gohan! Wake up and protect your daughter!",
  pas=pas('Leader Skill: Movie Heroes & Namekians HP, ATK & DEF +50%.', 'Movie Heroes', {'dmg': 20, 'dr': 20, 'regen': 2, 's7kiTurn': 1,
    's7k': {'drRamp': {'per': 4, 'max': 40}, 'survive': {'heal': 15, 'name': 'NAMEKIAN REGENERATION'}, 'partner': {'id': 'nx_gohan_beast', 'dmg': 0, 'dr': 15}}}),
  kit="PROTECTOR · ALWAYS: Damage +20%, damage taken -20%, regen 2% HP a turn, +1 Ki a turn · EACH TURN: -4% damage taken for every turn he stays in (max -40%) · ONCE PER FIGHT: survives a KO and heals 15% · WITH BEAST GOHAN: -15% damage taken")
gamma = base(id='nx_gamma', ban='p3a', r='L', fy=.15, url='atg/S7_gamma.webp', key='Next/nx_gamma.webp', name='GAMMA 1 & 2', ver='SUPERHERO DUO', faction='Red Ribbon', role='SUPPORT', arch=['Hero'], ovr=94, t='red', cls='DEFENSE',
  cat=['Movie Heroes', 'Androids', 'Dragon Ball'], aura=['Movie Heroes'], lead={'cats': ['Movie Heroes', 'Androids'], 'pct': 30, 'ki': 0},
  mv='GAMMA BLASTER', tx=["Built to be villains. They chose to be heroes."], st=[88, 92, 90, 94, 97, 92], quote="Who's the superhero now?",
  pas=pas('Leader Skill: Movie Heroes & Androids HP, ATK & DEF +30%.', 'Movie Heroes', {'dmg': 10, 'dr': 45, 'dodge': 15,
    's7k': {'support': {'tags': ['Movie Heroes'], 'dr': 12}, 'afterDodge': {'ki': 1}, 'entry': {'dr': 20, 't': 2}}}),
  kit="SUPERHERO DUO · ALWAYS: Damage +10%, damage taken -45%, 15% dodge, from the bench: Movie Heroes -12% taken · ON ENTRY: -20% taken for 2 turns · EACH HIT: dodging gives +1 Ki")
cellmax = base(id='nx_cell_max', ban='p3b', r='L', fy=.25, url='atg/S7_cell_max.webp', key='Next/nx_cell_max.webp', name='CELL MAX', ver='RED RIBBON WEAPON', faction='Red Ribbon', arch=['Villain'], ovr=94, t='green', cls='ATTACK',
  cat=['Movie Bosses', 'Androids', 'Dragon Ball'], aura=['Movie Bosses'], lead={'cats': ['Movie Bosses', 'Androids'], 'pct': 30, 'ki': 0},
  mv='MAX CRUSH', tx=['Woken up too early. Still big enough to flatten a city.'], st=[97, 80, 92, 85, 95, 82], quote='ROOOAAARRR!',
  pas=pas('Leader Skill: Movie Bosses & Androids HP, ATK & DEF +30%.', 'Movie Bosses', {'dmg': 30, 'dr': 35, 's7ramp': 4, 's7rampMax': 40,
    's7k': {'spWeak': 30, 'survive': {'heal': 0, 'name': 'UNSTOPPABLE'}}}),
  kit="UNSTOPPABLE GIANT · ALWAYS: Damage +30%, damage taken -35%, no healing · EACH TURN: +4% dmg for every turn he stays in (max 40%) · ONCE PER FIGHT: survives a KO on 1 HP · WEAK POINT: takes 30% more damage from Specials")
L += [gogeta, gohan, broly, piccolo, gamma, cellmax]
open(p, 'w', encoding='utf8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')))
print('ok', len(L))
exec(open('tools/p23-ults.py').read())
