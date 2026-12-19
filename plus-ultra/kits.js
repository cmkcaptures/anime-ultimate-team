// Card kits as data. A new character version = a new entry here.
// type: emitter > transform > mutant > emitter · drawback fires if Strain is left at max · pass.lines = DBL-style damage lines
// fx picks the effect style the screen plays: blast, ice, fire, wind, feather, kick, punch, decay, quake, light, slam
const M = (n, x = {}) => ({ n, mult: 1, gd: 1, ...x })

export const KITS = {
  you: { name: 'YOU', hero: 'Rookie Pro · #99', type: 'emitter', c: '#ffd60a', fx: 'quake', tags: ['Pro Hero', 'Rookie'],
    stats: { hp: 3000, atk: 300, def: 40, spd: 104, guard: 55 },
    drawback: { t: 'self', v: .1, n: 'Recoil! Your body takes the shockwave' },
    moves: { attack: M('Shock Jab', { d: 'Quick hit. +2 Energy.' }), skill: M('Impact Wave', { mult: 1.9, gd: 2, d: 'Heavy hit, big guard damage.' }), special: M('Quake Breaker', { mult: 1.4, gd: 2, tgt: 'all', eff: [{ t: 'slow', d: 2 }], d: 'Hits all enemies and slows them.' }), ult: M('PLUS ULTRA: Aftershock', { mult: 4.6, gd: 4, fx: 'quake', d: 'A city-shaking finisher.' }) },
    pass: { n: 'Debut Night', text: 'Everyone is watching. You hit harder the more you push.', lines: [{ up: .15 }, { up: .2, when: { strainAbove: 60 } }, { down: .1 }] },
    lead: { n: 'Rookie Fire', t: 'All fighters +10% Attack', m: { atk: .1 } }, sup: { n: 'Cheer Them On', t: 'All fighters +1 starting Energy', m: { en: 1 } },
    team: { with: 'mirko', move: M('Team-Up: Rabbit Quake', { mult: 4, gd: 4, fx: 'kick', d: 'You and Mirko hit together.' }) } },

  mirko: { name: 'MIRKO', hero: 'Rabbit Hero · #5', type: 'mutant', c: '#e8e6f0', fx: 'kick', tags: ['Pro Hero', 'Top 10'],
    stats: { hp: 3100, atk: 330, def: 38, spd: 122, guard: 50 },
    drawback: { t: 'weak', v: .25, n: 'Reckless! Mirko drops her guard' },
    moves: { attack: M('Luna Kick'), skill: M('Luna Arc', { mult: 2, gd: 1.6, hits: 2, d: 'Two fast kicks.' }), special: M('Luna Rings', { mult: 2.8, gd: 2.4, hits: 3, d: 'Three-kick combo.' }), ult: M('Luna Tijeras', { mult: 4.8, gd: 4, d: 'The scissor kick finisher.' }) },
    lead: { n: 'Rabbit Rush', t: 'All fighters +10% Speed', m: { spd: .1 } }, sup: { n: 'Hype Man', t: 'All fighters +6% Attack', m: { atk: .06 } },
    pass: { n: 'Unstoppable', text: 'Every kick lands harder than the last.', lines: [{ up: .06, per: 'hit', max: .42 }, { up: .25, when: { foeLow: .4 } }] } },

  hawks: { name: 'HAWKS', hero: 'Wing Hero · #2', type: 'emitter', c: '#e8362a', fx: 'feather', tags: ['Pro Hero', 'Top 10'],
    stats: { hp: 2800, atk: 300, def: 36, spd: 132, guard: 48 },
    drawback: { t: 'lock', n: 'Out of feathers! Quirk locked for a turn' },
    moves: { attack: M('Feather Slash'), skill: M('Feather Storm', { mult: 1.1, gd: 1, tgt: 'all', d: 'Hits every enemy.' }), special: M('Fierce Wings', { mult: 1.5, gd: 1, tgt: 'all', eff: [{ t: 'push', v: .35 }], d: 'Hits all and pushes them back in the turn order.' }), ult: M('Feather Rain', { mult: 3.6, gd: 3, tgt: 'all', d: 'Too fast to see.' }) },
    lead: { n: 'Air Superiority', t: 'All fighters +12% Speed, +5% Defence', m: { spd: .12, def: .05 } }, sup: { n: 'Feather Cover', t: 'All fighters +10% Guard', m: { guard: .1 } },
    pass: { n: 'Too Fast', text: 'Fastest man in the sky. Strong early, and shields his team.', lines: [{ up: .3, when: { hpAbove: .7 } }, { down: .1 }] } },

  endeavor: { name: 'ENDEAVOR', hero: 'Flame Hero · #1', type: 'emitter', c: '#ff6a1a', fx: 'fire', tags: ['Pro Hero', 'Top 10', 'No. 1'],
    stats: { hp: 3600, atk: 360, def: 46, spd: 98, guard: 60 },
    drawback: { t: 'self', v: .12, n: 'Overheat! The flames burn their owner' },
    moves: { attack: M('Flame Fist'), skill: M('Hell Spider', { mult: 1.2, gd: 1.2, tgt: 'all', eff: [{ t: 'burn', d: 2 }], d: 'Hits all and burns.' }), special: M('Jet Burn', { mult: 2.8, gd: 2.6, d: 'A huge flaming strike.' }), ult: M('Prominence Burn', { mult: 5.2, gd: 4, d: 'Burns hotter than anything.' }) },
    lead: { n: 'Number One', t: 'All fighters +15% Attack', m: { atk: .15 } }, sup: { n: 'Agency Backing', t: 'All fighters +8% HP', m: { hp: .08 } },
    pass: { n: 'Hellflame', text: 'Hits harder the longer the fight burns on.', lines: [{ up: .05, per: 'hit', max: .35 }, { down: .1 }] } },

  allmight: { name: 'ALL MIGHT', hero: 'Retired · The Symbol of Peace', type: 'transform', c: '#ffd60a', fx: 'punch', tags: ['Legend'], supOnly: 1,
    stats: { hp: 1, atk: 1, def: 1, spd: 1, guard: 1 },
    sup: { n: 'Watching Over You', t: 'All fighters +10% Attack and +10% HP', m: { atk: .1, hp: .1 } },
    pass: { n: 'Support only', text: 'Retired. He can\u2019t fight any more, but he can still stand behind you.' } },

  nomu: { name: 'NOMU', hero: 'Bio-engineered · High-End prototype', type: 'mutant', c: '#5a4a7a', fx: 'slam', tags: ['Villain', 'Nomu'],
    stats: { hp: 5200, atk: 290, def: 55, spd: 92, guard: 70 },
    drawback: { t: 'stun', n: 'Overloaded! The Nomu seizes up' },
    moves: { attack: M('Brute Swing'), skill: M('Ground Slam', { mult: 1.2, gd: 1, tgt: 'all', d: 'Hits every hero.' }), special: M('Shock Absorption Charge', { mult: 2.6, gd: 2, d: 'A huge single hit.' }), ult: M('Rampage', { mult: 3.6, tgt: 'all', d: 'Unstoppable.' }) },
    pass: { n: 'Super Regeneration', text: 'Heals 5% every turn. Break its guard to stop it.', regen: .05, lines: [{ down: .2 }, { up: .3, when: { hpBelow: .4 } }] } },

  thug1: { name: 'BRUTE', hero: 'Villain · Iron Skin', type: 'transform', c: '#8a8a96', fx: 'punch', tags: ['Villain'],
    stats: { hp: 2200, atk: 240, def: 60, spd: 90, guard: 60 },
    drawback: { t: 'stun', n: 'Locked up in iron' },
    moves: { attack: M('Iron Fist'), skill: M('Steel Body', { mult: 0, tgt: 'self', eff: [{ t: 'shield', v: .2, on: 'self' }, { t: 'taunt', d: 2, on: 'self' }], d: 'Shields and taunts.' }), special: M('Iron Crusher', { mult: 2.2, gd: 2 }), ult: M('Full Metal Charge', { mult: 3.4 }) },
    pass: { n: 'Iron Skin', text: 'Very tough at full health.', lines: [{ down: .3, when: { hpAbove: .6 } }] } },

  thug2: { name: 'GUNNER', hero: 'Villain · Spark Shot', type: 'emitter', c: '#4ab0ff', fx: 'light', tags: ['Villain'],
    stats: { hp: 1900, atk: 260, def: 32, spd: 110, guard: 45 },
    drawback: { t: 'self', v: .1, n: 'Misfire!' },
    moves: { attack: M('Spark Shot'), skill: M('Arc Burst', { mult: 1.8, gd: 1.5, eff: [{ t: 'stun', ch: .25 }] }), special: M('Overcharge', { mult: 2.4, gd: 2 }), ult: M('Lightning Lance', { mult: 3.6 }) },
    pass: { n: 'Cheap Shot', text: 'Hits hard against heroes who are already hurt.', lines: [{ up: .3, when: { foeLow: .5 } }] } },
  // ---- UA Sports Festival flashback (first-year versions; story only, not recruitable) ----
  deku: { name: 'DEKU', hero: 'UA 1-A · Sports Festival', type: 'transform', c: '#2fd15a', fx: 'ofa', tags: ['UA Student', 'Class 1-A', 'One For All'],
    stats: { hp: 5600, atk: 400, def: 34, spd: 112, guard: 44 },
    drawback: { t: 'self', v: .14, n: 'Broken finger! The power wrecks his own body' },
    moves: { attack: M('Desperate Tackle'), skill: M('Delaware Smash', { mult: 2.2, gd: 2.4, d: 'A finger flick at 100%. Breaks guards, and his finger.' }),
      special: M('Double Flick', { mult: 3, gd: 3, hits: 2, d: 'Two broken fingers, two shockwaves.' }), ult: M('Smash at 100%', { mult: 4.6, gd: 4, d: 'Everything he has, in one arm.' }) },
    lead: { n: 'Never Give Up', t: 'All fighters +10% Attack', m: { atk: .1 } }, sup: { n: 'Analysis Notes', t: 'All fighters +8% Guard', m: { guard: .08 } },
    pass: { n: 'Plus Ultra', text: 'Gets stronger the more hurt he is. He doesn\u2019t know how to quit.', lines: [{ up: .3, when: { hpBelow: .5 } }, { up: .1 }] } },

  todoroki: { name: 'TODOROKI', hero: 'UA 1-A · Half-Cold Half-Hot', type: 'emitter', c: '#7ac8ff', fx: 'ice', tags: ['UA Student', 'Class 1-A', 'Recommended'],
    stats: { hp: 5000, atk: 300, def: 44, spd: 104, guard: 55 },
    drawback: { t: 'weak', v: .2, n: 'Frostbite! His right side freezes up' },
    moves: { attack: M('Ice Path'), skill: M('Glacier Wall', { mult: 1.3, gd: 1.2, tgt: 'all', d: 'A wall of ice that hits everyone.' }),
      special: M('Heaven-Piercing Ice Wall', { mult: 2.8, gd: 2.4, d: 'The ice that ended his first match in one move.' }), ult: M('Flashfire', { mult: 4.2, gd: 3.5, fx: 'fire', d: 'The left side, at last.' }) },
    lead: { n: 'Recommended Entry', t: 'All fighters +8% HP', m: { hp: .08 } }, sup: { n: 'Cold Front', t: 'All fighters +6% Defence', m: { def: .06 } },
    pass: { n: 'Only the Right Side', text: 'Refuses his fire. Tough, but slows down as the frost builds.', lines: [{ down: .2, when: { hpAbove: .5 } }, { up: .25, when: { hpBelow: .35 } }] } },

  bakugo: { name: 'BAKUGO', hero: 'UA 1-A · Explosion', type: 'emitter', c: '#ff8a1a', fx: 'blast', tags: ['UA Student', 'Class 1-A'],
    stats: { hp: 4000, atk: 250, def: 36, spd: 108, guard: 48 },
    drawback: { t: 'self', v: .08, n: 'Overheated palms! The blast kicks back' },
    moves: { attack: M('AP Shot'), skill: M('Stun Grenade', { mult: 1.6, gd: 1.6, eff: [{ t: 'stun', ch: .3 }], d: 'A flash bang. May stun.' }),
      special: M('Explosive Barrage', { mult: 2.7, gd: 2.2, hits: 3, d: 'Blast after blast after blast.' }), ult: M('Howitzer Impact', { mult: 4.8, gd: 4, d: 'A spinning human missile.' }) },
    lead: { n: 'Winning Is Everything', t: 'All fighters +12% Attack', m: { atk: .12 } }, sup: { n: 'Rival Fire', t: 'All fighters +6% Speed', m: { spd: .06 } },
    pass: { n: 'Sweat Glands', text: 'The longer he fights, the bigger the blasts.', lines: [{ up: .05, per: 'hit', max: .4 }] } },
}
export const BOSS1 = { nomu: { layers: 2, hp: 1 } }
