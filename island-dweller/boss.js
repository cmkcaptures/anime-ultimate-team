import { card } from './roster.js?v=6b248126'
// The Daily Boss: one boss a day, three tries, and the damage you do stays until midnight.
// boost = strength, hp = health multiplier, both set by old/sim/boss.mjs. rule = how engine.js bends the fight for this boss.
import { state, load, save, glory } from './purse.js?v=6b248126'
import { drop } from './gear.js?v=6b248126'
import { open } from './fame.js?v=6b248126'
export const BOSSES = [
  { k: 'garp1', boost: 1.1, hp: 8.2, title: 'The Fist', rule: 'Iron fist', d: 'He has 20% more Power.', say: 'Bwahaha! Three tries? You will need the doughnuts after one.' },
  { k: 'luffy1', boost: 1.1, hp: 6.8, title: 'The Bottomless Stomach', rule: 'Meat break', d: 'He heals 2% of his health every turn.', say: 'I just ate! Come on, hit me!' },
  { k: 'smoker1', boost: 1.1, hp: 10.2, title: 'The White Hunter', rule: 'Thick smoke', d: 'Your fighters rest 1 turn longer after a switch.', say: 'Nobody leaves this harbour until I say so.' },
  { k: 'zoro1', boost: 1.1, hp: 10.3, title: 'The Pirate Hunter', rule: 'Never backs down', d: 'Below half health he takes 25% less damage.', say: 'I was looking for the toilet. A fight is better.' },
  { k: 'dragon1', boost: 1.1, hp: 8.7, title: 'The Storm', rule: 'Gathering storm', d: 'Lightning hits your fighter every 3 turns.', say: 'The wind is already against you. Walk into it anyway.' },
  { k: 'sanji1', boost: 1.1, hp: 11.8, title: 'The Cook', rule: 'Quick service', d: 'He gets 1 extra Stamina every turn.', say: 'Dinner is at eight. This will not take that long.' },
  { k: 'nami1', boost: 1.1, hp: 14.1, title: 'The Weather Witch', rule: 'Charged sky', d: 'Her Ultimate charges on its own.', say: 'Entry fee is your purse. Kidding. Mostly.' },
  { k: 'mihawk1', boost: 0.9, hp: 9.6, title: 'Hawk Eyes', rule: 'Nothing but openings', d: 'You move first, but his critical hits do 90% more damage instead of 50%.', say: 'I was killing time. Try to make it last longer than my wine.' },
  { k: 'arlong1', boost: 1.1, hp: 8.1, title: 'The Saw', rule: 'Shark teeth', d: 'Every hit he lands makes you bleed.', say: 'A human came all this way to be fish food? How thoughtful.' },
  { k: 'kuro1', boost: 1.1, hp: 11.5, title: 'Of a Hundred Plans', rule: 'Right on schedule', d: 'From his 8th turn he has 30% more Power.', say: 'You have until my plan says you are dead. Do check the clock.' },
  { k: 'buggy1', boost: 1.1, hp: 10, title: 'The Flashy Clown', rule: 'All in pieces', d: '1 in 4 of your attacks misses him.', say: 'Who said anything about my NOSE?! Flashily destroy them!' },
  { k: 'krieg1', boost: 1.1, hp: 13, title: 'The Foul Play', rule: 'Golden armour', d: 'He puts on a new shield every 4 turns.', say: 'A truce? Of course. Put your weapons down first.' },
  { k: 'enel1', boost: 1.1, hp: 16.2, title: 'God', rule: 'Thunder drums', d: 'Every 3 turns he shocks your waiting fighters.', say: 'Yahahaha! You came up here to fight a god? Say your prayers. I will hear them.' },
  { k: 'luffy2', boost: 1.1, hp: 9.1, title: 'Gear Second', rule: 'Second wind', d: 'Gear Second does not cost him any health.', say: 'I am way faster than before. Do not blink!' },
  { k: 'lucci1', boost: 1.1, hp: 8.4, title: 'Dark Justice', rule: 'Taste for blood', d: 'He gets 12% more Power every time he knocks someone out.', say: 'Coo. He says you should not have come, coo.' },
  { k: 'aokiji1', boost: 1.1, hp: 7, title: 'The Admiral', rule: 'Deep freeze', d: 'Every 4 turns your fighter freezes for a turn.', say: 'Ah... sorry. Forgot what I was going to say. Never mind. Lie down.' },
  { k: 'moria1', boost: 1.1, hp: 7.9, title: 'Master of Shadows', rule: 'Lights out', d: 'Every 4 turns he steals another shadow: 8% more Power.', say: 'Kishishishi! Stand still. You will not miss it until the sun comes up.' },
  { k: 'kizaru1', boost: 1.1, hp: 6.3, title: 'The Admiral of Light', rule: 'So scary', d: 'He gets 1 extra Stamina every turn.', say: 'Oooh, how frightening. Are you all here for little old me?' },
  { k: 'hancock1', boost: 1.1, hp: 8.9, title: 'The Pirate Empress', rule: 'Forgive me', d: 'Every 4 turns your fighter turns to stone, unless it is Luffy.', say: 'Whatever I do to you, I will be forgiven. Do you know why? Because I am beautiful.' },
  { k: 'law1', boost: 1.1, hp: 4.8, title: 'The Surgeon of Death', rule: 'Room', d: 'Every 4 turns he swaps your fighter for another one.', say: 'Hold still. I hate it when they move during the operation.' },
  { k: 'hawkins1', boost: 1.1, hp: 7.3, title: 'The Magician', rule: 'Bad omens', d: 'He gets a new straw doll every 4 turns.', say: 'The cards say your chance of leaving here is 14%. I have seen worse. Not often.' },
  { k: 'blackbeard1', boost: 1.1, hp: 8.2, title: 'The Darkness', rule: 'Nothing gets out', d: 'Every 4 turns he shuts off your Devil Fruit.', say: 'Zehahaha! Dreams never end, right? Come on, come closer!' },
  { k: 'magellan1', boost: 1.1, hp: 4.9, title: 'The Chief Warden', rule: 'Poison in the air', d: 'Every 3 turns your waiting fighters breathe in a dose of poison.', say: 'Visiting hours are over. They were never open. Please do not touch anything, above all me.' },
  { k: 'shiryu1', boost: 1.1, hp: 6.1, title: 'Shiryu of the Rain', rule: 'Never enough', d: 'He heals 6% of his health every time he knocks someone out.', say: 'They locked me up for enjoying the job. Come in. Close the door behind you.' },
  { k: 'ace2', boost: 1.1, hp: 4.7, title: 'Fire Fist', rule: 'The street is burning', d: 'Every 3 turns your fighter is set on fire.', say: 'You look strong. Good. I have not had a proper fight since breakfast.' },
  { k: 'whitebeard1', boost: 1.1, hp: 4.6, title: 'The Strongest Man', rule: 'The air is cracking', d: 'Every 4th turn he does 30% more damage. You get a warning the turn before.', say: 'Gurarara! You brought six people? Good. It would not have been fair otherwise.' },
  { k: 'marco1', boost: 1.1, hp: 1.9, title: 'The Phoenix', rule: 'Reborn', d: 'He does not heal every turn here. Every 4 turns he heals 4% of his health all at once.', say: 'Take your time, yoi. I have got all day, and so does this wing.' },
  { k: 'jinbe1', boost: 1.1, hp: 6, title: 'Knight of the Sea', rule: 'Ocean current', d: 'Every 4 turns he throws your fighter out and pulls in whoever is weakest.', say: 'I have no quarrel with you. Let us keep it polite, and let us not hold back.' },
  { k: 'akainu1', boost: 1.1, hp: 6.9, title: 'Absolute Justice', rule: 'The ground melts', d: 'Every 4 turns your fighter gets 1 Magma. It burns every turn and cannot be healed off.', say: 'You are a pirate, so this conversation is already over.' },
  { k: 'sengoku1', boost: 1.1, hp: 6.3, title: 'The Fleet Admiral', rule: 'The golden Buddha', d: 'He is gold from the start. Every 3 turns a shockwave hits your waiting fighters for 6%.', say: 'I have a war to run, a goat to feed and Garp to shout at. Make it quick.' },
  { k: 'garp2', boost: 1.1, hp: 5.3, title: 'The Fist', rule: 'Galaxy punch', d: 'Every 4th turn he does 30% more damage. You get a warning the turn before.', say: 'Bwahahaha! Somebody who wants to fight! Hold my rice crackers!' },
  { k: 'blackbeard2', boost: 1.1, hp: 5.8, title: 'Two Powers', rule: 'Darkness and quakes', d: 'Every 3 turns he shuts off your Devil Fruit. Every 4 turns a quake hits your waiting fighters.', say: 'Zehahaha! Six of you? I only need two hands for that!' },
  { k: 'shanks1', boost: 1.1, hp: 5.8, title: 'Red-Haired Shanks', rule: "Conqueror's Haki", d: 'Every 4 turns your fighter is weakened for 2 turns.', say: 'We could also just have a drink. No? All right. After, then.' },
  { k: 'rayleigh1', boost: 1.1, hp: 4.2, title: 'The Dark King', rule: 'Old habits', d: 'Every 3 turns he dodges the next attack.', say: 'I am only here to collect my coat. But since you are asking.' },
  { k: 'kid1', boost: 1.1, hp: 6.2, title: 'Captain Kid', rule: 'More scrap', d: 'Every 3 turns he gets 2 Scrap and a new shield.', say: 'Nice swords. Say goodbye to them.' }]
// the five new bosses join from this day, so nobody's boss changes halfway through a day
const FROM = '2026-12-13', FROM2 = '2026-12-15', FROM3 = '2026-12-16', FROM4 = '2026-12-18', FROM5 = '2026-12-20', FROM6 = '2026-12-22' // Enel and Gear 2 Luffy, then Lucci and Aokiji
const NAME = k => card(k).name
export const TRIES = 3, MEAT = 2 // tries a day, and how many more meat can buy
// reached when the boss is down to this share of their health
export const STEPS = [{ at: .75, gems: 10, coins: 3000 }, { at: .5, gems: 15, coins: 5000 }, { at: .25, gems: 20, coins: 8000 }, { at: 0, gems: 55, coins: 20000 }]
const p2 = n => String(n).padStart(2, '0')
export const today = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
const FROM7 = '2026-12-28', FROM8 = '2027-01-04'
export const bossOn = day => { const n = day < FROM ? 7 : day < FROM2 ? 12 : day < FROM3 ? 14 : day < FROM4 ? 16 : day < FROM5 ? 22 : day < FROM6 ? 25 : day < FROM7 ? 28 : day < FROM8 ? BOSSES.length - 4 : BOSSES.length; return BOSSES[Math.round(Date.parse(day + 'T00:00:00Z') / 864e5) % n] }
const read = () => { try { const s = JSON.parse(localStorage.getItem('id_boss')); if (s?.day) return s } catch { } return null }
const write = s => localStorage.setItem('id_boss', JSON.stringify(s))
export const status = () => { const s = read(), day = today(); return s?.day === day ? s : { day, left: 1, used: 0, meat: 0, paid: 0 } }
export const triesLeft = () => { const s = status(); return s.left <= 0 ? 0 : Math.max(0, TRIES + s.meat - s.used) }
export const spend = () => { settle(); if (!triesLeft()) return false; const s = status(); s.used++; write(s); return true }
export const eat = () => { settle(); const s = status(); if (s.meat >= MEAT || s.left <= 0) return false; s.meat++; write(s); return true }
// a fight that runs past midnight still counts for the day it started, unless the new boss was already opened
export const hit = (day, left) => { const s = status(), old = read(), t = old?.day === day ? old : s.day === day ? s : null; if (t && left < t.left) { t.left = Math.max(0, left); write(t) } }
// pays every step reached but not paid yet, returns result lines
export function settle() { const s = read(); if (!s) return []; const out = []; load()
  STEPS.forEach((x, i) => { if (i >= s.paid && s.left <= x.at) { out.push([x.at ? `Down to ${x.at * 100}%` : 'Boss beaten', x.coins, x.gems]); state.coins += x.coins; state.gems += x.gems; s.paid = i + 1; if (!x.at) { open(); out.push(...glory(`${NAME(bossOn(s.day).k)} beaten at sea`, 20e6, 1), ...drop({ G: 75, E: 15, U: 10 })) } } })
  if (out.length) { write(s); save() } return out }
