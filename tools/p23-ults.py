import json
p = 'cards-list.json'; L = json.load(open(p, encoding='utf8'))
U = {'nx_goku_ssj4_daima': ('daima10x', "Can't be dodged, through Guard. Goku gains +3 Ki. If the target falls, the wave hits the next enemy."),
     'nx_gomah': ('thirdeye', "Through Guard. The enemy team loses 3 Ki and the target's buffs are halved."),
     'nx_vegeta_ssj3_daima': ('galick3', 'Through Guard. Vegeta then takes 25% less damage for 2 turns.'),
     'nx_gogeta_blue': ('soulpunisher2', "Can't be dodged, through Guard. Wipes every buff off the target and heals Gogeta 15%. If it falls, the light hits the next enemy and Gogeta gains 3 Ki."),
     'nx_gohan_beast': ('beastcannon', "Can't be dodged, through Guard. Hits harder the fuller his Beast gauge (up to x2.3). The enemy team loses 2 Ki."),
     'nx_broly_fp': ('gigaroar', 'Hits the whole enemy team through Guard, then Broly gets +25% damage for 3 turns.'),
     'nx_piccolo_orange': ('hellzone', 'Through Guard. Piccolo heals 10% and takes 20% less damage for 2 turns.')}
for c in L:
    if c.get('id') in U:
        sg, d = U[c['id']]; c['pas']['e']['s7Ult'] = sg; c['ultD'] = d
        if c.get('form'): c['form']['pas']['e']['s7Ult'] = sg
open(p, 'w', encoding='utf8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')))
print('ok')
L = json.load(open(p, encoding='utf8'))
for c in L:
    if c.get('id') == 'nx_goku_ssj4_daima':
        c['mv'] = '10X KAMEHAMEHA'
        if c.get('form'): c['form']['mv'] = '10X KAMEHAMEHA'
open(p, 'w', encoding='utf8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')))
