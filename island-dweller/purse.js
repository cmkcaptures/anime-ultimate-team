import { PRIZE, BIG, fromMap, closeIsle } from './bag.js?v=6b1eb1a4'
import { mark, cleared, LOOT, ISLANDS } from './story.js?v=6b1eb1a4'
import { gain } from './owned.js?v=6b1eb1a4'
import { open, earn, worth, piece, beli, PIECES } from './fame.js?v=6b1eb1a4'
import { card } from './roster.js?v=6b1eb1a4'
import { remember } from './world.js?v=6b1eb1a4'
// Coins and gems, saved on this device, plus what a fight pays. Every page shares this.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }, write = (k, v) => { try { localStorage.setItem('id_' + k, JSON.stringify(v)) } catch { } }
const num = (v, d) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : d
export const state = { gems: 0, coins: 0 }
export const load = () => { const s = read('purse', {}); state.gems = num(s.gems, 2500); state.coins = num(s.coins, 840000) }
export const save = () => write('purse', state)
load()
// one entry per difficulty: Story, Hard, Nightmare
export const PAY = { win: [4000, 8000, 15000], daily: [20, 40, 80], first: [50, 100, 200], lose: 1000 }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const log = () => { const s = read('wins', {}); return { day: s.day === today() ? s.day : today(), daily: s.day === today() && s.daily || {}, first: s.first || {} } }
export const due = (foe, lvl) => { const s = log(); return { daily: !s.daily[lvl], first: !s.first[foe + '-' + lvl] } }
// returns [label, coins or 0, gems or 0] lines, already added to the purse
// lines about your own bounty and map pieces, added under the coins: [label, 0, 0, what it says]
export const glory = (text, amt, chance) => { earn(text, amt); const n = piece(chance); return [['Your bounty', 0, 0, '+' + beli(amt)], ...(n ? [['Map piece found', 0, 0, `${n} of ${PIECES}`]] : [])] }
const M = 1e6
export function pay(foe, lvl, won) { load(); open(); const out = []; if (!won) out.push(['For trying', PAY.lose, 0]); else { const d = due(foe, lvl), s = log(); out.push(['Win', PAY.win[lvl], 0]); if (d.daily) out.push(['First win today', 0, PAY.daily[lvl]]); if (d.first) out.push(['First time beating them', 0, PAY.first[lvl]]); s.daily[lvl] = 1; s.first[foe + '-' + lvl] = 1; write('wins', s); out.push(...glory(d.daily ? 'Rival crew sent home in pieces' : '', d.daily ? [1, 2, 4][lvl] * M : [.2, .4, .8][lvl] * M, [.3, .4, .5][lvl])) }
  for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
// a voyage fight: i island, f fight, l difficulty
const firstClear = (i, l) => [0, 1, 2].every(q => q === l || !cleared(i, q))
export function payVoyage(i, f, l, won) { load(); open(); const out = [], turn = won && f === ISLANDS[i].fights.length - 1 && remember(i); if (!won) out.push(['For trying', PAY.lose, 0]); else if (mark(i, f, l)) { const I0 = ISLANDS[i]; out.push(['First win', LOOT.coins[l], 0], ['First win bonus', 0, LOOT.gems[l]]); if (cleared(i, l)) { out.push(['Island cleared', 0, LOOT.island[l]]); const I = ISLANDS[i]; if (firstClear(i, l)) { if (I.bonus) out.push([`${I.n} is saved`, 0, I.bonus]); if (I.gift) { const g = gain([I.gift])[0]; out.push([`${card(I.gift).name} ${g.fresh ? 'joins you' : 'again, a spare copy'}`, g.coins, 0]) } } } out.push(...glory(cleared(i, l) ? I0.news || `${I0.n} falls to Island Dweller` : `Uproar at ${I0.n}`, worth(i, l), .6)) } else out.push(['Win', LOOT.again[l], 0], ...glory(turn ? ISLANDS[i].news : '', [.2, .4, .8][l] * M, .2)); if (turn) out.push(['The world will remember this', 0, 0, ''])
  for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
// a hidden island pays once, then it is gone
export function payHidden(won) { load(); open(); const P = fromMap() ? BIG : PRIZE, out = won ? [['Treasure', P.coins, P.gems]] : [['For trying', PAY.lose, 0]]; if (won) { closeIsle(); out.push(...glory('Treasure vanishes from secret island', 15 * M, 0)) } for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
