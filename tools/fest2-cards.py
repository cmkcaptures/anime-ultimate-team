import json, time
p = 'cards-list.json'; L = json.load(open(p, encoding='utf8'))
L = [c for c in L if c.get('id') not in ('nx_goku_ssj4_daima', 'nx_gomah', 'nx_vegeta_ssj3_daima', 'nx_panzy')]
mt = int(time.time() * 1000)
base = lambda **k: {'mt': mt, 'added': mt, 'z': 1, 'fit': 0, 'season': 0, 'fx': .5, 'tag': False, 'anime': 'DB DAIMA', 'next': True, 'p2': True, 'nocut': True, **k}
goku = base(id='nx_goku_ssj4_daima', ban='p2t', r='X', fy=.2, url='atg/S7_goku_mini_daima.webp', key='Next/nx_goku_ssj4_daima.webp', name='GOKU', ver='MINI (DAIMA)',
  faction='Earth', role='FIGHTER', arch=['Hero'], ovr=100, t='red', cls='ATTACK', cat=['Daima', 'Saiyans', 'Son Family', 'Super Saiyan', 'Kids', 'Dragon Ball'], aura=['Daima'],
  lead={'cats': ['Daima', 'Saiyans'], 'pct': 30, 'ki': 1}, mv='POWER POLE RUSH', tx=['Shrunk by the Dragon Balls, dragged into the Demon Realm, still smiling.'], st=[98, 99, 97, 98, 97, 99],
  intro={'line': "Even small, I'm still me!", 'win': 'Heh, that was fun!', 'col': '#ff3b3b', 'col2': '#ffb020', 'fx': 'fire'}, quote="Even small, I'm still me!",
  formTurn=4,
  pas={'n': 'Z ABILITY · DAIMA', 'd': 'Leader Skill: Daima & Saiyans HP, ATK & DEF +30%, +1 Ki per turn. Z Ability: Daima allies +8% stats at 3★, up to +20% at 7★.',
       'e': {'dmg': 25, 'dr': 20, 's7kiTurn': 1, 's7k': {'onLand': {'stack': 5, 'stackMax': 50}}}},
  kit='POWER POLE · ALWAYS: Damage +25%, damage taken -20%, +1 Ki a turn · EACH HIT: +5% dmg (max 50%), stacks carry into SSJ4 · ONCE PER FIGHT: transforms into SSJ4 from turn 4, or at 50% HP',
  form={'name': 'SUPER SAIYAN 4 (DAIMA)', 'url': 'atg/S7_goku_ssj4_daima.webp', 'fy': .2, 'mv': '10X KAMEHAMEHA', 'tx': ['The Demon Realm pushed him past every limit he had left.'],
    'pas': {'n': 'Z ABILITY · DAIMA', 'd': 'Leader Skill: Daima & Saiyans HP, ATK & DEF +30%, +1 Ki per turn. Z Ability: Daima allies +8% stats at 3★, up to +20% at 7★.',
      'e': {'dmg': 60, 'dr': 45, 'dodge': 25, 's7kiTurn': 2, 's7ramp': 5, 's7rampMax': 100,
        's7k': {'onLand': {'stack': 8, 'stackMax': 80}, 'onForm': {'ki': 2, 'heal': 20, 'dmg': 30, 'dr': 15, 't': 3, 'name': 'SUPER SAIYAN 4'}, 'x10': {'at': 10, 'name': '10X KAMEHAMEHA'}}}},
    'kit': 'SUPER SAIYAN 4 · ALWAYS: Damage +60%, damage taken -45%, 25% dodge, +2 Ki a turn · ON ENTRY: transforming heals 20%, +2 Ki, +30% dmg & -15% taken for 3 turns · EACH HIT: +8% dmg (max 80%) · ONCE PER FIGHT: at 10+ hits – 10X KAMEHAMEHA: next Special deals double damage and can\'t be dodged · SUPREME: +5% dmg every turn he stays in, with no cap'})
gomah = base(id='nx_gomah', ban='p2t', r='M', fy=.15, url='atg/S7_gomah.webp', key='Next/nx_gomah.webp', name='GOMAH', ver='DEMON KING', faction='Demon Realm', role='FIGHTER', arch=['Villain'],
  ovr=98, t='purple', cls='SUPPORT', cat=['Daima', 'Powerful Opponent', 'Majin', 'Dragon Ball'], aura=['Daima'], lead={'cats': ['Daima', 'Powerful Opponent'], 'pct': 50, 'ki': 0},
  mv='THIRD EYE', tx=['The new Demon King. He wants the Dragon Balls, and he has the eye to take them.'], st=[96, 95, 98, 97, 96, 98], quote='Kneel before the Demon King.',
  pas={'n': 'Z ABILITY · DAIMA', 'd': 'Leader Skill: Daima & Powerful Opponent HP, ATK & DEF +50%. Z Ability: Daima allies +6% stats at 3★, up to +15% at 7★.',
       'e': {'dmg': 35, 'dr': 30, 's7kiTurn': 1, 's7k': {'support': {'tags': ['Daima', 'Powerful Opponent'], 'dmg': 15, 'dr': 10}, 'hex': {'ki': 2, 'name': "DEMON KING'S DECREE"},
         'seal': {'pct': 30, 'poMult': 2, 'ki': 2, 'name': 'SEALED'}, 'lowHp': {'at': .4, 'heal': 15, 'dmg': 20, 't': 3, 'name': 'THIRD EYE AWAKENING'}}}},
  kit="DEMON KING · ALWAYS: Damage +35%, damage taken -30%, +1 Ki a turn, from the bench: Daima/Powerful Opponent +15% dmg & -10% taken · ON ENTRY: his first hit drains 2 enemy Ki and halves the target's buffs · EACH HIT: 30% chance to seal (drain 2 Ki), doubled vs Powerful Opponents · ONCE PER FIGHT: at 40% HP – THIRD EYE AWAKENING: heal 15% & +20% dmg for 3 turns")
veg = base(id='nx_vegeta_ssj3_daima', ban='p2t', r='M', fy=.15, url='atg/S7_vegeta_ssj3_daima.webp', key='Next/nx_vegeta_ssj3_daima.webp', name='VEGETA', ver='SUPER SAIYAN 3 (DAIMA)',
  faction='Earth', role='FIGHTER', arch=['Hero'], ovr=98, t='yellow', cls='DEFENSE', cat=['Daima', 'Saiyans', 'Vegeta Family', 'Super Saiyan', 'Kids', 'Dragon Ball'], aura=['Daima'],
  lead={'cats': ['Daima', 'Vegeta Family'], 'pct': 50, 'ki': 1}, mv='GALICK CANNON', tx=['He finally reached Super Saiyan 3, and he did it his own way.'], st=[95, 94, 96, 97, 99, 97],
  quote="Don't get excited, Kakarot. I'm only getting started.",
  pas={'n': 'Z ABILITY · DAIMA', 'd': 'Leader Skill: Daima & Vegeta Family HP, ATK & DEF +50%, +1 Ki per turn. Z Ability: Daima allies +6% stats at 3★, up to +15% at 7★.',
       'e': {'dmg': 20, 'dr': 50, 'dodge': 15, 's7kiTurn': 1, 's7k': {'entry': {'dodgeNext': 1, 'dr': 20, 't': 2}, 'onHit': {'stack': 5, 'stackMax': 40}, 'prideGuard': {'mult': 1.2, 'heal': 10, 'name': 'PRIDEFUL GUARD'}}}},
  kit="PRINCE'S PRIDE · ALWAYS: Damage +20%, damage taken -50%, 15% dodge, +1 Ki a turn · ON ENTRY: blocks the next hit completely, -20% taken for 2 turns · EACH HIT: every hit he takes gives +5% dmg (max 40%) · ONCE PER FIGHT: hit above 50% HP – PRIDEFUL GUARD: counters for 120% damage and heals 10%")
panzy = base(id='nx_panzy', ban='p2t', r='L', fy=.3, url='atg/S7_panzy.webp', key='Next/nx_panzy.webp', name='PANZY', ver='DEMON REALM GUIDE', faction='Demon Realm', role='SUPPORT', arch=['Hero'],
  ovr=93, t='green', cls='SUPPORT', cat=['Daima', 'Girls', 'Kids', 'Dragon Ball'], aura=['Daima'], lead={'cats': ['Daima', 'Girls'], 'pct': 30, 'ki': 0},
  mv='SLINGSHOT', tx=["Princess of the Third Demon World, and the reason Goku's team never got lost."], st=[88, 92, 90, 93, 88, 95], quote="Don't give up!",
  pas={'n': 'Z ABILITY · DAIMA', 'd': 'Leader Skill: Daima & Girls HP, ATK & DEF +30%. Z Ability: Daima allies +5% stats at 3★, up to +12% at 7★.',
       'e': {'dmg': 10, 'dr': 15, 's7k': {'support': {'tags': ['Daima'], 'dmg': 10, 'dr': 8, 'heal': 3}, 'entry': {'ki': 2}, 'guardian': {'name': "DON'T GIVE UP!"}}}},
  kit="DEMON REALM GUIDE · ALWAYS: Damage +10%, damage taken -15%, from the bench: Daima +10% dmg & -8% taken, heals the active ally 3% a turn · ON ENTRY: +2 Ki · ONCE PER FIGHT: when an ally would be KO'd – DON'T GIVE UP!: they survive on 1 HP and she drops to half HP")
L += [goku, gomah, veg, panzy]
open(p, 'w', encoding='utf8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')))
print('ok', len(L))
