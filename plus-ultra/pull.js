// Recruiting: banners, rates, pity, duplicates (each dupe = +1 star, +5% HP/Attack, max 5). Items fill the low end.
import { SAVE, store } from './opening.js'
import { track } from './progress.js'
import { owned, gems, addGems, award, team } from './team.js'
export const COST1 = 150, COST10 = 1500
export const RAR = { R: { n: 'R', c: '#7ab8ff', w: 'PRO' }, SR: { n: 'SR', c: '#c07aff', w: 'ELITE' }, SSR: { n: 'SSR', c: '#ffd60a', w: 'TOP TEN' }, LR: { n: 'LEGEND', c: '#ff4ad8', w: 'LEGEND' } }
// pool entries: card k or item i
// real countdowns: New Era rotates weekly (Monday 00:00), Symbol of Peace at month end
const nextMonday = () => { const d = new Date(); d.setHours(24, 0, 0, 0); while (d.getDay() !== 1) d.setDate(d.getDate() + 1); return d }
const monthEnd = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 1) }
export const left = t => { const m = Math.max(0, t - Date.now()) / 6e4 | 0, d = m / 1440 | 0, h = (m % 1440) / 60 | 0; return d ? `${d}D ${h}H` : `${h}H ${m % 60}M` }
const fortnight = () => { const d = new Date('2026-12-20T18:00:00'); d.setDate(d.getDate() + 14); return d }
export const BANNERS = [
  { id: 'fest', n: 'SPORTS FESTIVAL', s: 'Triple SSR rate up · The first-years who shook the stadium', art: 'todoroki', ac: '#ff5a1f', up: 'todoroki', ups: ['deku', 'todoroki', 'bakugo'], theme: 'fest', get ends() { return left(fortnight()) },
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'deku', w: 3 }, { k: 'todoroki', w: 3 }, { k: 'bakugo', w: 3 }, { k: 'endeavor' }, { k: 'hawks' }], SR: [{ k: 'shinso', w: 2 }, { k: 'iida', w: 2 }, { k: 'mirko' }, { k: 'momo' }, { k: 'uraraka' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } },
  { id: 'dark', n: 'SHADOW & FLAME', s: 'Dual SSR rate up · Tokoyami and Dabi arrive', art: 'dabi', ac: '#3ab4ff', up: 'dabi', get ends() { return left(fortnight()) },
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'tokoyami', w: 3 }, { k: 'dabi', w: 3 }, { k: 'deku' }, { k: 'todoroki' }, { k: 'bakugo' }, { k: 'endeavor' }, { k: 'hawks' }], SR: [{ k: 'toga', w: 2 }, { k: 'momo', w: 2 }, { k: 'uraraka', w: 2 }, { k: 'shinso' }, { k: 'iida' }, { k: 'mirko' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } },
  { id: 'era', n: 'NEW ERA', s: 'The first chart after the Symbol retired', art: 'endeavor', ac: '#ff6a10', up: 'endeavor', get ends() { return left(nextMonday()) },
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'endeavor', w: 3 }, { k: 'hawks' }], SR: [{ k: 'mirko' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } },
  { id: 'peace', n: 'SYMBOL OF PEACE', s: 'Legend banner · All Might rate up', art: 'allmight', ac: '#ffd60a', up: 'allmight', get ends() { return left(monthEnd()) }, rate: { LR: .03 },
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'endeavor' }, { k: 'hawks' }], SR: [{ k: 'mirko' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } }]
const RATE = { LR: .015, SSR: .065, SR: .22 }, PITY = 80
export const pity = id => SAVE().pity?.[id] || 0
const pickW = a => { const s = a.reduce((n, x) => n + (x.w || 1), 0); let r = Math.random() * s; return a.find(x => (r -= x.w || 1) < 0) || a[0] }
function roll(B, floor) { const R = { ...RATE, ...B.rate }, x = Math.random(); let r = x < R.LR ? 'LR' : x < R.LR + R.SSR ? 'SSR' : x < R.LR + R.SSR + R.SR ? 'SR' : 'R'
  if (floor === 'SR' && r === 'R') r = 'SR'; if (floor === 'LR') r = 'LR'; return { r, ...pickW(B.pool[r]) } }
export const today = () => new Date().toISOString().slice(0, 10)
export const freeReady = () => SAVE().freeDay !== today()
export function pull(B, n, free) { if (free && !freeReady()) free = false; const cost = free ? 0 : n === 10 ? COST10 : COST1; if (gems() < cost) return null
  if (free) store({ freeDay: today() }); else addGems(-cost); const out = [], P = { ...(SAVE().pity || {}) }; let p = P[B.id] || 0
  for (let i = 0; i < n; i++) { p++; const g = roll(B, p >= PITY ? 'LR' : n === 10 && i === 9 && !out.some(o => o.r !== 'R') ? 'SR' : null); if (g.r === 'LR') p = 0; out.push(g) }
  P[B.id] = p; store({ pity: P }); track('rec')
  // apply
  const o = structuredClone(owned()); let xp = 0, gm = 0
  for (const g of out) { if (g.k) { if (!o[g.k]) { o[g.k] = { lv: 1, xp: 0, st: 0 }; g.isNew = 1 } else { const s = o[g.k].st || 0; if (s < 5) { o[g.k].st = s + 1; g.star = s + 1 } else { gm += 100; g.max = 1 } } }
    else if (g.i === 'weights') xp += 300; else if (g.i === 'gems') gm += 50 }
  store({ owned: o }); if (gm) addGems(gm); if (xp) award(team(), xp)
  return out }
