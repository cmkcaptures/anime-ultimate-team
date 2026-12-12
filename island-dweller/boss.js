// The Daily Boss: one boss a day, three tries, and the damage you do stays until midnight.
// boost = strength, hp = health multiplier, both set by old/sim/boss.mjs. rule = how engine.js bends the fight for this boss.
import { state, load, save } from './purse.js?v=6b1c9373'
export const BOSSES = [
  { k: 'garp1', boost: 1.1, hp: 8.1, title: 'The Fist', rule: 'Iron fist', d: 'He has 20% more Power.', say: 'Bwahaha! Three tries? You will need the doughnuts after one.' },
  { k: 'luffy1', boost: 1.1, hp: 6.8, title: 'The Bottomless Stomach', rule: 'Meat break', d: 'He heals 2% of his health every turn.', say: 'I just ate! Come on, hit me!' },
  { k: 'smoker1', boost: 1.1, hp: 10.2, title: 'The White Hunter', rule: 'Thick smoke', d: 'Your fighters rest 1 turn longer after a switch.', say: 'Nobody leaves this harbour until I say so.' },
  { k: 'zoro1', boost: 1.1, hp: 10.4, title: 'The Pirate Hunter', rule: 'Never backs down', d: 'Below half health he takes 25% less damage.', say: 'I was looking for the toilet. A fight is better.' },
  { k: 'dragon1', boost: 1.1, hp: 8.6, title: 'The Storm', rule: 'Gathering storm', d: 'Lightning hits your fighter every 3 turns.', say: 'The wind is already against you. Walk into it anyway.' },
  { k: 'sanji1', boost: 1.1, hp: 11.9, title: 'The Cook', rule: 'Quick service', d: 'He gets 1 extra Stamina every turn.', say: 'Dinner is at eight. This will not take that long.' },
  { k: 'nami1', boost: 1.1, hp: 14.1, title: 'The Weather Witch', rule: 'Charged sky', d: 'Her Ultimate charges on its own.', say: 'Entry fee is your purse. Kidding. Mostly.' }]
export const TRIES = 3, MEAT = 2 // tries a day, and how many more meat can buy
// reached when the boss is down to this share of their health
export const STEPS = [{ at: .75, gems: 10, coins: 3000 }, { at: .5, gems: 15, coins: 5000 }, { at: .25, gems: 20, coins: 8000 }, { at: 0, gems: 55, coins: 20000 }]
const p2 = n => String(n).padStart(2, '0')
export const today = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const bossOn = day => BOSSES[Math.round(Date.parse(day + 'T00:00:00Z') / 864e5) % BOSSES.length]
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
  STEPS.forEach((x, i) => { if (i >= s.paid && s.left <= x.at) { out.push([x.at ? `Down to ${x.at * 100}%` : 'Boss beaten', x.coins, x.gems]); state.coins += x.coins; state.gems += x.gems; s.paid = i + 1 } })
  if (out.length) { write(s); save() } return out }
