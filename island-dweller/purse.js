import { PRIZE, BIG, fromMap, closeIsle } from './bag.js?v=6b1f135d'
import { mark, cleared, won as wonAt, LOOT, ISLANDS } from './story.js?v=6b1f135d'
import { gain } from './owned.js?v=6b1f135d'
import { open, earn, worth, piece, beli, PIECES } from './fame.js?v=6b1f135d'
import { card } from './roster.js?v=6b1f135d'
import { drop } from './gear.js?v=6b1f135d'
import { remember } from './world.js?v=6b1f135d'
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
export function pay(foe, lvl, won) { load(); open(); const out = []; if (!won) out.push(['For trying', PAY.lose, 0]); else { const d = due(foe, lvl), s = log(); out.push(['Win', PAY.win[lvl], 0]); if (d.daily) out.push(['First win today', 0, PAY.daily[lvl]]); if (d.first) out.push(['First time beating them', 0, PAY.first[lvl]]); s.daily[lvl] = 1; s.first[foe + '-' + lvl] = 1; write('wins', s); out.push(...drop(d.first || d.daily ? [{ B: 45, S: 15 }, { B: 25, S: 35, G: 5 }, { S: 45, G: 15 }][lvl] : { B: 14, S: 4 })); out.push(...glory(d.daily ? 'Rival crew sent home in pieces' : '', d.daily ? [1, 2, 4][lvl] * M : [.2, .4, .8][lvl] * M, [.3, .4, .5][lvl])) }
  for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
// a voyage fight: i island, f fight, l difficulty
const firstClear = (i, l) => [0, 1, 2].every(q => q === l || !cleared(i, q))
// lost = the story's losing ending was just played: the world remembers that one instead
export function payVoyage(i, f, l, won, lost) { load(); open(); const out = [], turn = (won || lost) && f === ISLANDS[i].fights.length - 1 && remember(i, lost); if (!won) out.push(['For trying', PAY.lose, 0]); else if (mark(i, f, l)) { const I0 = ISLANDS[i]; out.push(['First win', LOOT.coins[l], 0], ['First win bonus', 0, LOOT.gems[l]]); if (!cleared(i, l)) out.push(...drop([{ B: 45, S: 10 }, { B: 20, S: 35, G: 3 }, { S: 40, G: 12 }][l])); if (cleared(i, l)) { out.push(['Island cleared', 0, LOOT.island[l]], ...drop([{ S: 100 }, { G: 100 }, { U: 60, E: 40 }][l])); const I = ISLANDS[i]; if (firstClear(i, l)) { if (I.bonus) out.push([i > 60 ? 'Story bonus' : `${I.n} is saved`, 0, I.bonus]); if (I.gift) { const g = gain([I.gift])[0]; out.push([`${card(I.gift).name} ${g.fresh ? 'joins you' : 'again, a spare copy'}`, g.coins, 0]) } } } out.push(...glory(cleared(i, l) ? lost && I0.sad || I0.news || `${I0.n} falls to Island Dweller` : `Uproar at ${I0.n}`, worth(i, l), .6)) } else out.push(['Win', LOOT.again[l], 0], ...drop([{ B: 14, S: 3 }, { B: 10, S: 10, G: 1 }, { S: 18, G: 3 }][l]), ...glory(turn ? lost && ISLANDS[i].sad || ISLANDS[i].news : '', [.2, .4, .8][l] * M, .2)); if (turn) out.push(['The world will remember this', 0, 0, ''])
  for (const [, c, g] of out) { state.coins += c; state.gems += g } if (lost) for (const x of out) x[0] = /First win$/.test(x[0]) ? i === 59 ? 'One second too late' : `The end of ${ISLANDS[i].n}` : /First win bonus/.test(x[0]) ? 'First time bonus' : /is saved$/.test(x[0]) ? 'Story finished' : x[0]; save(); return out }
// the Blackbeard event fight: each difficulty pays big once, then a little
export const DUEL = { gems: [200, 400, 800], coins: [20000, 40000, 80000], again: [3000, 6000, 12000] }
export const duels = () => read('duel', {})
export function payDuel(l, won) { load(); open(); const s = duels(), out = []; if (!won) out.push(['For trying', PAY.lose, 0]); else if (!s[l]) { s[l] = 1; write('duel', s); out.push(['The darkness beaten', DUEL.coins[l], DUEL.gems[l]], ...drop([{ G: 100 }, { E: 100 }, { U: 100 }][l]), ...glory('Blackbeard driven off by Island Dweller', [40, 80, 160][l] * M, 1)) } else out.push(['Win', DUEL.again[l], 0], ...drop([{ S: 20 }, { S: 25, G: 3 }, { S: 20, G: 8, E: 1 }][l]), ...glory('', [.4, .8, 1.6][l] * M, .2)); for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
// Whitebeard at full strength, the Marineford event fight. Kept in the same save as w0, w1, w2
// two-power Blackbeard, after the finale. First win on each difficulty pays big
export function payTeach(l, won) { load(); open(); const s = duels(), out = []; if (!won) out.push(['For trying', PAY.lose, 0]); else if (!s['t' + l]) { s['t' + l] = 1; write('duel', s); out.push(['Two powers beaten', DUEL.coins[l], DUEL.gems[l]], ...drop([{ G: 100 }, { E: 100 }, { U: 100 }][l]), ...glory('Blackbeard runs from Island Dweller', [60, 120, 240][l] * M, 1)) } else out.push(['Win', DUEL.again[l], 0], ...drop([{ S: 20 }, { S: 25, G: 3 }, { S: 20, G: 8, E: 1 }][l]), ...glory('', [.4, .8, 1.6][l] * M, .2)); for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
export function payKing(l, won) { load(); open(); const s = duels(), out = []; if (!won) out.push(['For trying', PAY.lose, 0]); else if (!s['w' + l]) { s['w' + l] = 1; write('duel', s); out.push(['Whitebeard beaten', DUEL.coins[l], DUEL.gems[l]], ...drop([{ G: 100 }, { E: 100 }, { U: 100 }][l]), ...glory('Island Dweller trades blows with Whitebeard', [60, 120, 240][l] * M, 1)) } else out.push(['Win', DUEL.again[l], 0], ...drop([{ S: 20 }, { S: 25, G: 3 }, { S: 20, G: 8, E: 1 }][l]), ...glory('', [.4, .8, 1.6][l] * M, .2)); for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
// ---- the war bar: every Marineford fight you win, on every difficulty, pushes Whitebeard's side forward once
// Pick Your Side: sw and sm = how far you are on each side
export const SPOILS = [{ gems: 100, coins: 20000 }, { gems: 150, coins: 30000 }, { gems: 200, coins: 40000, w: { G: 100 } }, { gems: 300, coins: 60000, w: { E: 100 } }, { gems: 600, coins: 120000, w: { U: 100 } }]
export function paySide(s, f, won) { load(); open(); const d = duels(), k = 's' + s, out = [], P = SPOILS[f]; if (!won) out.push(['For trying', PAY.lose, 0]); else if ((d[k] | 0) === f) { d[k] = f + 1; write('duel', d); out.push(['First win', P.coins, P.gems], ...(P.w ? drop(P.w) : []), ...glory(f === 4 ? s === 'm' ? 'Island Dweller seen in a Marine coat' : 'Island Dweller breaks the Marine line' : '', [8, 12, 18, 30, 90][f] * M, .6)) } else out.push(['Win', 5000, 0], ...drop({ S: 22, G: 3 }), ...glory('', .6 * M, .2)); for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
const WAR = [44, 67]
export const FRONT = [{ at: 2, gems: 50, coins: 10000 }, { at: 5, gems: 100, coins: 20000 }, { at: 8, gems: 150, coins: 30000, w: { G: 100 } }, { at: 12, gems: 200, coins: 40000 }, { at: 16, gems: 300, coins: 60000, w: { E: 100 } }, { at: 24, gems: 800, coins: 150000, w: { U: 100 } }, { at: 34, gems: 300, coins: 60000, w: { G: 100 } }, { at: 46, gems: 400, coins: 80000, w: { E: 100 } }, { at: 58, gems: 500, coins: 100000, w: { E: 100 } }, { at: 72, gems: 1200, coins: 200000, w: { U: 100 } }]
export const war = () => { let n = 0, all = 0; for (let i = WAR[0]; i < WAR[1]; i++) { all += ISLANDS[i].fights.length * 3; for (const l of [0, 1, 2]) n += wonAt(i, l) } const got = duels().war | 0; return { n, all, got, due: FRONT.filter((s, i) => i >= got && n >= s.at).length } }
export function payWar() { const { got, due } = war(), out = []; if (!due) return out; load(); const s = duels(); s.war = got + due; write('duel', s); for (const x of FRONT.slice(got, got + due)) { state.coins += x.coins; state.gems += x.gems; out.push([x.coins, x.gems, x.w ? drop(x.w)[0]?.[0] || '' : '']) } save(); return out }
// a hidden island pays once, then it is gone
export function payHidden(won) { load(); open(); const P = fromMap() ? BIG : PRIZE, out = won ? [['Treasure', P.coins, P.gems]] : [['For trying', PAY.lose, 0]]; if (won) { closeIsle(); out.push(...drop({ S: 60, G: 40 }), ...glory('Treasure vanishes from secret island', 15 * M, 0)) } for (const [, c, g] of out) { state.coins += c; state.gems += g } save(); return out }
