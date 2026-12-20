// Team building: 3 fighters (slot 1 = Leader) + 3 Support cards. Leader skills, Bonds and Support bonuses stack into per-fighter mods.
// mods: hp, atk, def, spd, guard (multipliers, +.1 = +10%), en (starting Energy), gauge (starting ult %)
import { KITS } from './kits.js'
import { SAVE, store } from './opening.js'
import { track } from './progress.js'

export const MAXLV = 50
// fixed card rarity (chosen by Mickel). Higher rarity = higher level cap + base stat boost
export const RARITY = { allmight: 'LR', endeavor: 'SSR', hawks: 'SSR', mirko: 'SR', deku: 'SSR', todoroki: 'SSR', bakugo: 'SSR', shinso: 'SR', iida: 'SR', tokoyami: 'SSR', dabi: 'SSR', momo: 'SR', toga: 'SR', uraraka: 'SR' }
export const RLAB = { SR: 'SR', SSR: 'SSR', LR: 'LEGEND' }
const CAPS = { SR: 30, SSR: 40, LR: 50 }, BOOST = { SR: 0, SSR: .05, LR: .1 }
export const rar = k => RARITY[k] || ''
export const maxLv = k => CAPS[rar(k)] || 40
export const need = lv => 80 + lv * 40
const DEF = { owned: { you: { lv: 1, xp: 0 }, mirko: { lv: 1, xp: 0 }, hawks: { lv: 1, xp: 0 } }, team: ['you', 'mirko', 'hawks', null, null, null] }
export const owned = () => SAVE().owned || DEF.owned
export const team = () => { const t = SAVE().team || DEF.team, o = owned(); return t.map(k => k && o[k] ? k : null) }
export const setTeam = t => store({ team: t })
export const give = (k, lv = 1) => { const o = { ...owned() }; if (!o[k]) o[k] = { lv, xp: 0 }; store({ owned: o }) }
export const lvl = k => owned()[k]?.lv || 1
export const stars = k => owned()[k]?.st || 0
export const gems = () => SAVE().gems ?? 3000
export const addGems = n => store({ gems: Math.max(0, gems() + n) })
export const canFight = k => !KITS[k]?.supOnly

// Bonds count fighters AND support cards
export const BONDS = [
  { id: 'debut', n: 'Debut Night', in: ['you', 'mirko', 'hawks'], steps: [[2, { hp: .05 }, '+5% HP'], [3, { hp: .1, en: 1 }, '+10% HP, start with +1 Energy']] },
  { id: 'top', n: 'Top Ten', in: ['endeavor', 'hawks', 'mirko'], steps: [[2, { atk: .06 }, '+6% Attack'], [3, { atk: .12, guard: .15 }, '+12% Attack, +15% Guard']] },
  { id: 'wings', n: 'Fire & Feathers', in: ['endeavor', 'hawks'], steps: [[2, { spd: .08 }, '+8% Speed']] },
  { id: 'peace', n: 'Symbol of Peace', in: ['allmight', 'you'], steps: [[2, { gauge: 25 }, 'Ultimates start 25% charged']] },
  { id: 'rivals', n: 'Rivals', in: ['you', 'deku'], steps: [[2, { atk: .1 }, '+10% Attack: neither of you will lose']] },
]
export function bonds(t) { const ks = t.filter(Boolean)
  return BONDS.map(B => { const have = B.in.filter(k => ks.includes(k)), st = B.steps.filter(s => have.length >= s[0]).pop(); return { ...B, have, now: st, next: B.steps.find(s => have.length < s[0]) } }).filter(B => B.have.length) }

// type spread: three different types is a bonus, all the same type is a gamble
export function spread(t) { const ty = t.slice(0, 3).filter(Boolean).map(k => KITS[k].type); if (ty.length < 3) return null
  const n = new Set(ty).size; return n === 3 ? { n: 'Balanced Squad', m: { def: .08 }, t: 'Three different types: +8% Defence' } : n === 1 ? { n: 'All In', m: { atk: .15, def: -.1 }, t: 'One type only: +15% Attack, −10% Defence' } : null }

const add = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a }
export function mods(t) { const F = t.slice(0, 3).filter(Boolean), all = {}, per = Object.fromEntries(F.map(k => [k, { atk: .03 * (lvl(k) - 1) + .05 * stars(k) + (BOOST[rar(k)] || 0), hp: .03 * (lvl(k) - 1) + .05 * stars(k) + (BOOST[rar(k)] || 0), def: .02 * (lvl(k) - 1) }]))
  for (const B of bonds(t)) if (B.now) add(all, B.now[1])
  const sp = spread(t); if (sp) add(all, sp.m)
  const L = t[0] && KITS[t[0]].lead; if (L) add(all, L.m)
  for (const s of t.slice(3)) { const S = s && KITS[s].sup; if (S) add(all, S.m) }
  for (const k of F) add(per[k], all)
  return per }

export function power(t) { const M = mods(t); return Math.round(t.slice(0, 3).filter(Boolean).reduce((p, k) => { const s = KITS[k].stats, m = M[k]; return p + 60 * stars(k) + s.hp * (1 + (m.hp || 0)) / 10 + s.atk * (1 + (m.atk || 0)) + s.def * (1 + (m.def || 0)) * 3 + s.spd * (1 + (m.spd || 0)) * 2 }, 0) + t.slice(3).filter(Boolean).length * 120) }

// XP after a fight: fighters full, supports half. Returns the level-ups for the results screen
export function award(t, xp) { const o = structuredClone(owned()), out = []
  t.forEach((k, i) => { if (!k || !o[k]) return; const c = o[k], from = c.lv, g = Math.round(xp * (i < 3 ? 1 : .5)); c.xp += g
    while (c.lv < maxLv(k) && c.xp >= need(c.lv)) { c.xp -= need(c.lv); c.lv++ }
    if (c.lv >= maxLv(k)) c.xp = 0; out.push({ k, g, from, to: c.lv, xp: c.xp, need: need(c.lv), max: maxLv(k) }) })
  store({ owned: o }); if (out.some(u => u.to > u.from)) track('lvl'); return out }
