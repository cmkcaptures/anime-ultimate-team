// Every card's kit. stats are multipliers on the rarity base. fx = what the hit looks like on screen.
export const BASE = { Common: [8200, 1290], Rare: [8700, 1370], Epic: [9300, 1460], Legendary: [10000, 1560], Supreme: [10800, 1680] } // health, power at level 50
export const KITS = {
  luffy1: { tags: ['Straw Hats'], fruit: 1, s: { hp: 1.07, pow: 1.04, spd: 102, tec: 98, def: 100 },
    strike: { n: 'Gum-Gum Pistol', fx: 'punch' }, special: { n: 'Gum-Gum Gatling', fx: 'punch', hits: 6, debuff: { def: -.2 }, d: 'Lowers their Defence 20% for 2 turns.' }, ult: { n: 'Gum-Gum Battle Axe', fx: 'smash', breaks: 1, d: 'One giant stomp. Smashes shields.' },
    passive: ['Every hit he takes adds 5% Power, up to 25%.', 'Rubber: Strikes do 20% less to him.'], bench: 'Straw Hats get 8% more Power.', captain: 'Crew gets 10% more Power.', benchM: { pow: .08, tag: 'Straw Hats' }, capM: { pow: .10 } },
  garp1: { haki: ['obs', 'arm', 'conq'], s: { hp: 1.06, pow: 1.1, spd: 78, tec: 92, def: 106 },
    strike: { n: 'Fist of Love', fx: 'punch' }, special: { n: 'Fist Meteor', fx: 'cannon', breaks: 1, d: 'Throws a cannonball. Smashes shields.' }, ult: { n: 'Meteor Shower', fx: 'cannon', hits: 8, d: 'A whole barrage of cannonballs.' },
    passive: ['15% more damage to Pirates.', 'His first Special ignores half their Defence.'], bench: 'Throws a cannonball every 3 turns.', captain: 'Marines get 12% more Power.', capM: { pow: .12, side: 'Marines' } },
  dragon1: { tags: [], haki: ['obs', 'conq'], s: { hp: .96, pow: .86, spd: 106, tec: 112, def: 98 },
    strike: { n: 'Gale Strike', fx: 'wind' }, special: { n: 'Storm Wall', fx: 'wind', drain: 2, d: 'Blows away 2 of their Stamina.' }, ult: { n: 'Loguetown Storm', fx: 'bolt', hits: 4, blow: 1, d: 'Blows the target out of the fight and drags in someone else.' },
    passive: ['Enemies lose 10% Speed while he is fighting.', 'Revolutionaries in your crew take 10% less damage.'], bench: 'Your first switch each turn needs no rest.', captain: 'Crew gets 10% more Technique.', capM: { tec: .10 } },
  sanji1: { tags: ['Straw Hats'], s: { hp: 1.04, pow: 1.1, spd: 114, tec: 104, def: 97 },
    strike: { n: 'Collier', fx: 'kick' }, special: { n: 'Gigot', fx: 'kick', debuff: { spd: -.2 }, d: 'Lowers their Speed 20% for 2 turns.' }, ult: { n: 'Mouton Shot', fx: 'kick', hits: 5, stun: .5, d: '50% chance to stun for a turn.' },
    passive: ['His first attack after switching in does 30% more.'], bench: 'Cooks: heals your fighter 3% every turn.', captain: 'Crew gets 6% more Speed.', capM: { spd: .06 } },
  zoro1: { tags: ['Straw Hats'], s: { hp: 1.04, pow: 1.09, spd: 102, tec: 108, def: 100 },
    strike: { n: 'Oni Giri', fx: 'slash' }, special: { n: 'Tiger Trap', fx: 'slash', hits: 3, debuff: { def: -.15 }, d: 'Lowers their Defence 15% for 2 turns.' }, ult: { n: 'Three Thousand Worlds', fx: 'slash', hits: 6, breaks: 1, d: 'Three spinning swords. Smashes shields.' },
    passive: ['20% more critical hits on enemies above half health.'], bench: 'Crew lands 5% more critical hits.', captain: 'Crew gets 6% more Power.', capM: { pow: .06 } },
  smoker1: { fruit: 1, s: { hp: 1.06, pow: 1.01, spd: 96, tec: 100, def: 106 },
    strike: { n: 'Jitte Thrust', fx: 'slash' }, special: { n: 'White Snake', fx: 'smoke', trap: 2, d: 'They cannot switch for 2 turns.' }, ult: { n: 'White Out', fx: 'smoke', debuff: { pow: -.2 }, d: 'Lowers their Power 20% for 2 turns.' },
    passive: ['Smoke: Strikes do 30% less to him unless they use Armament.', 'His Strikes lower a Devil Fruit user\'s Power 10%.'], bench: 'Crew takes 5% less from Devil Fruit users.', captain: 'Crew gets 6% more Defence.', capM: { def: .06 } },
  koby1: { s: { hp: .95, pow: .93, spd: 112, tec: 102, def: 96 },
    strike: { n: 'Straight Punch', fx: 'punch' }, special: { n: 'Shave', fx: 'punch', dodge: 1, d: 'Hits, then dodges the next attack.' }, ult: { n: 'Shave Barrage', fx: 'punch', hits: 8, d: 'Too many punches to count.' },
    passive: ['Gets 4% better at everything each turn he fights, up to 20%.'], bench: 'Marines get 4% more Speed.', captain: 'Crew gets 4% more Speed.', benchM: { spd: .04, side: 'Marines' }, capM: { spd: .04 } },
  nami1: { tags: ['Straw Hats'], s: { hp: 1, pow: 1.02, spd: 106, tec: 114, def: 96 },
    strike: { n: 'Clima-Tact', fx: 'slash' }, special: { n: 'Mirage Tempo', fx: 'bolt', dodge: 1, storm: 1, d: 'Dodges the next attack and charges a storm.' }, ult: { n: 'Thunderbolt Tempo', fx: 'bolt', hits: 3, d: '25% more damage if a storm is charged.' },
    passive: ['Mirage Tempo makes her next Ultimate do 25% more.'], bench: 'You start with 1 extra Stamina.', captain: 'Crew gets 4% more Technique.', capM: { tec: .04 } },
  usopp1: { tags: ['Straw Hats'], s: { hp: 1.04, pow: 1.04, spd: 100, tec: 108, def: 99 },
    strike: { n: 'Lead Star', fx: 'shot' }, special: { n: 'Exploding Star', fx: 'fire', burn: 3, d: 'Burns them for 3 turns.' }, ult: { n: '5-Ton Hammer', fx: 'smash', power: 5.4, bluff: .25, d: 'Huge damage, but 1 in 4 times it is a bluff.' },
    passive: ['25% chance his Strikes blind them, weakening their next attack.'], bench: 'Enemies start with 5% less Defence.', captain: 'Crew gets 4% more Defence.', capM: { def: .04 } }
}
export const ASSIST = { red: 'Runs in and hits them hard.', yellow: 'Gives you 4 Stamina.', purple: 'Lowers their Power and Defence 20% for 2 turns.', green: 'Clears bad effects and adds 25% Speed for 2 turns.', blue: 'Shields your fighter for 18% of their health.' }
export const HAKI = { obs: ['Observation', 1, 'Dodge the next attack.'], arm: ['Armament', 1, 'Your next attack ignores half their Defence.'], conq: ["Conqueror's", 3, 'Weakens their whole crew for 2 turns. Stuns Commons. Once a fight.'] }
